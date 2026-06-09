import { createTemplate } from '@/app/actions2';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getDictionaryOptions } from '@/lib/dictionaries';
import { prisma } from '@/lib/db';
import Link from 'next/link';

export default async function NewTemplatePage() {
  const [materials, categories] = await Promise.all([
    prisma.material.findMany({ orderBy: { name: 'asc' } }),
    getDictionaryOptions('template_category'),
  ]);

  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold">新增检验模板</h1>
      <Card>
        <CardHeader>
          <CardTitle>模板信息</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createTemplate} className="space-y-4">
            <div>
              <Label>模板名称</Label>
              <Input name="name" required placeholder="如 电芯来料检验模板" />
            </div>
            <div>
              <Label>分类</Label>
              <select name="category" className="w-full rounded-md border p-2">
                <option value="">请选择分类</option>
                {categories.map(function(category) {
                  return <option key={category.value} value={category.value}>{category.label}</option>;
                })}
              </select>
            </div>
            <div>
              <Label>描述</Label>
              <Input name="description" placeholder="模板用途说明" />
            </div>
            <div>
              <Label>关联物料</Label>
              <select name="materialId" className="w-full rounded-md border p-2">
                <option value="">不关联</option>
                {materials.map(function(material) {
                  return <option key={material.id} value={material.id}>{material.name} ({material.code})</option>;
                })}
              </select>
            </div>
            <div className="flex gap-2">
              <Button type="submit">保存</Button>
              <Link href="/templates"><Button variant="outline">取消</Button></Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
