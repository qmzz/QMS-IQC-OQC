import { prisma } from '@/lib/db';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { deleteSupplier } from '@/app/actions';
import { Pagination } from '@/components/pagination';

const PAGE_SIZE = 20;

function RatingBadge({ rating }: { rating: number }) {
  if (rating === 0) return <Badge variant="outline">未评价</Badge>;
  if (rating >= 95) return <Badge className="bg-green-100 text-green-800">{rating}% 优秀</Badge>;
  if (rating >= 85) return <Badge className="bg-blue-100 text-blue-800">{rating}% 良好</Badge>;
  if (rating >= 70) return <Badge className="bg-yellow-100 text-yellow-800">{rating}% 一般</Badge>;
  return <Badge className="bg-red-100 text-red-800">{rating}% 较差</Badge>;
}

export default async function SuppliersPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const { q, page: pageStr } = await searchParams;
  const currentPage = Math.max(1, Number(pageStr) || 1);
  const where: any = {};
  if (q) {
    where.OR = [
      { code: { contains: q } },
      { name: { contains: q } },
      { contact: { contains: q } },
    ];
  }

  const [items, totalCount] = await Promise.all([
    prisma.supplier.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (currentPage - 1) * PAGE_SIZE, take: PAGE_SIZE }),
    prisma.supplier.count({ where }),
  ]);
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">供应商管理</h1>
        <Link href="/suppliers/new"><Button><Plus className="w-4 h-4 mr-2" />新增供应商</Button></Link>
      </div>

      <div className="flex gap-3 items-center">
        <form className="flex gap-2" action="/suppliers">
          <input name="q" defaultValue={q} placeholder="搜索编码/名称/联系人..." className="border rounded-md px-3 py-1.5 text-sm w-64" />
          <Button type="submit" size="sm" variant="outline">搜索</Button>
        </form>
      </div>

      <Card><CardContent className="p-0">
        <Table><TableHeader><TableRow>
          <TableHead>编码</TableHead><TableHead>名称</TableHead><TableHead>联系人</TableHead><TableHead>电话</TableHead><TableHead>邮箱</TableHead><TableHead>来料合格率</TableHead><TableHead>操作</TableHead>
        </TableRow></TableHeader>
        <TableBody>{items.length === 0 ? (
          <TableRow><TableCell colSpan={7} className="text-center text-gray-400 py-8">暂无供应商数据</TableCell></TableRow>
        ) : items.map(function(s) {
          return (
            <TableRow key={s.id}>
              <TableCell className="font-mono">{s.code}</TableCell>
              <TableCell className="font-medium"><Link href={'/suppliers/' + s.id} className="hover:underline">{s.name}</Link></TableCell>
              <TableCell>{s.contact || '-'}</TableCell>
              <TableCell>{s.phone || '-'}</TableCell>
              <TableCell className="text-xs">{s.email || '-'}</TableCell>
              <TableCell><RatingBadge rating={s.rating} /></TableCell>
              <TableCell>
                <Link href={'/suppliers/' + s.id} className="mr-1"><Button variant="ghost" size="sm"><Pencil className="w-4 h-4" /></Button></Link>
                <form action={deleteSupplier.bind(null, s.id)} className="inline"><Button variant="ghost" size="sm" type="submit"><Trash2 className="w-4 h-4 text-red-500" /></Button></form>
              </TableCell>
            </TableRow>
          );
        })}</TableBody></Table>
      </CardContent></Card>
      <Pagination currentPage={currentPage} totalPages={totalPages} basePath="/suppliers" searchParams={q ? { q } : {}} />
    </div>
  );
}