import { updateMaterial } from '@/app/actions';
import { FormErrorHandler } from '@/components/form-error-handler';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { prisma } from '@/lib/db';
import { INSPECTION_STANDARDS, MATERIAL_CATEGORIES, UNITS } from '@/lib/constants';
import Link from 'next/link';
import { notFound } from 'next/navigation';

export default async function EditMaterialPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const material = await prisma.material.findUnique({ where: { id } });
  if (!material) return notFound();

  return (
    <div className="max-w-2xl space-y-4">
      <FormErrorHandler />
      <h1 className="text-2xl font-bold">编辑物料</h1>
      <Card>
        <CardHeader>
          <CardTitle>物料信息</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={updateMaterial.bind(null, id)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>物料编码 <span className="text-red-500">*</span></Label>
                <Input name="code" defaultValue={material.code} required />
              </div>
              <div>
                <Label>物料名称 <span className="text-red-500">*</span></Label>
                <Input name="name" defaultValue={material.name} required />
              </div>
              <div>
                <Label>规格型号</Label>
                <Input name="spec" defaultValue={material.spec} />
              </div>
              <div>
                <Label>单位</Label>
                <select name="unit" className="w-full rounded-md border p-2" defaultValue={material.unit} required>
                  <option value="">请选择</option>
                  {UNITS.map(function(unit) {
                    return <option key={unit} value={unit}>{unit}</option>;
                  })}
                </select>
              </div>
              <div>
                <Label>分类</Label>
                <select name="category" className="w-full rounded-md border p-2" defaultValue={material.category}>
                  <option value="">请选择</option>
                  {MATERIAL_CATEGORIES.map(function(category) {
                    return <option key={category} value={category}>{category}</option>;
                  })}
                </select>
              </div>
              <div>
                <Label>检验标准</Label>
                <select name="inspectStd" className="w-full rounded-md border p-2" defaultValue={material.inspectStd}>
                  <option value="">请选择</option>
                  {INSPECTION_STANDARDS.map(function(standard) {
                    return <option key={standard} value={standard}>{standard}</option>;
                  })}
                </select>
              </div>
            </div>
            <div className="flex gap-2">
              <Button type="submit">保存</Button>
              <Link href="/materials"><Button variant="outline">取消</Button></Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
