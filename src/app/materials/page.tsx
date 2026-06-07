import { prisma } from '@/lib/db';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { deleteMaterial } from '@/app/actions';

export default async function MaterialsPage({ searchParams }: { searchParams: Promise<{ q?: string; category?: string }> }) {
  const { q, category } = await searchParams;
  const where: any = {};
  if (q) {
    where.OR = [
      { code: { contains: q } },
      { name: { contains: q } },
      { spec: { contains: q } },
    ];
  }
  if (category) where.category = category;

  const items = await prisma.material.findMany({ where, orderBy: { createdAt: 'desc' } });
  const categories = await prisma.material.groupBy({ by: ['category'], _count: true, where: { category: { not: '' } } });

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">物料管理</h1>
        <Link href="/materials/new"><Button><Plus className="w-4 h-4 mr-2" />新增物料</Button></Link>
      </div>

      {/* Search + Filter */}
      <div className="flex gap-3 items-center flex-wrap">
        <form className="flex gap-2" action="/materials">
          <input name="q" defaultValue={q} placeholder="搜索编码/名称/规格..." className="border rounded-md px-3 py-1.5 text-sm w-64" />
          <Button type="submit" size="sm" variant="outline">搜索</Button>
        </form>
        <div className="flex gap-1.5 flex-wrap">
          <Link href="/materials"><Badge className={!category ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 cursor-pointer'}>全部 ({items.length})</Badge></Link>
          {categories.map(function(c) {
            return (
              <Link key={c.category} href={'/materials?category=' + c.category}>
                <Badge className={category === c.category ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 cursor-pointer'}>{c.category} ({c._count})</Badge>
              </Link>
            );
          })}
        </div>
      </div>

      <Card><CardContent className="p-0">
        <Table><TableHeader><TableRow>
          <TableHead>编码</TableHead><TableHead>名称</TableHead><TableHead>规格</TableHead><TableHead>单位</TableHead><TableHead>分类</TableHead><TableHead>检验标准</TableHead><TableHead>操作</TableHead>
        </TableRow></TableHeader>
        <TableBody>{items.length === 0 ? (
          <TableRow><TableCell colSpan={7} className="text-center text-gray-400 py-8">暂无物料数据</TableCell></TableRow>
        ) : items.map(function(m) {
          return (
            <TableRow key={m.id}>
              <TableCell className="font-mono">{m.code}</TableCell>
              <TableCell className="font-medium">{m.name}</TableCell>
              <TableCell>{m.spec || '-'}</TableCell>
              <TableCell>{m.unit}</TableCell>
              <TableCell>{m.category ? <Badge variant="outline">{m.category}</Badge> : '-'}</TableCell>
              <TableCell className="text-xs">{m.inspectStd || '-'}</TableCell>
              <TableCell>
                <Link href={'/materials/' + m.id + '/edit'} className="mr-1"><Button variant="ghost" size="sm"><Pencil className="w-4 h-4" /></Button></Link>
                <form action={deleteMaterial.bind(null, m.id)} className="inline"><Button variant="ghost" size="sm" type="submit"><Trash2 className="w-4 h-4 text-red-500" /></Button></form>
              </TableCell>
            </TableRow>
          );
        })}</TableBody></Table>
      </CardContent></Card>
    </div>
  );
}