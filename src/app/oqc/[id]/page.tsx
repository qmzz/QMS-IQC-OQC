import { prisma } from '@/lib/db';
import { startOQCInspection, saveOQCResult, completeOQC, releaseOQC, blockOQC } from '@/app/actions4';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import Link from 'next/link';
import { notFound } from 'next/navigation';
const stColor: Record<string, string> = { pending: 'bg-gray-100', inspecting: 'bg-blue-100 text-blue-800', passed: 'bg-green-100 text-green-800', failed: 'bg-red-100 text-red-800', released: 'bg-emerald-100 text-emerald-800', blocked: 'bg-orange-100 text-orange-800' };
const stLabel: Record<string, string> = { pending: '待检', inspecting: '检验中', passed: '合格', failed: '不合格', released: '已放行', blocked: '已拦截' };
export default async function OQCDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await prisma.oQCOrder.findUnique({
    where: { id },
    include: {
      material: true,
      template: { include: { items: { orderBy: { sortOrder: 'asc' } } } },
      results: { include: { item: true } },
    }
  });
  if (!order) return notFound();
  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">OQC检验单 - {order.orderNo}</h1>
        <div className="flex gap-2">
          <Link href="/oqc"><Button variant="outline">返回列表</Button></Link>
          {order.status === 'pending' && (<form action={startOQCInspection.bind(null, id)}><Button>开始检验</Button></form>)}
          {order.status === 'inspecting' && (<form action={completeOQC.bind(null, id)}><Button className="bg-green-600 hover:bg-green-700">完成检验</Button></form>)}
          {order.status === 'passed' && (<form action={releaseOQC.bind(null, id)}><Button className="bg-emerald-600 hover:bg-emerald-700">放行出货</Button></form>)}
          {order.status === 'failed' && (
            <form action={blockOQC.bind(null, id)} className="flex gap-2">
              <Input name="reason" placeholder="拦截原因" className="h-9 w-48" />
              <Button variant="destructive" type="submit">拦截</Button>
            </form>
          )}
        </div>
      </div>
      <div className="grid grid-cols-4 gap-4">
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-gray-500">产品</CardTitle></CardHeader><CardContent><div className="font-medium">{order.productName}</div><div className="text-xs text-gray-400">{order.productSpec || order.material.name}</div></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-gray-500">物料</CardTitle></CardHeader><CardContent><div className="font-medium">{order.material.name}</div><div className="text-xs text-gray-400">{order.material.code}</div></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-gray-500">抽样方案</CardTitle></CardHeader><CardContent><div className="font-medium">{order.sampleSize}件 / AQL {order.aqlValue}</div><div className="text-xs text-gray-400">Ac={order.acceptNum} Re={order.rejectNum}</div></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-gray-500">状态</CardTitle></CardHeader><CardContent><Badge className={stColor[order.status]}>{stLabel[order.status]}</Badge>{order.conclusion && <span className="ml-2 font-bold">{order.conclusion}</span>}</CardContent></Card>
      </div>
      <div className="grid grid-cols-3 gap-2 text-sm text-gray-500">
        <span>销售单号: {order.salesNo || '-'}</span>
        <span>工单号: {order.workOrderNo || '-'}</span>
        <span>出货数量: {order.quantity}</span>
      </div>
      {order.results.length > 0 && (
        <Card><CardHeader><CardTitle>检验项结果</CardTitle></CardHeader><CardContent>
          <Table><TableHeader><TableRow>
            <TableHead>检验项</TableHead><TableHead>标准值</TableHead><TableHead>公差</TableHead><TableHead>实测值</TableHead><TableHead>判定</TableHead><TableHead>备注</TableHead>
            {order.status === 'inspecting' && <TableHead>操作</TableHead>}
          </TableRow></TableHeader>
          <TableBody>{order.results.map(function(r) {
            return (
              <TableRow key={r.id}>
                <TableCell className="font-medium">{r.item.name}{r.item.isKey && <Badge className="ml-1 bg-red-50 text-red-700 text-xs">关键</Badge>}</TableCell>
                <TableCell>{r.item.standard}</TableCell>
                <TableCell>{r.item.tolerance}</TableCell>
                <TableCell>{r.measuredVal || '-'}</TableCell>
                <TableCell>{r.isPass ? <Badge className="bg-green-100 text-green-800">合格</Badge> : <Badge className="bg-red-100 text-red-800">不合格</Badge>}</TableCell>
                <TableCell>{r.remark}</TableCell>
                {order.status === 'inspecting' && (
                  <TableCell>
                    <form action={saveOQCResult.bind(null, r.id, id)} className="flex gap-1 items-center">
                      <Input name="measuredVal" placeholder="实测值" className="h-7 w-24 text-xs" defaultValue={r.measuredVal} />
                      <select name="isPass" className="border rounded px-1 h-7 text-xs" defaultValue={r.isPass ? 'pass' : 'fail'}>
                        <option value="pass">合格</option>
                        <option value="fail">不合格</option>
                      </select>
                      <Input name="remark" placeholder="备注" className="h-7 w-20 text-xs" defaultValue={r.remark} />
                      <Button type="submit" size="sm" variant="ghost" className="h-7 text-xs">保存</Button>
                    </form>
                  </TableCell>
                )}
              </TableRow>
            );
          })}</TableBody></Table>
        </CardContent></Card>
      )}
    </div>
  );
}