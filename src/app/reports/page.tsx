import { InspectorChart } from '@/components/charts/inspector-chart';
import { ParetoChart } from '@/components/charts/pareto-chart';
import { SupplierChart } from '@/components/charts/supplier-chart';
import { TrendChart } from '@/components/charts/trend-chart';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { prisma } from '@/lib/db';

function rate(passed: number, total: number) {
  return total > 0 ? Math.round((passed / total) * 1000) / 10 : 0;
}

export default async function ReportsPage() {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const [iqcOrders, oqcOrders, defects, recentIQC, recentOQC, inspectorIQC, inspectorOQC] =
    await Promise.all([
      prisma.iQCOrder.findMany({
        include: { supplier: true },
        where: { status: { in: ['passed', 'failed'] } },
      }),
      prisma.oQCOrder.findMany({
        where: { status: { in: ['passed', 'failed', 'released', 'blocked'] } },
      }),
      prisma.defectRecord.findMany(),
      prisma.iQCOrder.findMany({
        where: { createdAt: { gte: thirtyDaysAgo } },
        orderBy: { createdAt: 'asc' },
      }),
      prisma.oQCOrder.findMany({
        where: { createdAt: { gte: thirtyDaysAgo } },
        orderBy: { createdAt: 'asc' },
      }),
      prisma.iQCOrder.findMany({ where: { inspector: { not: '' } } }),
      prisma.oQCOrder.findMany({ where: { inspector: { not: '' } } }),
    ]);

  const supplierMap = new Map<string, { name: string; passed: number; total: number }>();
  for (const order of iqcOrders) {
    const current = supplierMap.get(order.supplierId) || {
      name: order.supplier.name,
      passed: 0,
      total: 0,
    };
    current.total++;
    if (order.status === 'passed') current.passed++;
    supplierMap.set(order.supplierId, current);
  }

  const supplierData = Array.from(supplierMap.values())
    .map((supplier) => ({
      name: supplier.name,
      passed: supplier.passed,
      failed: supplier.total - supplier.passed,
      total: supplier.total,
      rate: rate(supplier.passed, supplier.total),
    }))
    .sort((a, b) => b.rate - a.rate || b.total - a.total);

  const defectMap = new Map<string, number>();
  for (const defect of defects) {
    const name = defect.defectType || '未分类';
    defectMap.set(name, (defectMap.get(name) || 0) + defect.quantity);
  }

  const sortedDefects = Array.from(defectMap.entries()).sort((a, b) => b[1] - a[1]);
  const actualDefectQty = sortedDefects.reduce((total, item) => total + item[1], 0);
  const totalDefectQty = actualDefectQty || 1;
  const paretoData = sortedDefects.map((item, index) => {
    const cumulative = sortedDefects
      .slice(0, index + 1)
      .reduce((total, current) => total + current[1], 0);
    return {
      name: item[0],
      count: item[1],
      cumulative: Math.round((cumulative / totalDefectQty) * 1000) / 10,
    };
  });

  const inspectorMap = new Map<string, { iqc: number; oqc: number }>();
  for (const order of inspectorIQC) {
    const name = order.inspector.split(' ')[0] || order.inspector;
    const current = inspectorMap.get(name) || { iqc: 0, oqc: 0 };
    current.iqc++;
    inspectorMap.set(name, current);
  }
  for (const order of inspectorOQC) {
    const name = order.inspector.split(' ')[0] || order.inspector;
    const current = inspectorMap.get(name) || { iqc: 0, oqc: 0 };
    current.oqc++;
    inspectorMap.set(name, current);
  }

  const inspectorData = Array.from(inspectorMap.entries())
    .map((item) => ({
      name: item[0],
      iqc: item[1].iqc,
      oqc: item[1].oqc,
      total: item[1].iqc + item[1].oqc,
    }))
    .sort((a, b) => b.total - a.total);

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

  const trendData = Array.from(dateMap.entries())
    .map((item) => ({
      date: item[0].substring(5),
      iqcRate: rate(item[1].iqcP, item[1].iqcT),
      oqcRate: rate(item[1].oqcP, item[1].oqcT),
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const iqcPassed = iqcOrders.filter((order) => order.status === 'passed').length;
  const oqcPassed = oqcOrders.filter(
    (order) => order.status === 'passed' || order.status === 'released'
  ).length;
  const oqcTotal = oqcOrders.length;
  const topDefect = paretoData[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">报表统计</h1>
        <p className="mt-1 text-sm text-gray-500">
          按供应商、缺陷、检验员和时间趋势查看质量表现。
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-500">IQC 合格率</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{rate(iqcPassed, iqcOrders.length)}%</div>
            <p className="text-xs text-gray-400">
              {iqcPassed}/{iqcOrders.length} 单合格
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-500">OQC 合格率</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{rate(oqcPassed, oqcTotal)}%</div>
            <p className="text-xs text-gray-400">
              {oqcPassed}/{oqcTotal} 单合格或放行
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-500">不良数量</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{actualDefectQty}</div>
            <p className="text-xs text-gray-400">累计缺陷数量</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-500">首要不良项</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">{topDefect?.name || '-'}</div>
            {topDefect && <Badge className="mt-1 bg-red-100 text-red-800">{topDefect.count} 件</Badge>}
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="supplier">
        <TabsList>
          <TabsTrigger value="supplier">供应商合格率</TabsTrigger>
          <TabsTrigger value="pareto">不良项柏拉图</TabsTrigger>
          <TabsTrigger value="inspector">检验员工作量</TabsTrigger>
          <TabsTrigger value="trend">合格率趋势</TabsTrigger>
        </TabsList>
        <TabsContent value="supplier">
          <Card>
            <CardHeader>
              <CardTitle>供应商来料合格率排名</CardTitle>
            </CardHeader>
            <CardContent>
              {supplierData.length > 0 ? (
                <SupplierChart data={supplierData} />
              ) : (
                <p className="py-8 text-center text-gray-400">暂无数据</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="pareto">
          <Card>
            <CardHeader>
              <CardTitle>不良项柏拉图分析</CardTitle>
            </CardHeader>
            <CardContent>
              {paretoData.length > 0 ? (
                <ParetoChart data={paretoData} />
              ) : (
                <p className="py-8 text-center text-gray-400">暂无数据</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="inspector">
          <Card>
            <CardHeader>
              <CardTitle>检验员工作量统计</CardTitle>
            </CardHeader>
            <CardContent>
              {inspectorData.length > 0 ? (
                <InspectorChart data={inspectorData} />
              ) : (
                <p className="py-8 text-center text-gray-400">暂无数据</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="trend">
          <Card>
            <CardHeader>
              <CardTitle>合格率趋势分析（近 30 天）</CardTitle>
            </CardHeader>
            <CardContent>
              {trendData.length > 0 ? (
                <TrendChart data={trendData} />
              ) : (
                <p className="py-8 text-center text-gray-400">暂无数据</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
