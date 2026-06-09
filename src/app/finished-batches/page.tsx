import { prisma } from '@/lib/db';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Eye, Plus } from 'lucide-react';
import Link from 'next/link';

const statusColor: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800',
  inspected: 'bg-green-100 text-green-800',
};

const statusLabel: Record<string, string> = {
  pending: '待出货检验',
  inspected: '已生成OQC',
};

export default async function FinishedBatchesPage() {
  const batches = await prisma.finishedGoodsBatch.findMany({
    orderBy: [{ status: 'asc' }, { completedAt: 'desc' }],
    include: {
      material: true,
      oqc: { select: { id: true, orderNo: true } },
    },
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">完工待出货</h1>
          <p className="mt-1 text-sm text-gray-500">成品完工后进入待出货区，可在 OQC 新建页选择生成出货检验单。</p>
        </div>
        <div className="flex gap-2">
          <Link href="/finished-batches/new"><Button variant="outline"><Plus className="mr-2 h-4 w-4" />新增完工批次</Button></Link>
          <Link href="/oqc/new"><Button><Plus className="mr-2 h-4 w-4" />创建 OQC</Button></Link>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>完工批次</TableHead>
                <TableHead>销售单号</TableHead>
                <TableHead>工单号</TableHead>
                <TableHead>产品</TableHead>
                <TableHead>物料</TableHead>
                <TableHead>数量</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>OQC</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {batches.length === 0 ? (
                <TableRow><TableCell colSpan={8} className="py-8 text-center text-gray-400">暂无完工批次</TableCell></TableRow>
              ) : batches.map(function(batch) {
                return (
                  <TableRow key={batch.id}>
                    <TableCell className="font-mono">{batch.batchNo}</TableCell>
                    <TableCell>{batch.salesNo || '-'}</TableCell>
                    <TableCell>{batch.workOrderNo || '-'}</TableCell>
                    <TableCell>{batch.productName}</TableCell>
                    <TableCell>{batch.material.name}</TableCell>
                    <TableCell>{batch.quantity}</TableCell>
                    <TableCell><Badge className={statusColor[batch.status]}>{statusLabel[batch.status] || batch.status}</Badge></TableCell>
                    <TableCell>
                      {batch.oqc ? (
                        <Link href={'/oqc/' + batch.oqc.id}><Button variant="ghost" size="sm"><Eye className="h-4 w-4" /></Button></Link>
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
    </div>
  );
}
