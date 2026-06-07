import { prisma } from '@/lib/db';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Pencil } from 'lucide-react';
const stColor: Record<string, string> = { pending: 'bg-gray-100', inspecting: 'bg-blue-100 text-blue-800', passed: 'bg-green-100 text-green-800', failed: 'bg-red-100 text-red-800' };
const stLabel: Record<string, string> = { pending: '待检', inspecting: '检验中', passed: '合格', failed: '不合格' };
function RatingBadge({ rating }: { rating: number }) {
  if (rating === 0) return <Badge variant="outline">未评价</Badge>;
  if (rating >= 95) return <Badge className="bg-green-100 text-green-800">{rating}% 优秀</Badge>;
  if (rating >= 85) return <Badge className="bg-blue-100 text-blue-800">{rating}% 良好</Badge>;
  if (rating >= 70) return <Badge className="bg-yellow-100 text-yellow-800">{rating}% 一般</Badge>;
  return <Badge className="bg-red-100 text-red-800">{rating}% 较差</Badge>;
}
export default async function SupplierDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supplier = await prisma.supplier.findUnique({ where: { id }, include: { iqcs: { orderBy: { createdAt: 'desc' }, take: 20, include: { material: true } } } });
  if (!supplier) return notFound();
  const totalIQC = supplier.iqcs.length;
  const passedIQC = supplier.iqcs.filter(function(o) { return o.status === 'passed'; }).length;
  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <Link href="/suppliers"><Button variant="ghost" size="sm"><ArrowLeft className="w-4 h-4" /></Button></Link>
          <h1 className="text-2xl font-bold">{supplier.name}</h1>
          <Badge variant="outline">{supplier.code}</Badge>
          <RatingBadge rating={supplier.rating} />
        </div>
        <Link href={'/suppliers/' + id + '/edit'}><Button variant="outline" size="sm"><Pencil className="w-4 h-4 mr-1" />编辑</Button></Link>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-gray-500">联系人</CardTitle></CardHeader><CardContent><div className="font-medium">{supplier.contact || '-'}</div></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-gray-500">电话</CardTitle></CardHeader><CardContent><div className="font-medium">{supplier.phone || '-'}</div></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-gray-500">邮箱</CardTitle></CardHeader><CardContent><div className="font-medium text-xs">{supplier.email || '-'}</div></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-gray-500">来料统计</CardTitle></CardHeader><CardContent><div className="font-medium">{totalIQC} 次</div><div className="text-xs text-gray-400">合格率 {totalIQC > 0 ? Math.round(passedIQC / totalIQC * 100) : 0}%</div></CardContent></Card>
      </div>
      <Card><CardHeader><CardTitle>来料检验记录</CardTitle></CardHeader><CardContent>
        {supplier.iqcs.length === 0 ? <p className="text-gray-400 text-center py-4">暂无检验记录</p> : (
          <Table><TableHeader><TableRow><TableHead>检验单号</TableHead><TableHead>物料</TableHead><TableHead>数量</TableHead><TableHead>不合格</TableHead><TableHead>结论</TableHead><TableHead>状态</TableHead><TableHead>日期</TableHead></TableRow></TableHeader>
          <TableBody>{supplier.iqcs.map(function(o) {
            return (<TableRow key={o.id}><TableCell><Link href={'/iqc/' + o.id} className="font-mono text-blue-600 hover:underline">{o.orderNo}</Link></TableCell><TableCell>{o.material.name}</TableCell><TableCell>{o.quantity}</TableCell><TableCell>{o.defectCount}</TableCell><TableCell>{o.conclusion || '-'}</TableCell><TableCell><Badge className={stColor[o.status]}>{stLabel[o.status]}</Badge></TableCell><TableCell className="text-xs">{o.createdAt.toISOString().split('T')[0]}</TableCell></TableRow>);
          })}</TableBody></Table>
        )}
      </CardContent></Card>
    </div>
  );
}