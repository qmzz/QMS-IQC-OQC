import { prisma } from '@/lib/db';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FileCheck, TruckIcon, Shield, AlertTriangle, BarChart3, Clock } from 'lucide-react';
import Link from 'next/link';
import { DashboardTrendChart } from '@/components/charts/dashboard-trend-chart';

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
  ]);

  const iqcRate = todayIQC > 0 ? Math.round(todayIQCPass / todayIQC * 100) : 0;
  const oqcRate = todayOQC > 0 ? Math.round(todayOQCPass / todayOQC * 100) : 0;

  // Build 30-day trend data
  const dateMap = new Map<string, { iqcT: number; iqcP: number; oqcT: number; oqcP: number }>();
  for (const o of recentIQC) {
    const d = o.createdAt.toISOString().split('T')[0];
    const cur = dateMap.get(d) || { iqcT: 0, iqcP: 0, oqcT: 0, oqcP: 0 };
    cur.iqcT++;
    if (o.status === 'passed') cur.iqcP++;
    dateMap.set(d, cur);
  }
  for (const o of recentOQC) {
    const d = o.createdAt.toISOString().split('T')[0];
    const cur = dateMap.get(d) || { iqcT: 0, iqcP: 0, oqcT: 0, oqcP: 0 };
    cur.oqcT++;
    if (o.status === 'passed' || o.status === 'released') cur.oqcP++;
    dateMap.set(d, cur);
  }
  const trendData = Array.from(dateMap.entries()).map(function (e) {
    return {
      date: e[0].substring(5),
      iqcRate: e[1].iqcT > 0 ? Math.round(e[1].iqcP / e[1].iqcT * 1000) / 10 : 0,
      oqcRate: e[1].oqcT > 0 ? Math.round(e[1].oqcP / e[1].oqcT * 1000) / 10 : 0,
    };
  }).sort(function (a, b) { return a.date.localeCompare(b.date); });

  const statCards = [
    { title: '今日来料检验', value: todayIQC + ' 件', sub: '合格率 ' + iqcRate + '%', icon: FileCheck, href: '/iqc', color: 'text-blue-600', bg: 'bg-blue-50' },
    { title: '今日出货检验', value: todayOQC + ' 件', sub: '合格率 ' + oqcRate + '%', icon: TruckIcon, href: '/oqc', color: 'text-teal-600', bg: 'bg-teal-50' },
    { title: '待处置不合格品', value: String(pendingDefects), sub: '需要处置', icon: Shield, href: '/defects', color: 'text-red-600', bg: 'bg-red-50' },
    { title: 'CAPA 待处理', value: String(pendingCAPA), sub: overdueCAPA > 0 ? overdueCAPA + ' 项已逾期' : '无逾期', icon: AlertTriangle, href: '/capa', color: 'text-orange-600', bg: 'bg-orange-50' },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">QMS 质量管理系统</h1>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(function (c) {
          const Ic = c.icon;
          return (
            <Link key={c.title} href={c.href}>
              <Card className="hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-gray-500">{c.title}</CardTitle>
                  <div className={c.bg + ' p-2 rounded-full'}><Ic className={'w-5 h-5 ' + c.color} /></div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{c.value}</div>
                  <p className="text-xs text-gray-400 mt-1">{c.sub}</p>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trend Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <BarChart3 className="w-4 h-4" />近 30 天合格率趋势
            </CardTitle>
          </CardHeader>
          <CardContent>
            {trendData.length > 0 ? (
              <DashboardTrendChart data={trendData} />
            ) : (
              <p className="text-gray-400 text-center py-8">暂无数据</p>
            )}
          </CardContent>
        </Card>

        {/* Pending Tasks */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Clock className="w-4 h-4" />待办事项
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {pendingReceipts > 0 && (
              <Link href="/receipts" className="flex items-center justify-between p-3 rounded-lg bg-amber-50 hover:bg-amber-100 transition-colors">
                <div>
                  <div className="text-sm font-medium">来料待检</div>
                  <div className="text-xs text-gray-500">仓库收料等待创建 IQC</div>
                </div>
                <Badge className="bg-amber-600 text-white">{pendingReceipts}</Badge>
              </Link>
            )}
            {pendingFinishedBatches > 0 && (
              <Link href="/finished-batches" className="flex items-center justify-between p-3 rounded-lg bg-cyan-50 hover:bg-cyan-100 transition-colors">
                <div>
                  <div className="text-sm font-medium">完工待出货检验</div>
                  <div className="text-xs text-gray-500">成品批次等待创建 OQC</div>
                </div>
                <Badge className="bg-cyan-600 text-white">{pendingFinishedBatches}</Badge>
              </Link>
            )}
            {pendingIQC > 0 && (
              <Link href="/iqc?status=pending" className="flex items-center justify-between p-3 rounded-lg bg-blue-50 hover:bg-blue-100 transition-colors">
                <div>
                  <div className="text-sm font-medium">IQC 待检验</div>
                  <div className="text-xs text-gray-500">来料等待检验</div>
                </div>
                <Badge className="bg-blue-600 text-white">{pendingIQC}</Badge>
              </Link>
            )}
            {inspectingIQC > 0 && (
              <Link href="/iqc?status=inspecting" className="flex items-center justify-between p-3 rounded-lg bg-indigo-50 hover:bg-indigo-100 transition-colors">
                <div>
                  <div className="text-sm font-medium">IQC 检验中</div>
                  <div className="text-xs text-gray-500">检验进行中</div>
                </div>
                <Badge className="bg-indigo-600 text-white">{inspectingIQC}</Badge>
              </Link>
            )}
            {pendingOQC > 0 && (
              <Link href="/oqc?status=pending" className="flex items-center justify-between p-3 rounded-lg bg-teal-50 hover:bg-teal-100 transition-colors">
                <div>
                  <div className="text-sm font-medium">OQC 待检验</div>
                  <div className="text-xs text-gray-500">出货等待检验</div>
                </div>
                <Badge className="bg-teal-600 text-white">{pendingOQC}</Badge>
              </Link>
            )}
            {pendingDefects > 0 && (
              <Link href="/defects" className="flex items-center justify-between p-3 rounded-lg bg-red-50 hover:bg-red-100 transition-colors">
                <div>
                  <div className="text-sm font-medium">不合格品待处置</div>
                  <div className="text-xs text-gray-500">需要 MRB 评审</div>
                </div>
                <Badge className="bg-red-600 text-white">{pendingDefects}</Badge>
              </Link>
            )}
            {overdueCAPA > 0 && (
              <Link href="/capa" className="flex items-center justify-between p-3 rounded-lg bg-orange-50 hover:bg-orange-100 transition-colors">
                <div>
                  <div className="text-sm font-medium text-orange-700">CAPA 已逾期</div>
                  <div className="text-xs text-orange-500">需要立即跟进</div>
                </div>
                <Badge className="bg-orange-600 text-white">{overdueCAPA}</Badge>
              </Link>
            )}
            {pendingReceipts === 0 && pendingFinishedBatches === 0 && pendingIQC === 0 && inspectingIQC === 0 && pendingOQC === 0 && pendingDefects === 0 && overdueCAPA === 0 && (
              <div className="text-center text-gray-400 py-8 text-sm">当前没有待办事项</div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader><CardTitle className="text-base">快速操作</CardTitle></CardHeader>
        <CardContent className="flex gap-3 flex-wrap">
          <Link href="/iqc/new" className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700 transition-colors">新建 IQC 检验单</Link>
          <Link href="/oqc/new" className="px-4 py-2 bg-teal-600 text-white rounded-md text-sm hover:bg-teal-700 transition-colors">新建 OQC 检验单</Link>
          <Link href="/materials/new" className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md text-sm hover:bg-gray-200 transition-colors">新增物料</Link>
          <Link href="/suppliers/new" className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md text-sm hover:bg-gray-200 transition-colors">新增供应商</Link>
          <Link href="/capa/new" className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md text-sm hover:bg-gray-200 transition-colors">新建 CAPA</Link>
        </CardContent>
      </Card>
    </div>
  );
}
