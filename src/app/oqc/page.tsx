import { prisma } from '@/lib/db';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Eye, Plus } from 'lucide-react';
import { Pagination } from '@/components/pagination';

const stColor: Record<string, string> = {
  pending: 'bg-gray-100',
  inspecting: 'bg-blue-100 text-blue-800',
  passed: 'bg-green-100 text-green-800',
  failed: 'bg-red-100 text-red-800',
  released: 'bg-emerald-100 text-emerald-800',
  blocked: 'bg-orange-100 text-orange-800',
};

const stLabel: Record<string, string> = {
  pending: '待检',
  inspecting: '检验中',
  passed: '合格',
  failed: '不合格',
  released: '已放行',
  blocked: '已拦截',
};

const PAGE_SIZE = 20;

export default async function OQCPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string; page?: string }> }) {
  const { status, q, page: pageStr } = await searchParams;
  const currentPage = Math.max(1, Number(pageStr) || 1);
  const where: any = {};
  if (status && status !== 'all') where.status = status;
  if (q) {
    where.OR = [
      { orderNo: { contains: q } },
      { salesNo: { contains: q } },
      { workOrderNo: { contains: q } },
      { productName: { contains: q } },
      { material: { name: { contains: q } } },
      { finishedBatch: { batchNo: { contains: q } } },
    ];
  }

  const [items, totalCount, counts] = await Promise.all([
    prisma.oQCOrder.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: { material: true, finishedBatch: true },
      skip: (currentPage - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.oQCOrder.count({ where }),
    prisma.oQCOrder.groupBy({ by: ['status'], _count: true }),
  ]);
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">OQC 出货检验</h1>
        <Link href="/oqc/new"><Button><Plus className="mr-2 h-4 w-4" />新建检验单</Button></Link>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          {['all', 'pending', 'inspecting', 'passed', 'failed', 'released', 'blocked'].map(function(s) {
            const label = s === 'all' ? '全部' : stLabel[s];
            const count = counts.find(function(c) { return c.status === s; })?._count || 0;
            const active = (status || 'all') === s;
            return (
              <Link key={s} href={s === 'all' ? '/oqc' : '/oqc?status=' + s}>
                <Badge className={active ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'}>{label} ({count})</Badge>
              </Link>
            );
          })}
        </div>
        <form className="ml-auto flex gap-2" action="/oqc">
          <input name="q" defaultValue={q} placeholder="搜索单号/批次/产品/物料" className="w-64 rounded-md border px-3 py-1.5 text-sm" />
          <Button type="submit" size="sm" variant="outline">搜索</Button>
        </form>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>单号</TableHead>
                <TableHead>来源</TableHead>
                <TableHead>产品</TableHead>
                <TableHead>物料</TableHead>
                <TableHead>数量</TableHead>
                <TableHead>不合格</TableHead>
                <TableHead>检验员</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.length === 0 ? (
                <TableRow><TableCell colSpan={9} className="py-8 text-center text-gray-400">暂无检验单</TableCell></TableRow>
              ) : items.map(function(order) {
                return (
                  <TableRow key={order.id}>
                    <TableCell className="font-mono">{order.orderNo}</TableCell>
                    <TableCell>{order.finishedBatch?.batchNo || order.salesNo || '-'}</TableCell>
                    <TableCell>{order.productName}</TableCell>
                    <TableCell>{order.material.name}</TableCell>
                    <TableCell>{order.quantity}</TableCell>
                    <TableCell>{order.defectCount}</TableCell>
                    <TableCell>{order.inspector || '-'}</TableCell>
                    <TableCell><Badge className={stColor[order.status]}>{stLabel[order.status]}</Badge></TableCell>
                    <TableCell><Link href={'/oqc/' + order.id}><Button variant="ghost" size="sm"><Eye className="h-4 w-4" /></Button></Link></TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Pagination currentPage={currentPage} totalPages={totalPages} basePath="/oqc" searchParams={status ? { status } : {}} />
    </div>
  );
}
