import { prisma } from '@/lib/db';
import { startOQCInspection, saveOQCResult, completeOQC, releaseOQC, blockOQC, addOQCDefect, updateOQCDisposition } from '@/app/actions4';
import { DEFECT_DISPOSITION_TYPES } from '@/lib/constants';
import { getDictionaryOptions } from '@/lib/dictionaries';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PrintButton } from '@/components/print-button';
import { uploadOQCInspectionPhoto } from '@/app/upload-actions';
import { PhotoUpload } from '@/components/photo-upload';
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
      defects: true,
    }
  });
  if (!order) return notFound();
  const [inspectors, defectTypes] = await Promise.all([
    getDictionaryOptions('inspector'),
    getDictionaryOptions('defect_type'),
  ]);
  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">OQC检验单 - {order.orderNo}</h1>
        <div className="flex gap-2">
          <Link href="/oqc"><Button variant="outline">返回列表</Button></Link>
          <PrintButton />
          {order.status === 'pending' && (
            <form action={startOQCInspection.bind(null, id)} className="flex gap-2 items-center">
              <select name="inspector" className="border rounded-md px-2 h-9 text-sm" required>
                <option value="">选择检验员</option>
                {inspectors.map(function(n) { return <option key={n.value} value={n.value}>{n.label}</option>; })}
              </select>
              <Button type="submit">开始检验</Button>
            </form>
          )}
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
      <div className="grid grid-cols-4 gap-2 text-sm text-gray-500">
        <span>销售单号: {order.salesNo || '-'}</span>
        <span>工单号: {order.workOrderNo || '-'}</span>
        <span>出货数量: {order.quantity}</span>
        <span>检验水平: {order.inspectLevel}</span>
        <span>检验员: {order.inspector || '-'}</span>
      </div>
      {order.results.length > 0 && (
        <Card><CardHeader><CardTitle>检验项结果</CardTitle></CardHeader><CardContent>
          <Table><TableHeader><TableRow>
            <TableHead>检验项</TableHead><TableHead>标准值</TableHead><TableHead>公差</TableHead><TableHead>实测值</TableHead><TableHead>判定</TableHead><TableHead>备注</TableHead><TableHead>照片</TableHead>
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
                <TableCell><PhotoUpload resultId={r.id} orderId={id} action={uploadOQCInspectionPhoto} currentPhoto={r.photo || undefined} /></TableCell>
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
      <Card><CardHeader><CardTitle>不合格品记录</CardTitle></CardHeader><CardContent>
        {order.defects.length > 0 && (
          <Table className="mb-4"><TableHeader><TableRow>
            <TableHead>缺陷类型</TableHead><TableHead>描述</TableHead><TableHead>数量</TableHead><TableHead>处置方式</TableHead><TableHead>审批</TableHead>
          </TableRow></TableHeader>
          <TableBody>{order.defects.map(function(d) {
            return (
              <TableRow key={d.id}>
                <TableCell>{d.defectType}</TableCell>
                <TableCell>{d.description}</TableCell>
                <TableCell>{d.quantity}</TableCell>
                <TableCell><Badge>{DEFECT_DISPOSITION_TYPES.find(function(dt) { return dt.value === d.disposition; })?.label || d.disposition}</Badge></TableCell>
                <TableCell>{d.dispositionStatus === 'approved' ? d.approvedBy : '待审批'}</TableCell>
              </TableRow>
            );
          })}</TableBody></Table>
        )}
        {order.status !== 'pending' && (
          <div className="border-t pt-4">
            <h3 className="text-sm font-medium mb-3">添加不合格品记录</h3>
            <form action={addOQCDefect.bind(null, id)} className="flex gap-2 items-end flex-wrap">
              <div><Label className="text-xs">缺陷类型</Label>
                <select name="defectType" className="border rounded px-2 h-8 text-sm" required>
                  <option value="">请选择</option>
                  {defectTypes.map(function(t) { return <option key={t.value} value={t.value}>{t.label}</option>; })}
                </select>
              </div>
              <div><Label className="text-xs">描述</Label><Input name="description" className="h-8 w-48" placeholder="如 功能异常" /></div>
              <div><Label className="text-xs">数量</Label><Input name="quantity" type="number" defaultValue="1" className="h-8 w-20" min="1" /></div>
              <Button type="submit" size="sm" className="h-8">添加</Button>
            </form>
          </div>
        )}
        {order.defects.filter(function(d) { return d.disposition === 'pending'; }).length > 0 && (
          <div className="border-t pt-4 mt-4">
            <h3 className="text-sm font-medium mb-3">处置审批</h3>
            {order.defects.filter(function(d) { return d.disposition === 'pending'; }).map(function(d) {
              return (
                <form key={d.id} action={updateOQCDisposition.bind(null, d.id, id)} className="flex gap-2 items-end mb-2 flex-wrap">
                  <span className="text-sm">{d.defectType} x{d.quantity}</span>
                  <div><Label className="text-xs">处置方式</Label>
                    <select name="disposition" className="border rounded px-2 h-8 text-sm">
                      {DEFECT_DISPOSITION_TYPES.map(function(dt) { return <option key={dt.value} value={dt.value}>{dt.label}</option>; })}
                    </select>
                  </div>
                  <div><Label className="text-xs">审批人</Label><Input name="approvedBy" className="h-8 w-28" defaultValue="质量经理" /></div>
                  <div><Label className="text-xs">备注</Label><Input name="remark" className="h-8 w-36" /></div>
                  <Button type="submit" size="sm" className="h-8">审批</Button>
                </form>
              );
            })}
          </div>
        )}
      </CardContent></Card>
    </div>
  );
}
