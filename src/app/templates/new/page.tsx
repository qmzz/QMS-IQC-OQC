import { prisma } from '@/lib/db';
import { createTemplate } from '@/app/actions2';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { TEMPLATE_CATEGORIES } from '@/lib/constants';
import Link from 'next/link';
export default async function NewTemplatePage() {
  const materials = await prisma.material.findMany({ orderBy: { name: 'asc' } });
  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold">新增检验模板</h1>
      <Card><CardHeader><CardTitle>模板信息</CardTitle></CardHeader><CardContent>
        <form action={createTemplate} className="space-y-4">
          <div><Label>模板名称</Label><Input name="name" required placeholder="如 电芯来料检验模板" /></div>
          <div><Label>分类</Label>
            <select name="category" className="w-full border rounded-md p-2">
              <option value="">请选择分类</option>
              {TEMPLATE_CATEGORIES.map(function(c) { return <option key={c} value={c}>{c}</option>; })}
            </select>
          </div>
          <div><Label>描述</Label><Input name="description" placeholder="模板用途说明" /></div>
          <div><Label>关联物料</Label>
            <select name="materialId" className="w-full border rounded-md p-2">
              <option value="">不关联</option>
              {materials.map(function(m) { return <option key={m.id} value={m.id}>{m.name} ({m.code})</option>; })}
            </select>
          </div>
          <div className="flex gap-2"><Button type="submit">保存</Button><Link href="/templates"><Button variant="outline">取消</Button></Link></div>
        </form>
      </CardContent></Card>
    </div>
  );
}