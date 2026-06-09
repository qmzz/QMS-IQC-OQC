import { createIQCOrder } from '@/app/actions3';
import { AqlPreview } from '@/components/aql-preview';
import { FormErrorHandler } from '@/components/form-error-handler';
import { IQCSourceFields } from '@/components/iqc-source-fields';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getDictionaryOptions } from '@/lib/dictionaries';
import { prisma } from '@/lib/db';
import Link from 'next/link';

export default async function NewIQCPage() {
  const [materials, suppliers, templates, receipts, inspectionLevels, aqlValues] = await Promise.all([
    prisma.material.findMany({ orderBy: { name: 'asc' } }),
    prisma.supplier.findMany({ orderBy: { name: 'asc' } }),
    prisma.inspectionTemplate.findMany({ orderBy: { name: 'asc' }, include: { material: true } }),
    prisma.incomingReceipt.findMany({
      where: { status: 'pending' },
      orderBy: { receivedAt: 'desc' },
      include: { material: true, supplier: true },
    }),
    getDictionaryOptions('inspection_level'),
    getDictionaryOptions('aql_value'),
  ]);

  const templateOptions = templates.map(function(template) {
    return {
      id: template.id,
      name: template.name,
      materialId: template.materialId,
      materialName: template.material?.name || null,
    };
  });
  const receiptOptions = receipts.map(function(receipt) {
    return {
      id: receipt.id,
      receiptNo: receipt.receiptNo,
      purchaseNo: receipt.purchaseNo,
      batchNo: receipt.batchNo,
      quantity: receipt.quantity,
      materialId: receipt.materialId,
      supplierId: receipt.supplierId,
      materialName: receipt.material.name,
      supplierName: receipt.supplier.name,
    };
  });

  return (
    <div className="max-w-2xl space-y-4">
      <FormErrorHandler />
      <h1 className="text-2xl font-bold">新建 IQC 检验单</h1>
      <Card>
        <CardHeader>
          <CardTitle>检验单信息</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createIQCOrder} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <IQCSourceFields materials={materials} suppliers={suppliers} templates={templateOptions} receipts={receiptOptions} />
              <div>
                <Label>检验水平</Label>
                <select name="inspectLevel" className="w-full rounded-md border p-2" defaultValue="II">
                  {inspectionLevels.map(function(level) {
                    return <option key={level.value} value={level.value}>{level.value === 'II' ? level.label + '（默认）' : level.label}</option>;
                  })}
                </select>
              </div>
              <div>
                <Label>采购单号</Label>
                <Input name="purchaseNo" placeholder="如 PO-2026-001" />
              </div>
              <div>
                <Label>批次号</Label>
                <Input name="batchNo" placeholder="如 B20260601" />
              </div>
              <div>
                <Label>来料数量</Label>
                <Input name="quantity" type="number" required min="1" placeholder="请输入批量" />
              </div>
              <div>
                <Label>AQL 值</Label>
                <select name="aqlValue" className="w-full rounded-md border p-2" defaultValue="1.0">
                  {aqlValues.map(function(value) {
                    return <option key={value.value} value={value.value}>AQL = {value.label}</option>;
                  })}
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
