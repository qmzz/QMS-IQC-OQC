import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DashboardTrendChart } from '@/components/charts/dashboard-trend-chart';
import { prisma } from '@/lib/db';
import { AlertTriangle, BarChart3, Clock, FileCheck, History, Shield, TruckIcon } from 'lucide-react';
import Link from 'next/link';

const actionColor: Record<string, string> = {
  create: 'bg-green-100 text-green-800',
  start: 'bg-blue-100 text-blue-800',
  pass: 'bg-green-100 text-green-800',
  fail: 'bg-red-100 text-red-800',
  approve: 'bg-purple-100 text-purple-800',
  release: 'bg-emerald-100 text-emerald-800',
  block: 'bg-orange-100 text-orange-800',
};
const actionLabel: Record<string, string> = {
  create: '创建', start: '开始', pass: '合格', fail: '不合格', approve: '审批', release: '放行', block: '拦截',
};

export default async function Dashboard() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const [
    todayIQC, todayIQCPass,
    todayOQC, todayOQCPass,
    pendingDefects, pendingCAPA,
    pendingReceipts, pendingFinishedBatches,
    pendingIQC, inspectingIQC,
    pendingOQC, inspectingOQC,
    recentIQC, recentOQC,
    overdueCAPA,
    recentLogs,
  ] = await Promise.all([
    prisma.iQCOrder.count({ where: { createdAt: { gte: today } } }),
    prisma.iQCOrder.count({ where: { createdAt: { gte: today }, status: 'passed' } }),
    prisma.oQCOrder.count({ where: { createdAt: { gte: today } } }),
    prisma.oQCOrder.count({ where: { createdAt: { gte: today }, status: 'passed' } }),
    prisma.defectRecord.count({ where: { dispositionStatus: 'pending' } }),
    prisma.cAPA.count({ where: { status: { in: ['open', 'investigating'] } } }),
    prisma.incomingReceipt.count({ where: { status: 'pending' } }),
    prisma.finishedGoodsBatch.count({ where: { status: 'pending' } }),
    prisma.iQCOrder.count({ where: { status: 'pending' } }),
    prisma.iQCOrder.count({ where: { status: 'inspecting' } }),
    prisma.oQCOrder.count({ where: { status: 'pending' } }),
    prisma.oQCOrder.count({ where: { status: 'inspecting' } }),
    prisma.iQCOrder.findMany({
      where: { createdAt: { gte: thirtyDaysAgo }, status: { in: ['passed', 'failed'] } },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.oQCOrder.findMany({
      where: { createdAt: { gte: thirtyDaysAgo }, status: { in: ['passed', 'failed', 'released', 'blocked'] } },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.cAPA.count({ where: { dueDate: { lt: new Date() }, status: { in: ['open', 'investigating', 'implementing'] } } }),
    prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' }, take: 8 }),
  ]);

  const iqcRate = todayIQC > 0 ? Math.round(todayIQCPass / todayIQC * 100) : 0;
  const oqcRate = todayOQC > 0 ? Math.round(todayOQCPass / todayOQC * 100) : 0;

  const dateMap = new Map<string, { iqcT: number; iqcP: number; oqcT: number; oqcP: number }>();
  for (const order of recentIQC) {
    const date = order.createdAt.toISOString().split('T')[0];
    const current = dateMap.get(date) || { iqcT: 0, iqcP: 0, oqcT: 0, oqcP: 0 };
    current.iqcT++;
    if (order.status === 'passed') current.iqcP++;
    dateMap.set(date, current);
  }
  for (const order of recentOQC) {
    const date = order.createdAt.toISOString().split('T')[0];
    const current = dateMap.get(date) || { iqcT: 0, iqcP: 0, oqcT: 0, oqcP: 0 };
    current.oqcT++;
    if (order.status === 'passed' || order.status === 'released') current.oqcP++;
    dateMap.set(date, current);
  }
  const trendData = Array.from(dateMap.entries()).map(function(entry) {
    return {
      date: entry[0].substring(5),
      iqcRate: entry[1].iqcT > 0 ? Math.round(entry[1].iqcP / entry[1].iqcT * 1000) / 10 : 0,
      oqcRate: entry[1].oqcT > 0 ? Math.round(entry[1].oqcP / entry[1].oqcT * 1000) / 10 : 0,
    };
  }).sort(function(a, b) { return a.date.localeCompare(b.date); });

  const statCards = [
    { title: '今日来料检验', value: todayIQC + ' 单', sub: '合格率 ' + iqcRate + '%', icon: FileCheck, href: '/iqc', color: 'text-blue-600', bg: 'bg-blue-50' },
    { title: '今日出货检验', value: todayOQC + ' 单', sub: '合格率 ' + oqcRate + '%', icon: TruckIcon, href: '/oqc', color: 'text-teal-600', bg: 'bg-teal-50' },
    { title: '待处理不合格品', value: String(pendingDefects), sub: '需要处置', icon: Shield, href: '/defects', color: 'text-red-600', bg: 'bg-red-50' },
    { title: 'CAPA 待处理', value: String(pendingCAPA), sub: overdueCAPA > 0 ? overdueCAPA + ' 项已逾期' : '无逾期', icon: AlertTriangle, href: '/capa', color: 'text-orange-600', bg: 'bg-orange-50' },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">QMS 质量管理系统</h1>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map(function(card) {
          const Icon = card.icon;
          return (
            <Link key={card.title} href={card.href}>
              <Card className="transition-shadow hover:shadow-md">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-gray-500">{card.title}</CardTitle>
                  <div className={card.bg + ' rounded-full p-2'}><Icon className={'h-5 w-5 ' + card.color} /></div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{card.value}</div>
                  <p className="mt-1 text-xs text-gray-400">{card.sub}</p>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <BarChart3 className="h-4 w-4" />近 30 天合格率趋势
            </CardTitle>
          </CardHeader>
          <CardContent>
            {trendData.length > 0 ? (
              <DashboardTrendChart data={trendData} />
            ) : (
              <p className="py-8 text-center text-gray-400">暂无数据</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Clock className="h-4 w-4" />待办事项
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {pendingReceipts > 0 && (
              <Link href="/receipts" className="flex items-center justify-between rounded-lg bg-amber-50 p-3 transition-colors hover:bg-amber-100">
                <div>
                  <div className="text-sm font-medium">来料待检</div>
                  <div className="text-xs text-gray-500">仓库收料等待创建 IQC</div>
                </div>
                <Badge className="bg-amber-600 text-white">{pendingReceipts}</Badge>
              </Link>
            )}
            {pendingFinishedBatches > 0 && (
              <Link href="/finished-batches" className="flex items-center justify-between rounded-lg bg-cyan-50 p-3 transition-colors hover:bg-cyan-100">
                <div>
                  <div className="text-sm font-medium">完工待出货检验</div>
                  <div className="text-xs text-gray-500">成品批次等待创建 OQC</div>
                </div>
                <Badge className="bg-cyan-600 text-white">{pendingFinishedBatches}</Badge>
              </Link>
            )}
            {pendingIQC > 0 && (
              <Link href="/iqc?status=pending" className="flex items-center justify-between rounded-lg bg-blue-50 p-3 transition-colors hover:bg-blue-100">
                <div>
                  <div className="text-sm font-medium">IQC 待检验</div>
                  <div className="text-xs text-gray-500">来料等待检验</div>
                </div>
                <Badge className="bg-blue-600 text-white">{pendingIQC}</Badge>
              </Link>
            )}
            {inspectingIQC > 0 && (
              <Link href="/iqc?status=inspecting" className="flex items-center justify-between rounded-lg bg-indigo-50 p-3 transition-colors hover:bg-indigo-100">
                <div>
                  <div className="text-sm font-medium">IQC 检验中</div>
                  <div className="text-xs text-gray-500">检验进行中</div>
                </div>
                <Badge className="bg-indigo-600 text-white">{inspectingIQC}</Badge>
              </Link>
            )}
            {pendingOQC > 0 && (
              <Link href="/oqc?status=pending" className="flex items-center justify-between rounded-lg bg-teal-50 p-3 transition-colors hover:bg-teal-100">
                <div>
                  <div className="text-sm font-medium">OQC 待检验</div>
                  <div className="text-xs text-gray-500">出货等待检验</div>
                </div>
                <Badge className="bg-teal-600 text-white">{pendingOQC}</Badge>
              </Link>
            )}
            {inspectingOQC > 0 && (
              <Link href="/oqc?status=inspecting" className="flex items-center justify-between rounded-lg bg-sky-50 p-3 transition-colors hover:bg-sky-100">
                <div>
                  <div className="text-sm font-medium">OQC 检验中</div>
                  <div className="text-xs text-gray-500">出货检验进行中</div>
                </div>
                <Badge className="bg-sky-600 text-white">{inspectingOQC}</Badge>
              </Link>
            )}
            {pendingDefects > 0 && (
              <Link href="/defects" className="flex items-center justify-between rounded-lg bg-red-50 p-3 transition-colors hover:bg-red-100">
                <div>
                  <div className="text-sm font-medium">不合格品待处置</div>
                  <div className="text-xs text-gray-500">需要 MRB 评审</div>
                </div>
                <Badge className="bg-red-600 text-white">{pendingDefects}</Badge>
              </Link>
            )}
            {overdueCAPA > 0 && (
              <Link href="/capa" className="flex items-center justify-between rounded-lg bg-orange-50 p-3 transition-colors hover:bg-orange-100">
                <div>
                  <div className="text-sm font-medium text-orange-700">CAPA 已逾期</div>
                  <div className="text-xs text-orange-500">需要立即跟进</div>
                </div>
                <Badge className="bg-orange-600 text-white">{overdueCAPA}</Badge>
              </Link>
            )}
            {pendingReceipts === 0 && pendingFinishedBatches === 0 && pendingIQC === 0 && inspectingIQC === 0 && pendingOQC === 0 && inspectingOQC === 0 && pendingDefects === 0 && overdueCAPA === 0 && (
              <div className="py-8 text-center text-sm text-gray-400">当前没有待办事项</div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-base">快速操作</CardTitle></CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Link href="/iqc/new" className="rounded-md bg-blue-600 px-4 py-2 text-sm text-white transition-colors hover:bg-blue-700">新建 IQC 检验单</Link>
            <Link href="/oqc/new" className="rounded-md bg-teal-600 px-4 py-2 text-sm text-white transition-colors hover:bg-teal-700">新建 OQC 检验单</Link>
            <Link href="/receipts" className="rounded-md bg-gray-100 px-4 py-2 text-sm text-gray-700 transition-colors hover:bg-gray-200">来料收料</Link>
            <Link href="/finished-batches" className="rounded-md bg-gray-100 px-4 py-2 text-sm text-gray-700 transition-colors hover:bg-gray-200">完工待出货</Link>
            <Link href="/materials/new" className="rounded-md bg-gray-100 px-4 py-2 text-sm text-gray-700 transition-colors hover:bg-gray-200">新增物料</Link>
            <Link href="/suppliers/new" className="rounded-md bg-gray-100 px-4 py-2 text-sm text-gray-700 transition-colors hover:bg-gray-200">新增供应商</Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <History className="h-4 w-4" />近期操作
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentLogs.length === 0 ? (
              <p className="py-8 text-center text-sm text-gray-400">暂无操作记录</p>
            ) : (
              <div className="space-y-3">
                {recentLogs.map(function(log) {
                  return (
                    <div key={log.id} className="flex items-start gap-3">
                      <Badge className={actionColor[log.action] || 'bg-gray-100'}>{actionLabel[log.action] || log.action}</Badge>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium truncate">{log.entityName || log.entityType}</div>
                        <div className="text-xs text-gray-400">{log.entityType} &middot; {log.createdAt.toISOString().replace('T', ' ').substring(0, 16)}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            {recentLogs.length > 0 && (
              <Link href="/audit" className="mt-3 block text-center text-xs text-blue-600 hover:underline">查看全部日志</Link>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
