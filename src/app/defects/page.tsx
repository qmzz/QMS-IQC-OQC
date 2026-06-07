import { prisma } from '@/lib/db';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Eye } from 'lucide-react';
const dispColor: Record<string, string> = { pending: 'bg-yellow-100 text-yellow-800', return: 'bg-red-100 text-red-800', concession: 'bg-blue-100 text-blue-800', special_admit: 'bg-purple-100 text-purple-800', scrap: 'bg-gray-100 text-gray-800' };
const dispLabel: Record<string, string> = { pending: '待处置', return: '退货', concession: '让步接收', special_admit: '特采', scrap: '报废' };
export default async function DefectsPage() {
  const items = await prisma.defectRecord.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      iqc: { include: { material: true, supplier: true } },
      oqc: { include: { material: true } },
      capas: true,
    }
  });
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">不合格品处置</h1>
      <Card><CardContent className="p-0">
        <Table><TableHeader><TableRow>
          <TableHead>来源</TableHead><TableHead>单号</TableHead><TableHead>物料</TableHead><TableHead>供应商/客户</TableHead><TableHead>缺陷类型</TableHead><TableHead>数量</TableHead><TableHead>处置方式</TableHead><TableHead>状态</TableHead><TableHead>CAPA</TableHead><TableHead>操作</TableHead>
        </TableRow></TableHeader>
        <TableBody>{items.length === 0 ? (
          <TableRow><TableCell colSpan={10} className="text-center text-gray-400 py-8">暂无不合格品记录</TableCell></TableRow>
        ) : items.map(function(d) {
          const isIQC = !!d.iqcId;
          const orderNo = isIQC ? d.iqc?.orderNo : d.oqc?.orderNo;
          const materialName = isIQC ? d.iqc?.material?.name : d.oqc?.material?.name;
          const partnerName = isIQC ? d.iqc?.supplier?.name : '-';
          const detailHref = isIQC ? '/iqc/' + d.iqcId : '/oqc/' + d.oqcId;
          return (
            <TableRow key={d.id}>
              <TableCell><Badge className={isIQC ? 'bg-blue-100 text-blue-800' : 'bg-teal-100 text-teal-800'}>{isIQC ? 'IQC' : 'OQC'}</Badge></TableCell>
              <TableCell className="font-mono">{orderNo || '-'}</TableCell>
              <TableCell>{materialName || '-'}</TableCell>
              <TableCell>{partnerName}</TableCell>
              <TableCell>{d.defectType}</TableCell>
              <TableCell>{d.quantity}</TableCell>
              <TableCell><Badge className={dispColor[d.disposition]}>{dispLabel[d.disposition]}</Badge></TableCell>
              <TableCell>{d.dispositionStatus === 'approved' ? <Badge className="bg-green-100 text-green-800">已审批</Badge> : <Badge className="bg-yellow-100 text-yellow-800">待审批</Badge>}</TableCell>
              <TableCell>{d.capas.length > 0 ? <Link href={'/capa/' + d.capas[0].id}><Badge className="bg-blue-100 text-blue-800 cursor-pointer">有CAPA</Badge></Link> : <span className="text-gray-400 text-xs">无</span>}</TableCell>
              <TableCell><Link href={detailHref}><Button variant="ghost" size="sm"><Eye className="w-4 h-4" /></Button></Link></TableCell>
            </TableRow>
          );
        })}</TableBody></Table>
      </CardContent></Card>
    </div>
  );
}