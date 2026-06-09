import { createOQCOrder } from '@/app/actions4';
import { AqlPreview } from '@/components/aql-preview';
import { FormErrorHandler } from '@/components/form-error-handler';
import { OQCSourceFields } from '@/components/oqc-source-fields';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { getDictionaryOptions } from '@/lib/dictionaries';
import { prisma } from '@/lib/db';
import Link from 'next/link';

export default async function NewOQCPage() {
  const [materials, templates, batches, inspectionLevels, aqlValues] = await Promise.all([
    prisma.material.findMany({ orderBy: { name: 'asc' } }),
    prisma.inspectionTemplate.findMany({ orderBy: { name: 'asc' }, include: { material: true } }),
    prisma.finishedGoodsBatch.findMany({
      where: { status: 'pending' },
      orderBy: { completedAt: 'desc' },
      include: { material: true },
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

  const batchOptions = batches.map(function(batch) {
    return {
      id: batch.id,
      batchNo: batch.batchNo,
      salesNo: batch.salesNo,
      workOrderNo: batch.workOrderNo,
      productName: batch.productName,
      productSpec: batch.productSpec,
      quantity: batch.quantity,
      materialId: batch.materialId,
      materialName: batch.material.name,
    };
  });

  return (
    <div className="max-w-2xl space-y-4">
      <FormErrorHandler />
      <h1 className="text-2xl font-bold">新建 OQC 检验单</h1>
      <Card>
        <CardHeader>
          <CardTitle>检验单信息</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createOQCOrder} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <OQCSourceFields materials={materials} templates={templateOptions} batches={batchOptions} />
              <div>
                <Label>检验水平</Label>
                <select name="inspectLevel" className="w-full rounded-md border p-2" defaultValue="II">
                  {inspectionLevels.map(function(level) {
                    return <option key={level.value} value={level.value}>{level.value === 'II' ? level.label + '（默认）' : level.label}</option>;
                  })}
                </select>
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
              <Link href="/oqc"><Button variant="outline">取消</Button></Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
