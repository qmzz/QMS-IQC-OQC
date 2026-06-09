import { createSupplier } from '@/app/actions';
import { FormErrorHandler } from '@/components/form-error-handler';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Link from 'next/link';

export default function NewSupplierPage() {
  return (
    <div className="max-w-2xl space-y-4">
      <FormErrorHandler />
      <h1 className="text-2xl font-bold">新增供应商</h1>
      <Card>
        <CardHeader>
          <CardTitle>供应商信息</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createSupplier} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>供应商编码 <span className="text-red-500">*</span></Label>
                <Input name="code" required placeholder="如 SUP-001" />
              </div>
              <div>
                <Label>供应商名称 <span className="text-red-500">*</span></Label>
                <Input name="name" required />
              </div>
              <div>
                <Label>联系人</Label>
                <Input name="contact" />
              </div>
              <div>
                <Label>电话</Label>
                <Input name="phone" />
              </div>
              <div>
                <Label>邮箱</Label>
                <Input name="email" type="email" />
              </div>
              <div>
                <Label>地址</Label>
                <Input name="address" />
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
