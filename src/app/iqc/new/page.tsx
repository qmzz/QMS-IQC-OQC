import { prisma } from '@/lib/db';
import { createIQCOrder } from '@/app/actions3';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AqlPreview } from '@/components/aql-preview';
import { AQL_VALUES, INSPECTION_LEVELS } from '@/lib/constants';
import Link from 'next/link';

export default async function NewIQCPage() {
  const [materials, suppliers, templates] = await Promise.all([
    prisma.material.findMany({ orderBy: { name: 'asc' } }),
    prisma.supplier.findMany({ orderBy: { name: 'asc' } }),
    prisma.inspectionTemplate.findMany({ orderBy: { name: 'asc' }, include: { material: true } }),
  ]);

  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold">新建 IQC 检验单</h1>
      <Card>
        <CardHeader><CardTitle>检验单信息</CardTitle></CardHeader>
        <CardContent>
          <form action={createIQCOrder} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><Label>物料</Label>
                <select name="materialId" className="w-full border rounded-md p-2" required>
                  <option value="">请选择物料</option>
                  {materials.map(function(m) { return <option key={m.id} value={m.id}>{m.name} ({m.code})</option>; })}
                </select>
              </div>
              <div><Label>供应商</Label>
                <select name="supplierId" className="w-full border rounded-md p-2" required>
                  <option value="">请选择供应商</option>
                  {suppliers.map(function(s) { return <option key={s.id} value={s.id}>{s.name} ({s.code})</option>; })}
                </select>
              </div>
              <div><Label>检验模板</Label>
                <select name="templateId" className="w-full border rounded-md p-2">
                  <option value="">不使用模板</option>
                  {templates.map(function(t) { return <option key={t.id} value={t.id}>{t.name} {t.material ? ' - ' + t.material.name : ''}</option>; })}
                </select>
              </div>
              <div><Label>检验水平</Label>
                <select name="inspectLevel" className="w-full border rounded-md p-2" defaultValue="II">
                  {INSPECTION_LEVELS.map(function(l) { return <option key={l} value={l}>{l === 'II' ? 'II（默认）' : l}</option>; })}
                </select>
              </div>
              <div><Label>采购单号</Label><Input name="purchaseNo" placeholder="如 PO-2026-001" /></div>
              <div><Label>批次号</Label><Input name="batchNo" placeholder="如 B20260601" /></div>
              <div><Label>来料数量</Label><Input name="quantity" type="number" required min="1" placeholder="请输入批量" /></div>
              <div><Label>AQL 值</Label>
                <select name="aqlValue" className="w-full border rounded-md p-2" defaultValue="1.0">
                  {AQL_VALUES.map(function(v) { return <option key={v} value={v}>AQL = {v}</option>; })}
                </select>
              </div>
            </div>
            <AqlPreview />
            <div className="flex gap-2">
              <Button type="submit">创建</Button>
              <Link href="/iqc"><Button variant="outline">取消</Button></Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
