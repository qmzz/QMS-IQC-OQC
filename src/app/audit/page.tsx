import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { prisma } from '@/lib/db';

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

export default async function AuditLogPage() {
  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100,
  });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">操作日志</h1>
        <p className="mt-1 text-sm text-gray-500">记录关键业务动作，便于追溯来源单据、检验单和不合格品处置。</p>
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
    </div>
  );
}