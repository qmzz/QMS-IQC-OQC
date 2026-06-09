import { createIncomingReceipt } from '@/app/source-actions';
import { FormErrorHandler } from '@/components/form-error-handler';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { prisma } from '@/lib/db';
import Link from 'next/link';

export default async function NewReceiptPage() {
  const [materials, suppliers] = await Promise.all([
    prisma.material.findMany({ orderBy: { name: 'asc' } }),
    prisma.supplier.findMany({ orderBy: { name: 'asc' } }),
  ]);

  return (
    <div className="max-w-2xl space-y-4">
      <FormErrorHandler />
      <h1 className="text-2xl font-bold">新增来料收料</h1>
      <Card>
        <CardHeader>
          <CardTitle>收料信息</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createIncomingReceipt} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>收料单号 <span className="text-red-500">*</span></Label>
                <Input name="receiptNo" required placeholder="如 RCV-2026-004" />
              </div>
              <div>
                <Label>采购单号</Label>
                <Input name="purchaseNo" placeholder="如 PO-2026-004" />
              </div>
              <div>
                <Label>批次号</Label>
                <Input name="batchNo" placeholder="如 B20260604" />
              </div>
              <div>
                <Label>数量 <span className="text-red-500">*</span></Label>
                <Input name="quantity" type="number" min="1" required placeholder="请输入来料数量" />
              </div>
              <div>
                <Label>物料 <span className="text-red-500">*</span></Label>
                <select name="materialId" className="w-full rounded-md border p-2" required>
                  <option value="">请选择物料</option>
                  {materials.map(function(material) {
                    return <option key={material.id} value={material.id}>{material.name} ({material.code})</option>;
                  })}
                </select>
              </div>
              <div>
                <Label>供应商 <span className="text-red-500">*</span></Label>
                <select name="supplierId" className="w-full rounded-md border p-2" required>
                  <option value="">请选择供应商</option>
                  {suppliers.map(function(supplier) {
                    return <option key={supplier.id} value={supplier.id}>{supplier.name} ({supplier.code})</option>;
                  })}
                </select>
              </div>
            </div>
            <div className="flex gap-2">
              <Button type="submit">保存</Button>
              <Link href="/receipts"><Button variant="outline">取消</Button></Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
