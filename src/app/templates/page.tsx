import { prisma } from '@/lib/db';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { deleteTemplate } from '@/app/actions2';
import { Pagination } from '@/components/pagination';

const PAGE_SIZE = 20;

export default async function TemplatesPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const { q, page: pageStr } = await searchParams;
  const currentPage = Math.max(1, Number(pageStr) || 1);
  const where: any = {};
  if (q) {
    where.OR = [
      { name: { contains: q } },
      { category: { contains: q } },
      { material: { name: { contains: q } } },
    ];
  }

  const [items, totalCount] = await Promise.all([
    prisma.inspectionTemplate.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: { material: true, items: true },
      skip: (currentPage - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.inspectionTemplate.count({ where }),
  ]);
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">检验模板管理</h1>
        <Link href="/templates/new"><Button><Plus className="w-4 h-4 mr-2" />新增模板</Button></Link>
      </div>

      <div className="flex gap-3 items-center">
        <form className="flex gap-2" action="/templates">
          <input name="q" defaultValue={q} placeholder="搜索模板名称/分类/物料..." className="border rounded-md px-3 py-1.5 text-sm w-64" />
          <Button type="submit" size="sm" variant="outline">搜索</Button>
        </form>
      </div>

      <Card><CardContent className="p-0">
        <Table><TableHeader><TableRow>
          <TableHead>模板名称</TableHead><TableHead>分类</TableHead><TableHead>关联物料</TableHead><TableHead>检验项数</TableHead><TableHead>操作</TableHead>
        </TableRow></TableHeader>
        <TableBody>{items.length === 0 ? (
          <TableRow><TableCell colSpan={5} className="text-center text-gray-400 py-8">暂无检验模板</TableCell></TableRow>
        ) : items.map(function(t) {
          return (
            <TableRow key={t.id}>
              <TableCell className="font-medium">{t.name}</TableCell>
              <TableCell>{t.category}</TableCell>
              <TableCell>{t.material?.name || '-'}</TableCell>
              <TableCell>{t.items.length}</TableCell>
              <TableCell>
                <Link href={'/templates/' + t.id + '/edit'} className="mr-2"><Button variant="ghost" size="sm"><Pencil className="w-4 h-4" /></Button></Link>
                <form action={deleteTemplate.bind(null, t.id)} className="inline"><Button variant="ghost" size="sm" type="submit"><Trash2 className="w-4 h-4 text-red-500" /></Button></form>
              </TableCell>
            </TableRow>
          );
        })}</TableBody></Table>
      </CardContent></Card>
      <Pagination currentPage={currentPage} totalPages={totalPages} basePath="/templates" searchParams={q ? { q } : {}} />
    </div>
  );
}