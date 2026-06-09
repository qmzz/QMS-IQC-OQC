import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { prisma } from '@/lib/db';
import { Eye, PlusCircle } from 'lucide-react';
import Link from 'next/link';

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
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>来源</TableHead>
                <TableHead>单号</TableHead>
                <TableHead>物料</TableHead>
                <TableHead>供应商/客户</TableHead>
                <TableHead>缺陷类型</TableHead>
                <TableHead>数量</TableHead>
                <TableHead>处置方式</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>CAPA</TableHead>
                <TableHead>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.length === 0 ? (
                <TableRow><TableCell colSpan={10} className="py-8 text-center text-gray-400">暂无不合格品记录</TableCell></TableRow>
              ) : items.map(function(defect) {
                const isIQC = Boolean(defect.iqcId);
                const orderNo = isIQC ? defect.iqc?.orderNo : defect.oqc?.orderNo;
                const materialName = isIQC ? defect.iqc?.material?.name : defect.oqc?.material?.name;
                const partnerName = isIQC ? defect.iqc?.supplier?.name : '-';
                const detailHref = isIQC ? '/iqc/' + defect.iqcId : '/oqc/' + defect.oqcId;
                const capa = defect.capas[0];
                return (
                  <TableRow key={defect.id}>
                    <TableCell><Badge className={isIQC ? 'bg-blue-100 text-blue-800' : 'bg-teal-100 text-teal-800'}>{isIQC ? 'IQC' : 'OQC'}</Badge></TableCell>
                    <TableCell className="font-mono">{orderNo || '-'}</TableCell>
                    <TableCell>{materialName || '-'}</TableCell>
                    <TableCell>{partnerName}</TableCell>
                    <TableCell>{defect.defectType}</TableCell>
                    <TableCell>{defect.quantity}</TableCell>
                    <TableCell><Badge className={dispColor[defect.disposition]}>{dispLabel[defect.disposition]}</Badge></TableCell>
                    <TableCell>{defect.dispositionStatus === 'approved' ? <Badge className="bg-green-100 text-green-800">已审批</Badge> : <Badge className="bg-yellow-100 text-yellow-800">待审批</Badge>}</TableCell>
                    <TableCell>{capa ? <Link href={'/capa/' + capa.id}><Badge className="cursor-pointer bg-blue-100 text-blue-800">{capa.capaNo}</Badge></Link> : <Link href={'/capa/new?defectId=' + defect.id}><Button variant="outline" size="sm"><PlusCircle className="mr-1 h-3 w-3" />创建 CAPA</Button></Link>}</TableCell>
                    <TableCell><Link href={detailHref}><Button variant="ghost" size="sm"><Eye className="h-4 w-4" /></Button></Link></TableCell>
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