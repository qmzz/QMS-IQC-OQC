import { prisma } from '@/lib/db';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Pencil, Trash2, Eye } from 'lucide-react';
import { deleteTemplate } from '@/app/actions2';
export default async function TemplatesPage() {
  const items = await prisma.inspectionTemplate.findMany({ orderBy: { createdAt: 'desc' }, include: { material: true, items: true } });
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">检验模板管理</h1>
        <Link href="/templates/new"><Button><Plus className="w-4 h-4 mr-2" />新增模板</Button></Link>
      </div>
      <Card><CardContent className="p-0">
        <Table><TableHeader><TableRow>
          <TableHead>模板名称</TableHead><TableHead>分类</TableHead><TableHead>关联物料</TableHead><TableHead>检验项数</TableHead><TableHead>操作</TableHead>
        </TableRow></TableHeader>
        <TableBody>{items.map(function(t) {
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
    </div>
  );
}