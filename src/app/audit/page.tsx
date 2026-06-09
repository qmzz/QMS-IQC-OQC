import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { prisma } from '@/lib/db';
import { Pagination } from '@/components/pagination';
import Link from 'next/link';

const actionColor: Record<string, string> = {
  create: 'bg-green-100 text-green-800',
  update: 'bg-blue-100 text-blue-800',
  delete: 'bg-red-100 text-red-800',
  approve: 'bg-purple-100 text-purple-800',
  start: 'bg-blue-100 text-blue-800',
  pass: 'bg-green-100 text-green-800',
  fail: 'bg-red-100 text-red-800',
  release: 'bg-emerald-100 text-emerald-800',
  block: 'bg-orange-100 text-orange-800',
};

const actionLabel: Record<string, string> = {
  create: '创建',
  update: '更新',
  delete: '删除',
  approve: '审批',
  start: '开始',
  pass: '合格',
  fail: '不合格',
  release: '放行',
  block: '拦截',
};

const PAGE_SIZE = 50;

const ENTITY_TYPES = [
  { value: 'all', label: '全部' },
  { value: 'IQCOrder', label: 'IQC 检验单' },
  { value: 'OQCOrder', label: 'OQC 检验单' },
  { value: 'DefectRecord', label: '不合格品' },
  { value: 'CAPA', label: 'CAPA' },
  { value: 'IncomingReceipt', label: '来料收料' },
  { value: 'FinishedGoodsBatch', label: '完工批次' },
];

export default async function AuditLogPage({ searchParams }: { searchParams: Promise<{ entityType?: string; q?: string; page?: string }> }) {
  const { entityType, q, page: pageStr } = await searchParams;
  const currentPage = Math.max(1, Number(pageStr) || 1);
  const where: any = {};
  if (entityType && entityType !== 'all') where.entityType = entityType;
  if (q) {
    where.OR = [
      { entityName: { contains: q } },
      { entityType: { contains: q } },
      { operator: { contains: q } },
      { detail: { contains: q } },
    ];
  }

  const [logs, totalCount, typeCounts] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (currentPage - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.auditLog.count({ where }),
    prisma.auditLog.groupBy({ by: ['entityType'], _count: true, orderBy: { _count: { entityType: 'desc' } } }),
  ]);
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">操作日志</h1>
        <p className="mt-1 text-sm text-gray-500">记录关键业务动作，便于追溯来源单据、检验单和不合格品处置。</p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {ENTITY_TYPES.map(function(et) {
            const active = (entityType || 'all') === et.value;
            const count = et.value === 'all' ? totalCount : (typeCounts.find(function(c) { return c.entityType === et.value; })?._count || 0);
            const href = et.value === 'all' ? '/audit' : '/audit?entityType=' + et.value;
            return (
              <Link key={et.value} href={href}>
                <Badge className={active ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'}>{et.label} ({count})</Badge>
              </Link>
            );
          })}
        </div>
        <form className="ml-auto flex gap-2" action="/audit">
          {entityType && entityType !== 'all' && <input type="hidden" name="entityType" value={entityType} />}
          <input name="q" defaultValue={q} placeholder="搜索单号/操作人/详情" className="w-64 rounded-md border px-3 py-1.5 text-sm" />
          <Button type="submit" size="sm" variant="outline">搜索</Button>
        </form>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>时间</TableHead>
                <TableHead>操作</TableHead>
                <TableHead>类型</TableHead>
                <TableHead>对象</TableHead>
                <TableHead>操作人</TableHead>
                <TableHead>详情</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="py-8 text-center text-gray-400">暂无操作日志</TableCell></TableRow>
              ) : logs.map(function(log) {
                return (
                  <TableRow key={log.id}>
                    <TableCell className="whitespace-nowrap text-xs">{log.createdAt.toISOString().replace('T', ' ').substring(0, 19)}</TableCell>
                    <TableCell><Badge className={actionColor[log.action] || 'bg-gray-100'}>{actionLabel[log.action] || log.action}</Badge></TableCell>
                    <TableCell>{log.entityType}</TableCell>
                    <TableCell className="font-mono text-xs">{log.entityName || log.entityId}</TableCell>
                    <TableCell>{log.operator}</TableCell>
                    <TableCell className="max-w-xs truncate text-xs text-gray-500">{log.detail || '-'}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Pagination currentPage={currentPage} totalPages={totalPages} basePath="/audit" searchParams={{ ...(entityType ? { entityType } : {}), ...(q ? { q } : {}) }} />
    </div>
  );
}