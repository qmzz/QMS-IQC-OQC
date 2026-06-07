import { prisma } from '@/lib/db';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Pencil } from 'lucide-react';

const stColor: Record<string, string> = { pending: 'bg-gray-100', inspecting: 'bg-blue-100 text-blue-800', passed: 'bg-green-100 text-green-800', failed: 'bg-red-100 text-red-800', released: 'bg-emerald-100 text-emerald-800', blocked: 'bg-orange-100 text-orange-800' };
const stLabel: Record<string, string> = { pending: '待检', inspecting: '检验中', passed: '合格', failed: '不合格', released: '已放行', blocked: '已拦截' };

export default async function MaterialDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const material = await prisma.material.findUnique({
    where: { id },
    include: {
      templates: true,
      iqcs: { orderBy: { createdAt: 'desc' }, take: 20, include: { supplier: true } },
      oqcs: { orderBy: { createdAt: 'desc' }, take: 20 },
    }
  });
  if (!material) return notFound();

  const totalIQC = material.iqcs.length;
  const passedIQC = material.iqcs.filter(function(o) { return o.status === 'passed'; }).length;
  const iqcRate = totalIQC > 0 ? Math.round(passedIQC / totalIQC * 100) : 0;

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <Link href="/materials"><Button variant="ghost" size="sm"><ArrowLeft className="w-4 h-4" /></Button></Link>
          <h1 className="text-2xl font-bold">{material.name}</h1>
          <Badge variant="outline">{material.code}</Badge>
        </div>
        <Link href={'/materials/' + id + '/edit'}><Button variant="outline" size="sm"><Pencil className="w-4 h-4 mr-1" />编辑</Button></Link>
      </div>

      {/* Material Info */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-gray-500">规格型号</CardTitle></CardHeader><CardContent><div className="font-medium">{material.spec || '-'}</div></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-gray-500">单位</CardTitle></CardHeader><CardContent><div className="font-medium">{material.unit || '-'}</div></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-gray-500">分类</CardTitle></CardHeader><CardContent><div className="font-medium">{material.category || '-'}</div></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-gray-500">来料合格率</CardTitle></CardHeader><CardContent><div className="font-medium">{iqcRate}%</div><div className="text-xs text-gray-400">共 {totalIQC} 次检验</div></CardContent></Card>
      </div>

      {/* Inspection Templates */}
      {material.templates.length > 0 && (
        <Card><CardHeader><CardTitle>关联检验模板</CardTitle></CardHeader><CardContent>
          <div className="flex gap-2 flex-wrap">
            {material.templates.map(function(t) {
              return (
                <Link key={t.id} href={'/templates/' + t.id + '/edit'}>
                  <Badge className="bg-blue-50 text-blue-700 cursor-pointer hover:bg-blue-100">{t.name}</Badge>
                </Link>
              );
            })}
          </div>
        </CardContent></Card>
      )}

      {/* IQC History */}
      <Card><CardHeader><CardTitle>IQC 来料检验记录</CardTitle></CardHeader><CardContent>
        {material.iqcs.length === 0 ? (
          <p className="text-gray-400 text-center py-4">暂无检验记录</p>
        ) : (
          <Table><TableHeader><TableRow>
            <TableHead>检验单号</TableHead><TableHead>供应商</TableHead><TableHead>数量</TableHead><TableHead>抽样</TableHead><TableHead>不合格</TableHead><TableHead>状态</TableHead><TableHead>日期</TableHead>
          </TableRow></TableHeader>
          <TableBody>{material.iqcs.map(function(o) {
            return (
              <TableRow key={o.id}>
                <TableCell><Link href={'/iqc/' + o.id} className="font-mono text-blue-600 hover:underline">{o.orderNo}</Link></TableCell>
                <TableCell>{o.supplier.name}</TableCell>
                <TableCell>{o.quantity}</TableCell>
                <TableCell>{o.sampleSize}</TableCell>
                <TableCell>{o.defectCount}</TableCell>
                <TableCell><Badge className={stColor[o.status]}>{stLabel[o.status]}</Badge></TableCell>
                <TableCell className="text-xs">{o.createdAt.toISOString().split('T')[0]}</TableCell>
              </TableRow>
            );
          })}</TableBody></Table>
        )}
      </CardContent></Card>

      {/* OQC History */}
      {material.oqcs.length > 0 && (
        <Card><CardHeader><CardTitle>OQC 出货检验记录</CardTitle></CardHeader><CardContent>
          <Table><TableHeader><TableRow>
            <TableHead>检验单号</TableHead><TableHead>产品</TableHead><TableHead>数量</TableHead><TableHead>状态</TableHead><TableHead>日期</TableHead>
          </TableRow></TableHeader>
          <TableBody>{material.oqcs.map(function(o) {
            return (
              <TableRow key={o.id}>
                <TableCell><Link href={'/oqc/' + o.id} className="font-mono text-blue-600 hover:underline">{o.orderNo}</Link></TableCell>
                <TableCell>{o.productName}</TableCell>
                <TableCell>{o.quantity}</TableCell>
                <TableCell><Badge className={stColor[o.status]}>{stLabel[o.status]}</Badge></TableCell>
                <TableCell className="text-xs">{o.createdAt.toISOString().split('T')[0]}</TableCell>
              </TableRow>
            );
          })}</TableBody></Table>
        </CardContent></Card>
      )}
    </div>
  );
}