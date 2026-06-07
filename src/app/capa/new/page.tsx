import { prisma } from '@/lib/db';
import { createCAPA } from '@/app/actions5';
import { CAPA_TYPES, CAPA_PRIORITIES, CAPA_SOURCES } from '@/lib/constants';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Link from 'next/link';
export default async function NewCAPAPage() {
  const defects = await prisma.defectRecord.findMany({
    orderBy: { createdAt: 'desc' },
    include: { iqc: true, oqc: true }
  });
  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold">新建CAPA</h1>
      <Card><CardHeader><CardTitle>CAPA信息</CardTitle></CardHeader><CardContent>
        <form action={createCAPA} className="space-y-4">
          <div><Label>标题</Label><Input name="title" required placeholder="如 电芯外观不良纠正措施" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>类型</Label>
              <select name="type" className="w-full border rounded-md p-2">
                {CAPA_TYPES.map(function(t) { return <option key={t.value} value={t.value}>{t.label}</option>; })}
              </select>
            </div>
            <div><Label>优先级</Label>
              <select name="priority" className="w-full border rounded-md p-2" defaultValue="medium">
                {CAPA_PRIORITIES.map(function(p) { return <option key={p.value} value={p.value}>{p.label}</option>; })}
              </select>
            </div>
            <div><Label>来源</Label>
              <select name="source" className="w-full border rounded-md p-2">
                {CAPA_SOURCES.map(function(s) { return <option key={s} value={s}>{s}</option>; })}
              </select>
            </div>
            <div><Label>关联不合格品</Label>
              <select name="defectId" className="w-full border rounded-md p-2">
                <option value="">不关联</option>
                {defects.filter(function(d) { return d.dispositionStatus !== 'approved'; }).map(function(d) {
                  const orderNo = d.iqc?.orderNo || d.oqc?.orderNo || '-';
                  return (<option key={d.id} value={d.id}>{orderNo} - {d.defectType} x{d.quantity}</option>);
                })}
              </select>
            </div>
            <div><Label>负责人</Label><Input name="responsiblePerson" required placeholder="如 质量工程师" /></div>
            <div><Label>截止日期</Label><Input name="dueDate" type="date" /></div>
          </div>
          <div><Label>问题描述</Label><textarea name="description" className="w-full border rounded-md p-2 h-24" placeholder="详细描述发现的问题..." /></div>
          <div className="flex gap-2"><Button type="submit">创建</Button><Link href="/capa"><Button variant="outline">取消</Button></Link></div>
        </form>
      </CardContent></Card>
    </div>
  );
}