import { updateSupplier } from '@/app/actions';
import { FormErrorHandler } from '@/components/form-error-handler';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { prisma } from '@/lib/db';
import Link from 'next/link';
import { notFound } from 'next/navigation';

export default async function EditSupplierPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supplier = await prisma.supplier.findUnique({ where: { id } });
  if (!supplier) return notFound();

  return (
    <div className="max-w-2xl space-y-4">
      <FormErrorHandler />
      <h1 className="text-2xl font-bold">编辑供应商</h1>
      <Card>
        <CardHeader>
          <CardTitle>供应商信息</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={updateSupplier.bind(null, id)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>供应商编码 <span className="text-red-500">*</span></Label>
                <Input name="code" defaultValue={supplier.code} required />
              </div>
              <div>
                <Label>供应商名称 <span className="text-red-500">*</span></Label>
                <Input name="name" defaultValue={supplier.name} required />
              </div>
              <div>
                <Label>联系人</Label>
                <Input name="contact" defaultValue={supplier.contact} />
              </div>
              <div>
                <Label>电话</Label>
                <Input name="phone" defaultValue={supplier.phone} />
              </div>
              <div>
                <Label>邮箱</Label>
                <Input name="email" type="email" defaultValue={supplier.email} />
              </div>
              <div>
                <Label>地址</Label>
                <Input name="address" defaultValue={supplier.address} />
              </div>
            </div>
            <div className="flex gap-2">
              <Button type="submit">保存</Button>
              <Link href="/suppliers"><Button variant="outline">取消</Button></Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
