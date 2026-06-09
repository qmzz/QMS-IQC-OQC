import { createFinishedGoodsBatch } from '@/app/source-actions';
import { FormErrorHandler } from '@/components/form-error-handler';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { prisma } from '@/lib/db';
import Link from 'next/link';

export default async function NewFinishedBatchPage() {
  const materials = await prisma.material.findMany({ orderBy: { name: 'asc' } });

  return (
    <div className="max-w-2xl space-y-4">
      <FormErrorHandler />
      <h1 className="text-2xl font-bold">新增完工批次</h1>
      <Card>
        <CardHeader>
          <CardTitle>完工信息</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createFinishedGoodsBatch} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>完工批次 <span className="text-red-500">*</span></Label>
                <Input name="batchNo" required placeholder="如 FG-2026-004" />
              </div>
              <div>
                <Label>产品名称 <span className="text-red-500">*</span></Label>
                <Input name="productName" required placeholder="如 48V 100Ah 电池模组" />
              </div>
              <div>
                <Label>产品规格</Label>
                <Input name="productSpec" placeholder="如 48V 100Ah LiFePO4" />
              </div>
              <div>
                <Label>数量 <span className="text-red-500">*</span></Label>
                <Input name="quantity" type="number" min="1" required placeholder="请输入完工数量" />
              </div>
              <div>
                <Label>销售单号</Label>
                <Input name="salesNo" placeholder="如 SO-2026-004" />
              </div>
              <div>
                <Label>工单号</Label>
                <Input name="workOrderNo" placeholder="如 WO-2026-004" />
              </div>
              <div className="col-span-2">
                <Label>物料 <span className="text-red-500">*</span></Label>
                <select name="materialId" className="w-full rounded-md border p-2" required>
                  <option value="">请选择物料</option>
                  {materials.map(function(material) {
                    return <option key={material.id} value={material.id}>{material.name} ({material.code})</option>;
                  })}
                </select>
              </div>
            </div>
            <div className="flex gap-2">
              <Button type="submit">保存</Button>
              <Link href="/finished-batches"><Button variant="outline">取消</Button></Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
