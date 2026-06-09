import { updateCAPA, updateCAPAStatus } from '@/app/actions5';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { prisma } from '@/lib/db';
import Link from 'next/link';
import { notFound } from 'next/navigation';

const stColor: Record<string, string> = { open: 'bg-red-100 text-red-800', investigating: 'bg-yellow-100 text-yellow-800', implementing: 'bg-blue-100 text-blue-800', verified: 'bg-green-100 text-green-800', closed: 'bg-gray-100 text-gray-800' };
const stLabel: Record<string, string> = { open: '待处理', investigating: '调查中', implementing: '实施中', verified: '已验证', closed: '已关闭' };
const typeLabel: Record<string, string> = { corrective: '纠正措施', preventive: '预防措施' };
const priorityLabel: Record<string, string> = { high: '高', medium: '中', low: '低' };
const nextStatus: Record<string, string> = { open: 'investigating', investigating: 'implementing', implementing: 'verified', verified: 'closed' };
const nextLabel: Record<string, string> = { open: '开始调查', investigating: '开始实施', implementing: '验证效果', verified: '关闭 CAPA' };
const nextHint: Record<string, string> = {
  open: '确认问题已经进入原因调查。',
  investigating: '根因已明确，进入措施实施。',
  implementing: '填写验证人和效果评估后完成验证。',
  verified: '确认验证有效后关闭 CAPA。',
};

export default async function CAPADetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const capa = await prisma.cAPA.findUnique({
    where: { id },
    include: {
      defect: {
        include: {
          iqc: { include: { material: true, supplier: true } },
          oqc: { include: { material: true } },
        }
      }
    }
  });
  if (!capa) return notFound();

  const defect = capa.defect;
  const isIQC = Boolean(defect?.iqcId);
  const orderNo = isIQC ? defect?.iqc?.orderNo : defect?.oqc?.orderNo;
  const materialName = isIQC ? defect?.iqc?.material?.name : defect?.oqc?.material?.name;
  const partnerName = isIQC ? defect?.iqc?.supplier?.name : '-';
  const next = nextStatus[capa.status];

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">CAPA - {capa.capaNo}</h1>
        <div className="flex gap-2">
          <Link href="/capa"><Button variant="outline">返回列表</Button></Link>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-gray-500">类型</CardTitle></CardHeader><CardContent><div className="font-medium">{typeLabel[capa.type] || capa.type}</div></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-gray-500">优先级</CardTitle></CardHeader><CardContent><div className="font-medium">{priorityLabel[capa.priority] || capa.priority}</div></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-gray-500">状态</CardTitle></CardHeader><CardContent><Badge className={stColor[capa.status]}>{stLabel[capa.status] || capa.status}</Badge></CardContent></Card>
      </div>

      {next && (
        <Card>
          <CardHeader><CardTitle>状态流转</CardTitle></CardHeader>
          <CardContent>
            <form action={updateCAPAStatus.bind(null, id)} className="flex flex-wrap items-end gap-2">
              <input type="hidden" name="status" value={next} />
              {capa.status === 'implementing' && (
                <>
                  <div><Label className="text-xs">验证人</Label><Input name="verifiedBy" className="h-9 w-28" defaultValue="质量经理" /></div>
                  <div><Label className="text-xs">效果评估</Label><Input name="effectiveness" className="h-9 w-72" placeholder="如 措施有效，连续三批未复发" required /></div>
                </>
              )}
              <Button type="submit">{nextLabel[capa.status]}</Button>
              <span className="text-xs text-gray-500">{nextHint[capa.status]}</span>
            </form>
          </CardContent>
        </Card>
      )}

      {defect && (
        <Card><CardHeader><CardTitle>关联不合格品</CardTitle></CardHeader><CardContent>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <span>来源: {isIQC ? 'IQC来料检验' : 'OQC出货检验'}</span>
            <span>检验单: {orderNo || '-'}</span>
            <span>物料: {materialName || '-'}</span>
            {isIQC && <span>供应商: {partnerName}</span>}
            <span>缺陷: {defect.defectType} x{defect.quantity}</span>
          </div>
        </CardContent></Card>
      )}

      <Card><CardHeader><CardTitle>详细信息</CardTitle></CardHeader><CardContent>
        <form action={updateCAPA.bind(null, id)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><Label>标题</Label><Input name="title" defaultValue={capa.title} required /></div>
            <div><Label>负责人</Label><Input name="responsiblePerson" defaultValue={capa.responsiblePerson} /></div>
            <div><Label>来源</Label><Input name="source" defaultValue={capa.source} /></div>
            <div><Label>截止日期</Label><Input name="dueDate" type="date" defaultValue={capa.dueDate ? capa.dueDate.toISOString().split('T')[0] : ''} /></div>
          </div>
          <div><Label>问题描述</Label><textarea name="description" className="h-20 w-full rounded-md border p-2" defaultValue={capa.description} /></div>
          <div><Label>根本原因分析</Label><textarea name="rootCause" className="h-20 w-full rounded-md border p-2" defaultValue={capa.rootCause} /></div>
          <div><Label>纠正措施</Label><textarea name="correctiveAction" className="h-20 w-full rounded-md border p-2" defaultValue={capa.correctiveAction} /></div>
          <div><Label>预防措施</Label><textarea name="preventiveAction" className="h-20 w-full rounded-md border p-2" defaultValue={capa.preventiveAction} /></div>
          <div className="flex gap-2"><Button type="submit">保存</Button></div>
        </form>
      </CardContent></Card>

      {(capa.effectiveness || capa.verifiedAt || capa.closedAt) && (
        <Card><CardHeader><CardTitle>效果验证</CardTitle></CardHeader><CardContent>
          <div className="space-y-1 text-sm">
            <p>验证人: {capa.verifiedBy || '-'}</p>
            <p>验证时间: {capa.verifiedAt?.toISOString().split('T')[0] || '-'}</p>
            <p>关闭时间: {capa.closedAt?.toISOString().split('T')[0] || '-'}</p>
            <p>效果评估: {capa.effectiveness || '-'}</p>
          </div>
        </CardContent></Card>
      )}
    </div>
  );
}