import { createCAPA } from '@/app/actions5';
import { FormErrorHandler } from '@/components/form-error-handler';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CAPA_PRIORITIES, CAPA_SOURCES, CAPA_TYPES } from '@/lib/constants';
import { prisma } from '@/lib/db';
import Link from 'next/link';

export default async function NewCAPAPage({ searchParams }: { searchParams: Promise<{ defectId?: string | string[] }> }) {
  const params = await searchParams;
  const defectId = Array.isArray(params.defectId) ? params.defectId[0] : params.defectId;
  const defects = await prisma.defectRecord.findMany({
    orderBy: { createdAt: 'desc' },
    include: { iqc: true, oqc: true, capas: true }
  });
  const selectedDefect = defectId ? defects.find(function(defect) { return defect.id === defectId; }) : null;
  const defaultTitle = selectedDefect ? selectedDefect.defectType + '纠正预防措施' : '';
  const defaultSource = selectedDefect?.iqcId ? 'IQC来料检验' : selectedDefect?.oqcId ? 'OQC出货检验' : CAPA_SOURCES[0];
  const defaultDescription = selectedDefect ? selectedDefect.description || selectedDefect.defectType : '';

  return (
    <div className="max-w-2xl space-y-4">
      <FormErrorHandler />
      <h1 className="text-2xl font-bold">新建 CAPA</h1>
      <Card>
        <CardHeader><CardTitle>CAPA 信息</CardTitle></CardHeader>
        <CardContent>
          <form action={createCAPA} className="space-y-4">
            <div><Label>标题</Label><Input name="title" required defaultValue={defaultTitle} placeholder="如 电芯外观不良纠正措施" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>类型</Label>
                <select name="type" className="w-full rounded-md border p-2">
                  {CAPA_TYPES.map(function(type) { return <option key={type.value} value={type.value}>{type.label}</option>; })}
                </select>
              </div>
              <div><Label>优先级</Label>
                <select name="priority" className="w-full rounded-md border p-2" defaultValue="medium">
                  {CAPA_PRIORITIES.map(function(priority) { return <option key={priority.value} value={priority.value}>{priority.label}</option>; })}
                </select>
              </div>
              <div><Label>来源</Label>
                <select name="source" className="w-full rounded-md border p-2" defaultValue={defaultSource}>
                  {CAPA_SOURCES.map(function(source) { return <option key={source} value={source}>{source}</option>; })}
                </select>
              </div>
              <div><Label>关联不合格品</Label>
                <select name="defectId" className="w-full rounded-md border p-2" defaultValue={defectId || ''}>
                  <option value="">不关联</option>
                  {defects.map(function(defect) {
                    const orderNo = defect.iqc?.orderNo || defect.oqc?.orderNo || '-';
                    const suffix = defect.capas.length > 0 ? '（已有 CAPA）' : '';
                    return <option key={defect.id} value={defect.id}>{orderNo} - {defect.defectType} x{defect.quantity}{suffix}</option>;
                  })}
                </select>
              </div>
              <div><Label>负责人</Label><Input name="responsiblePerson" required placeholder="如 质量工程师" /></div>
              <div><Label>截止日期</Label><Input name="dueDate" type="date" /></div>
            </div>
            <div><Label>问题描述</Label><textarea name="description" className="h-24 w-full rounded-md border p-2" defaultValue={defaultDescription} placeholder="详细描述发现的问题..." /></div>
            <div className="flex gap-2"><Button type="submit">创建</Button><Link href="/capa"><Button variant="outline">取消</Button></Link></div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}