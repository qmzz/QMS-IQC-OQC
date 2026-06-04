import { prisma } from '@/lib/db';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Plus, Eye, Trash2 } from 'lucide-react';
import { deleteCAPA } from '@/app/actions5';
const stColor: Record<string, string> = { open: 'bg-red-100 text-red-800', investigating: 'bg-yellow-100 text-yellow-800', implementing: 'bg-blue-100 text-blue-800', verified: 'bg-green-100 text-green-800', closed: 'bg-gray-100 text-gray-800' };
const stLabel: Record<string, string> = { open: '待处理', investigating: '调查中', implementing: '实施中', verified: '已验证', closed: '已关闭' };
const typeLabel: Record<string, string> = { corrective: '纠正措施', preventive: '预防措施' };
const priColor: Record<string, string> = { high: 'text-red-600', medium: 'text-yellow-600', low: 'text-green-600' };
export default async function CAPAPage() {
  const items = await prisma.cAPA.findMany({ orderBy: { createdAt: 'desc' }, include: { defect: { include: { iqc: true } } } });
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">CAPA 纠正预防措施</h1>
        <Link href="/capa/new"><Button><Plus className="w-4 h-4 mr-2" />新建CAPA</Button></Link>
      </div>
      <Card><CardContent className="p-0">
        <Table><TableHeader><TableRow>
          <TableHead>CAPA编号</TableHead><TableHead>标题</TableHead><TableHead>类型</TableHead><TableHead>来源</TableHead><TableHead>负责人</TableHead><TableHead>优先级</TableHead><TableHead>状态</TableHead><TableHead>操作</TableHead>
        </TableRow></TableHeader>
        <TableBody>{items.length === 0 ? (
          <TableRow><TableCell colSpan={8} className="text-center text-gray-400 py-8">暂无CAPA记录</TableCell></TableRow>
        ) : items.map(function(c) {
          return (
            <TableRow key={c.id}>
              <TableCell className="font-mono">{c.capaNo}</TableCell>
              <TableCell className="font-medium">{c.title}</TableCell>
              <TableCell>{typeLabel[c.type] || c.type}</TableCell>
              <TableCell>{c.source}</TableCell>
              <TableCell>{c.responsiblePerson}</TableCell>
              <TableCell className={priColor[c.priority]}>{c.priority === 'high' ? '高' : c.priority === 'medium' ? '中' : '低'}</TableCell>
              <TableCell><Badge className={stColor[c.status]}>{stLabel[c.status]}</Badge></TableCell>
              <TableCell>
                <Link href={'/capa/' + c.id} className="mr-2"><Button variant="ghost" size="sm"><Eye className="w-4 h-4" /></Button></Link>
                <form action={deleteCAPA.bind(null, c.id)} className="inline"><Button variant="ghost" size="sm" type="submit"><Trash2 className="w-4 h-4 text-red-500" /></Button></form>
              </TableCell>
            </TableRow>
          );
        })}</TableBody></Table>
      </CardContent></Card>
    </div>
  );
}