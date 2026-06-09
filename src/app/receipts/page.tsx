import { prisma } from '@/lib/db';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Eye, Plus } from 'lucide-react';
import Link from 'next/link';
import { Pagination } from '@/components/pagination';

const statusColor: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800',
  inspected: 'bg-green-100 text-green-800',
};

const statusLabel: Record<string, string> = {
  pending: '待检',
  inspected: '已生成IQC',
};

const PAGE_SIZE = 20;

export default async function ReceiptsPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string; page?: string }> }) {
  const { status, q, page: pageStr } = await searchParams;
  const currentPage = Math.max(1, Number(pageStr) || 1);
  const where: any = {};
  if (status && status !== 'all') where.status = status;
  if (q) {
    where.OR = [
      { receiptNo: { contains: q } },
      { purchaseNo: { contains: q } },
      { batchNo: { contains: q } },
      { material: { name: { contains: q } } },
      { supplier: { name: { contains: q } } },
    ];
  }

  const [receipts, totalCount, counts] = await Promise.all([
    prisma.incomingReceipt.findMany({
      where,
      orderBy: [{ status: 'asc' }, { receivedAt: 'desc' }],
      include: {
        material: true,
        supplier: true,
        iqc: { select: { id: true, orderNo: true } },
      },
      skip: (currentPage - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.incomingReceipt.count({ where }),
    prisma.incomingReceipt.groupBy({ by: ['status'], _count: true }),
  ]);
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">来料收料</h1>
          <p className="mt-1 text-sm text-gray-500">仓库收料后进入待检区，可在 IQC 新建页选择生成检验单。</p>
        </div>
        <div className="flex gap-2">
          <Link href="/receipts/new"><Button variant="outline"><Plus className="mr-2 h-4 w-4" />新增收料</Button></Link>
          <Link href="/iqc/new"><Button><Plus className="mr-2 h-4 w-4" />创建 IQC</Button></Link>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          {['all', 'pending', 'inspected'].map(function(s) {
            const label = s === 'all' ? '全部' : statusLabel[s];
            const count = counts.find(function(c) { return c.status === s; })?._count || 0;
            const active = (status || 'all') === s;
            return (
              <Link key={s} href={s === 'all' ? '/receipts' : '/receipts?status=' + s}>
                <Badge className={active ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'}>{label} ({count})</Badge>
              </Link>
            );
          })}
        </div>
        <form className="ml-auto flex gap-2" action="/receipts">
          <input name="q" defaultValue={q} placeholder="搜索单号/物料/供应商" className="w-64 rounded-md border px-3 py-1.5 text-sm" />
          <Button type="submit" size="sm" variant="outline">搜索</Button>
        </form>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>收料单号</TableHead>
                <TableHead>采购单号</TableHead>
                <TableHead>批次号</TableHead>
                <TableHead>物料</TableHead>
                <TableHead>供应商</TableHead>
                <TableHead>数量</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>IQC</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {receipts.length === 0 ? (
                <TableRow><TableCell colSpan={8} className="py-8 text-center text-gray-400">暂无来料记录</TableCell></TableRow>
              ) : receipts.map(function(receipt) {
                return (
                  <TableRow key={receipt.id}>
                    <TableCell className="font-mono">{receipt.receiptNo}</TableCell>
                    <TableCell>{receipt.purchaseNo || '-'}</TableCell>
                    <TableCell>{receipt.batchNo || '-'}</TableCell>
                    <TableCell>{receipt.material.name}</TableCell>
                    <TableCell>{receipt.supplier.name}</TableCell>
                    <TableCell>{receipt.quantity}</TableCell>
                    <TableCell><Badge className={statusColor[receipt.status]}>{statusLabel[receipt.status] || receipt.status}</Badge></TableCell>
                    <TableCell>
                      {receipt.iqc ? (
                        <Link href={'/iqc/' + receipt.iqc.id}><Button variant="ghost" size="sm"><Eye className="h-4 w-4" /></Button></Link>
                      ) : (
                        <span className="text-xs text-gray-400">未生成</span>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Pagination currentPage={currentPage} totalPages={totalPages} basePath="/receipts" searchParams={status ? { status } : {}} />
    </div>
  );
}