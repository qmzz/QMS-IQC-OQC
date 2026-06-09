import { addTemplateItem, deleteTemplateItem, updateTemplate } from '@/app/actions2';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getDictionaryOptions } from '@/lib/dictionaries';
import { prisma } from '@/lib/db';
import { Plus, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';

export default async function EditTemplatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [template, categories, methods] = await Promise.all([
    prisma.inspectionTemplate.findUnique({
      where: { id },
      include: { items: { orderBy: { sortOrder: 'asc' } }, material: true },
    }),
    getDictionaryOptions('template_category'),
    getDictionaryOptions('inspection_method'),
  ]);
  if (!template) return notFound();

  return (
    <div className="max-w-4xl space-y-6">
      <h1 className="text-2xl font-bold">编辑检验模板</h1>
      <Card>
        <CardHeader>
          <CardTitle>模板信息</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={updateTemplate.bind(null, id)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>模板名称</Label>
                <Input name="name" defaultValue={template.name} required />
              </div>
              <div>
                <Label>分类</Label>
                <select name="category" className="w-full rounded-md border p-2" defaultValue={template.category}>
                  <option value="">请选择分类</option>
                  {categories.map(function(category) {
                    return <option key={category.value} value={category.value}>{category.label}</option>;
                  })}
                </select>
              </div>
            </div>
            <div>
              <Label>描述</Label>
              <Input name="description" defaultValue={template.description} />
            </div>
            {template.material && (
              <p className="text-sm text-gray-500">关联物料: {template.material.name} ({template.material.code})</p>
            )}
            <div className="flex gap-2">
              <Button type="submit">保存模板</Button>
              <Link href="/templates"><Button variant="outline">返回</Button></Link>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>检验项管理</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>排序</TableHead>
                <TableHead>检验项目</TableHead>
                <TableHead>标准值</TableHead>
                <TableHead>公差</TableHead>
                <TableHead>测量方法</TableHead>
                <TableHead>关键项</TableHead>
                <TableHead>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {template.items.map(function(item) {
                return (
                  <TableRow key={item.id}>
                    <TableCell>{item.sortOrder}</TableCell>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell>{item.standard}</TableCell>
                    <TableCell>{item.tolerance}</TableCell>
                    <TableCell>{item.method}</TableCell>
                    <TableCell>{item.isKey ? <Badge className="bg-red-100 text-red-800">关键</Badge> : <Badge variant="outline">一般</Badge>}</TableCell>
                    <TableCell>
                      <form action={deleteTemplateItem.bind(null, item.id, id)} className="inline">
                        <Button variant="ghost" size="sm" type="submit"><Trash2 className="h-4 w-4 text-red-500" /></Button>
                      </form>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>

          <div className="mt-4 border-t pt-4">
            <h3 className="mb-3 text-sm font-medium">添加检验项</h3>
            <form action={addTemplateItem.bind(null, id)} className="grid grid-cols-6 items-end gap-2">
              <div>
                <Label className="text-xs">排序</Label>
                <Input name="sortOrder" type="number" defaultValue={template.items.length + 1} className="h-8" />
              </div>
              <div>
                <Label className="text-xs">检验项目</Label>
                <Input name="name" required className="h-8" />
              </div>
              <div>
                <Label className="text-xs">标准值</Label>
                <Input name="standard" className="h-8" />
              </div>
              <div>
                <Label className="text-xs">公差</Label>
                <Input name="tolerance" className="h-8" />
              </div>
              <div>
                <Label className="text-xs">测量方法</Label>
                <select name="method" className="h-8 w-full rounded border px-2 text-sm">
                  <option value="">请选择</option>
                  {methods.map(function(method) {
                    return <option key={method.value} value={method.value}>{method.label}</option>;
                  })}
                </select>
              </div>
              <div className="flex items-center gap-2 pb-0.5">
                <label className="flex items-center gap-1 text-xs"><input type="checkbox" name="isKey" />关键项</label>
                <Button type="submit" size="sm" className="h-8"><Plus className="mr-1 h-3 w-3" />添加</Button>
              </div>
            </form>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
