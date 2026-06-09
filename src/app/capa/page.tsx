import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { deleteCAPA } from '@/app/actions5';
import { prisma } from '@/lib/db';
import { Eye, Plus, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { Pagination } from '@/components/pagination';

const stColor: Record<string, string> = { open: 'bg-red-100 text-red-800', investigating: 'bg-yellow-100 text-yellow-800', implementing: 'bg-blue-100 text-blue-800', verified: 'bg-green-100 text-green-800', closed: 'bg-gray-100 text-gray-800' };
const stLabel: Record<string, string> = { open: '待处理', investigating: '调查中', implementing: '实施中', verified: '已验证', closed: '已关闭' };
const typeLabel: Record<string, string> = { corrective: '纠正措施', preventive: '预防措施' };
const priLabel: Record<string, string> = { high: '高', medium: '中', low: '低' };
const priColor: Record<string, string> = { high: 'text-red-600', medium: 'text-yellow-600', low: 'text-green-600' };

const PAGE_SIZE = 20;

export default async function CAPAPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string; page?: string }> }) {
  const { status, q, page: pageStr } = await searchParams;
  const currentPage = Math.max(1, Number(pageStr) || 1);
  const where: any = {};
  if (status && status !== 'all') where.status = status;
  if (q) {
    where.OR = [
      { capaNo: { contains: q } },
      { title: { contains: q } },
      { responsiblePerson: { contains: q } },
      { rootCause: { contains: q } },
    ];
  }

  const [items, totalCount, counts] = await Promise.all([
    prisma.cAPA.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: { defect: { include: { iqc: true, oqc: true } } },
      skip: (currentPage - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.cAPA.count({ where }),
    prisma.cAPA.groupBy({ by: ['status'], _count: true }),
  ]);
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">CAPA 纠正预防措施</h1>
        <Link href="/capa/new"><Button><Plus className="mr-2 h-4 w-4" />新建 CAPA</Button></Link>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          {['all', 'open', 'investigating', 'implementing', 'verified', 'closed'].map(function(s) {
            const label = s === 'all' ? '全部' : stLabel[s];
            const count = counts.find(function(c) { return c.status === s; })?._count || 0;
            const active = (status || 'all') === s;
            return (
              <Link key={s} href={s === 'all' ? '/capa' : '/capa?status=' + s}>
                <Badge className={active ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'}>{label} ({count})</Badge>
              </Link>
            );
          })}
        </div>
        <form className="ml-auto flex gap-2" action="/capa">
          <input name="q" defaultValue={q} placeholder="搜索编号/标题/负责人" className="w-64 rounded-md border px-3 py-1.5 text-sm" />
          <Button type="submit" size="sm" variant="outline">搜索</Button>
        </form>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>CAPA 编号</TableHead>
                <TableHead>标题</TableHead>
                <TableHead>类型</TableHead>
                <TableHead>来源</TableHead>
                <TableHead>负责人</TableHead>
                <TableHead>优先级</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.length === 0 ? (
                <TableRow><TableCell colSpan={8} className="py-8 text-center text-gray-400">暂无 CAPA 记录</TableCell></TableRow>
              ) : items.map(function(capa) {
                const sourceNo = capa.defect?.iqc?.orderNo || capa.defect?.oqc?.orderNo || capa.source;
                return (
                  <TableRow key={capa.id}>
                    <TableCell className="font-mono">{capa.capaNo}</TableCell>
                    <TableCell className="font-medium">{capa.title}</TableCell>
                    <TableCell>{typeLabel[capa.type] || capa.type}</TableCell>
                    <TableCell>{sourceNo || '-'}</TableCell>
                    <TableCell>{capa.responsiblePerson || '-'}</TableCell>
                    <TableCell className={priColor[capa.priority]}>{priLabel[capa.priority] || capa.priority}</TableCell>
                    <TableCell><Badge className={stColor[capa.status]}>{stLabel[capa.status] || capa.status}</Badge></TableCell>
                    <TableCell>
                      <Link href={'/capa/' + capa.id} className="mr-2"><Button variant="ghost" size="sm"><Eye className="h-4 w-4" /></Button></Link>
                      <form action={deleteCAPA.bind(null, capa.id)} className="inline"><Button variant="ghost" size="sm" type="submit"><Trash2 className="h-4 w-4 text-red-500" /></Button></form>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Pagination currentPage={currentPage} totalPages={totalPages} basePath="/capa" searchParams={status ? { status } : {}} />
    </div>
  );
}