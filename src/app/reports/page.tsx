import { prisma } from '@/lib/db';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SupplierChart } from '@/components/charts/supplier-chart';
import { ParetoChart } from '@/components/charts/pareto-chart';
import { InspectorChart } from '@/components/charts/inspector-chart';
import { TrendChart } from '@/components/charts/trend-chart';

export default async function ReportsPage() {
  // 1. Supplier pass rate
  const iqcOrders = await prisma.iQCOrder.findMany({ include: { supplier: true }, where: { status: { in: ['passed', 'failed'] } } });
  const supplierMap = new Map<string, { name: string; passed: number; total: number }>();
  for (const o of iqcOrders) {
    const key = o.supplierId;
    const cur = supplierMap.get(key) || { name: o.supplier.name, passed: 0, total: 0 };
    cur.total++;
    if (o.status === 'passed') cur.passed++;
    supplierMap.set(key, cur);
  }
  const supplierData = Array.from(supplierMap.values()).map(function(s) {
    return { name: s.name, passed: s.passed, failed: s.total - s.passed, total: s.total, rate: s.total > 0 ? Math.round(s.passed / s.total * 1000) / 10 : 0 };
  }).sort(function(a, b) { return b.rate - a.rate; });

  // 2. Defect Pareto
  const defects = await prisma.defectRecord.findMany();
  const defectMap = new Map<string, number>();
  for (const d of defects) {
    defectMap.set(d.defectType, (defectMap.get(d.defectType) || 0) + d.quantity);
  }
  const totalDefectQty = Array.from(defectMap.values()).reduce(function(a, b) { return a + b; }, 0) || 1;
  let cumulative = 0;
  const paretoData = Array.from(defectMap.entries()).map(function(e) {
    cumulative += e[1];
    return { name: e[0], count: e[1], cumulative: Math.round(cumulative / totalDefectQty * 1000) / 10 };
  }).sort(function(a, b) { return b.count - a.count; });

  // 3. Inspector workload
  const allIQC = await prisma.iQCOrder.findMany({ where: { inspector: { not: '' } } });
  const allOQC = await prisma.oQCOrder.findMany({ where: { inspector: { not: '' } } });
  const inspectorMap = new Map<string, { iqc: number; oqc: number }>();
  for (const o of allIQC) {
    const name = o.inspector.split(' ')[0] || o.inspector;
    const cur = inspectorMap.get(name) || { iqc: 0, oqc: 0 };
    cur.iqc++;
    inspectorMap.set(name, cur);
  }
  for (const o of allOQC) {
    const name = o.inspector.split(' ')[0] || o.inspector;
    const cur = inspectorMap.get(name) || { iqc: 0, oqc: 0 };
    cur.oqc++;
    inspectorMap.set(name, cur);
  }
  const inspectorData = Array.from(inspectorMap.entries()).map(function(e) {
    return { name: e[0], iqc: e[1].iqc, oqc: e[1].oqc, total: e[1].iqc + e[1].oqc };
  }).sort(function(a, b) { return b.total - a.total; });

  // 4. Pass rate trend (last 30 days)
  const thirtyDaysAgo = new Date(); thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const recentIQC = await prisma.iQCOrder.findMany({ where: { createdAt: { gte: thirtyDaysAgo } }, orderBy: { createdAt: 'asc' } });
  const recentOQC = await prisma.oQCOrder.findMany({ where: { createdAt: { gte: thirtyDaysAgo } }, orderBy: { createdAt: 'asc' } });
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
  const trendData = Array.from(dateMap.entries()).map(function(e) {
    return {
      date: e[0].substring(5),
      iqcRate: e[1].iqcT > 0 ? Math.round(e[1].iqcP / e[1].iqcT * 1000) / 10 : 0,
      oqcRate: e[1].oqcT > 0 ? Math.round(e[1].oqcP / e[1].oqcT * 1000) / 10 : 0,
    };
  }).sort(function(a, b) { return a.date.localeCompare(b.date); });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">报表统计</h1>
      <Tabs defaultValue="supplier">
        <TabsList>
          <TabsTrigger value="supplier">供应商合格率</TabsTrigger>
          <TabsTrigger value="pareto">不良项柏拉图</TabsTrigger>
          <TabsTrigger value="inspector">检验员工作量</TabsTrigger>
          <TabsTrigger value="trend">合格率趋势</TabsTrigger>
        </TabsList>
        <TabsContent value="supplier">
          <Card><CardHeader><CardTitle>供应商来料合格率排名</CardTitle></CardHeader><CardContent>
            {supplierData.length > 0 ? <SupplierChart data={supplierData} /> : <p className="text-gray-400 text-center py-8">暂无数据</p>}
          </CardContent></Card>
        </TabsContent>
        <TabsContent value="pareto">
          <Card><CardHeader><CardTitle>不良项柏拉图分析</CardTitle></CardHeader><CardContent>
            {paretoData.length > 0 ? <ParetoChart data={paretoData} /> : <p className="text-gray-400 text-center py-8">暂无数据</p>}
          </CardContent></Card>
        </TabsContent>
        <TabsContent value="inspector">
          <Card><CardHeader><CardTitle>检验员工作量统计</CardTitle></CardHeader><CardContent>
            {inspectorData.length > 0 ? <InspectorChart data={inspectorData} /> : <p className="text-gray-400 text-center py-8">暂无数据</p>}
          </CardContent></Card>
        </TabsContent>
        <TabsContent value="trend">
          <Card><CardHeader><CardTitle>合格率趋势分析（近30天）</CardTitle></CardHeader><CardContent>
            {trendData.length > 0 ? <TrendChart data={trendData} /> : <p className="text-gray-400 text-center py-8">暂无数据</p>}
          </CardContent></Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}