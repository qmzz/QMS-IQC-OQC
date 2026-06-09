import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { prisma } from '@/lib/db';
import { Eye, PlusCircle } from 'lucide-react';
import Link from 'next/link';
import { Pagination } from '@/components/pagination';

const dispColor: Record<string, string> = { pending: 'bg-yellow-100 text-yellow-800', return: 'bg-red-100 text-red-800', concession: 'bg-blue-100 text-blue-800', special_admit: 'bg-purple-100 text-purple-800', scrap: 'bg-gray-100 text-gray-800' };
const dispLabel: Record<string, string> = { pending: '待处置', return: '退货', concession: '让步接收', special_admit: '特采', scrap: '报废' };
const approvalColor: Record<string, string> = { pending: 'bg-yellow-100 text-yellow-800', approved: 'bg-green-100 text-green-800' };
const approvalLabel: Record<string, string> = { pending: '待审批', approved: '已审批' };

const PAGE_SIZE = 20;

export default async function DefectsPage({ searchParams }: { searchParams: Promise<{ status?: string; source?: string; q?: string; page?: string }> }) {
  const { status, source, q, page: pageStr } = await searchParams;
  const currentPage = Math.max(1, Number(pageStr) || 1);
  const where: any = {};
  if (status && status !== 'all') where.dispositionStatus = status;
  if (source && source !== 'all') {
    if (source === 'iqc') where.iqcId = { not: null };
    else if (source === 'oqc') where.oqcId = { not: null };
  }
  if (q) {
    where.OR = [
      { defectType: { contains: q } },
      { description: { contains: q } },
      { iqc: { orderNo: { contains: q } } },
      { oqc: { orderNo: { contains: q } } },
      { iqc: { material: { name: { contains: q } } } },
      { oqc: { material: { name: { contains: q } } } },
    ];
  }

  const [items, totalCount, statusCounts, sourceCounts] = await Promise.all([
    prisma.defectRecord.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        iqc: { include: { material: true, supplier: true } },
        oqc: { include: { material: true } },
        capas: true,
      },
      skip: (currentPage - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.defectRecord.count({ where }),
    prisma.defectRecord.groupBy({ by: ['dispositionStatus'], _count: true }),
    prisma.defectRecord.groupBy({ by: ['iqcId'], _count: true, where: { dispositionStatus: where.dispositionStatus || undefined } }),
  ]);
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  const pendingCount = statusCounts.find(function(c) { return c.dispositionStatus === 'pending'; })?._count || 0;
  const approvedCount = statusCounts.find(function(c) { return c.dispositionStatus === 'approved'; })?._count || 0;
  const iqcCount = sourceCounts.filter(function(c) { return c.iqcId !== null; }).reduce(function(sum, c) { return sum + c._count; }, 0);
  const oqcCount = totalCount - iqcCount;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">不合格品处置</h1>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          {['all', 'pending', 'approved'].map(function(s) {
            const label = s === 'all' ? '全部 (' + totalCount + ')' : (s === 'pending' ? '待审批 (' + pendingCount + ')' : '已审批 (' + approvedCount + ')');
            const active = (status || 'all') === s;
            const href = s === 'all' ? '/defects' : '/defects?status=' + s;
            return (
              <Link key={s} href={href}>
                <Badge className={active ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'}>{label}</Badge>
              </Link>
            );
          })}
        </div>
        <div className="flex items-center gap-2">
          {['all', 'iqc', 'oqc'].map(function(s) {
            const label = s === 'all' ? '全部' : (s === 'iqc' ? 'IQC (' + iqcCount + ')' : 'OQC (' + oqcCount + ')');
            const active = (source || 'all') === s;
            const href = s === 'all' ? '/defects' : '/defects?source=' + s;
            return (
              <Link key={s} href={href}>
                <Badge className={active ? 'bg-teal-600 text-white' : 'bg-gray-100 text-gray-600'}>{label}</Badge>
              </Link>
            );
          })}
        </div>
        <form className="ml-auto flex gap-2" action="/defects">
          {status && status !== 'all' && <input type="hidden" name="status" value={status} />}
          {source && source !== 'all' && <input type="hidden" name="source" value={source} />}
          <input name="q" defaultValue={q} placeholder="搜索缺陷类型/单号/物料" className="w-64 rounded-md border px-3 py-1.5 text-sm" />
          <Button type="submit" size="sm" variant="outline">搜索</Button>
        </form>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>来源</TableHead>
                <TableHead>单号</TableHead>
                <TableHead>物料</TableHead>
                <TableHead>供应商/客户</TableHead>
                <TableHead>缺陷类型</TableHead>
                <TableHead>数量</TableHead>
                <TableHead>处置方式</TableHead>
                <TableHead>审批</TableHead>
                <TableHead>CAPA</TableHead>
                <TableHead>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.length === 0 ? (
                <TableRow><TableCell colSpan={10} className="py-8 text-center text-gray-400">暂无不合格品记录</TableCell></TableRow>
              ) : items.map(function(defect) {
                const isIQC = Boolean(defect.iqcId);
                const orderNo = isIQC ? defect.iqc?.orderNo : defect.oqc?.orderNo;
                const materialName = isIQC ? defect.iqc?.material?.name : defect.oqc?.material?.name;
                const partnerName = isIQC ? defect.iqc?.supplier?.name : '-';
                const detailHref = isIQC ? '/iqc/' + defect.iqcId : '/oqc/' + defect.oqcId;
                const capa = defect.capas[0];
                return (
                  <TableRow key={defect.id}>
                    <TableCell><Badge className={isIQC ? 'bg-blue-100 text-blue-800' : 'bg-teal-100 text-teal-800'}>{isIQC ? 'IQC' : 'OQC'}</Badge></TableCell>
                    <TableCell className="font-mono">{orderNo || '-'}</TableCell>
                    <TableCell>{materialName || '-'}</TableCell>
                    <TableCell>{partnerName}</TableCell>
                    <TableCell>{defect.defectType}</TableCell>
                    <TableCell>{defect.quantity}</TableCell>
                    <TableCell><Badge className={dispColor[defect.disposition]}>{dispLabel[defect.disposition]}</Badge></TableCell>
                    <TableCell><Badge className={approvalColor[defect.dispositionStatus]}>{approvalLabel[defect.dispositionStatus]}</Badge></TableCell>
                    <TableCell>{capa ? <Link href={'/capa/' + capa.id}><Badge className="cursor-pointer bg-blue-100 text-blue-800">{capa.capaNo}</Badge></Link> : <Link href={'/capa/new?defectId=' + defect.id}><Button variant="outline" size="sm"><PlusCircle className="mr-1 h-3 w-3" />创建</Button></Link>}</TableCell>
                    <TableCell><Link href={detailHref}><Button variant="ghost" size="sm"><Eye className="h-4 w-4" /></Button></Link></TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Pagination currentPage={currentPage} totalPages={totalPages} basePath="/defects" searchParams={{ ...(status ? { status } : {}), ...(source ? { source } : {}) }} />
    </div>
  );
}