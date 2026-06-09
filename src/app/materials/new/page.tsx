import { createMaterial } from '@/app/actions';
import { FormErrorHandler } from '@/components/form-error-handler';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getDictionaryOptions } from '@/lib/dictionaries';
import Link from 'next/link';

export default async function NewMaterialPage() {
  const [units, categories, standards] = await Promise.all([
    getDictionaryOptions('unit'),
    getDictionaryOptions('material_category'),
    getDictionaryOptions('inspection_standard'),
  ]);

  return (
    <div className="max-w-2xl space-y-4">
      <FormErrorHandler />
      <h1 className="text-2xl font-bold">新增物料</h1>
      <Card>
        <CardHeader>
          <CardTitle>物料信息</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createMaterial} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>物料编码 <span className="text-red-500">*</span></Label>
                <Input name="code" required placeholder="如 BAT-NCM-001" />
              </div>
              <div>
                <Label>物料名称 <span className="text-red-500">*</span></Label>
                <Input name="name" required />
              </div>
              <div>
                <Label>规格型号</Label>
                <Input name="spec" placeholder="如 3.7V 50Ah" />
              </div>
              <div>
                <Label>单位</Label>
                <select name="unit" className="w-full rounded-md border p-2" required>
                  <option value="">请选择</option>
                  {units.map(function(unit) {
                    return <option key={unit.value} value={unit.value}>{unit.label}</option>;
                  })}
                </select>
              </div>
              <div>
                <Label>分类</Label>
                <select name="category" className="w-full rounded-md border p-2">
                  <option value="">请选择</option>
                  {categories.map(function(category) {
                    return <option key={category.value} value={category.value}>{category.label}</option>;
                  })}
                </select>
              </div>
              <div>
                <Label>检验标准</Label>
                <select name="inspectStd" className="w-full rounded-md border p-2">
                  <option value="">请选择</option>
                  {standards.map(function(standard) {
                    return <option key={standard.value} value={standard.value}>{standard.label}</option>;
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
