import { prisma } from '@/lib/db';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Package, Truck, FileCheck, Shield, TruckIcon } from 'lucide-react';
import Link from 'next/link';
export default async function Dashboard() {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const [tiqc, tip, tpass, toqc, top, topass, defects, mc, sc] = await Promise.all([
    prisma.iQCOrder.count(),
    prisma.iQCOrder.count({ where: { createdAt: { gte: today } } }),
    prisma.iQCOrder.count({ where: { createdAt: { gte: today }, status: 'passed' } }),
    prisma.oQCOrder.count(),
    prisma.oQCOrder.count({ where: { createdAt: { gte: today } } }),
    prisma.oQCOrder.count({ where: { createdAt: { gte: today }, status: 'passed' } }),
    prisma.defectRecord.count({ where: { dispositionStatus: 'pending' } }),
    prisma.material.count(),
    prisma.supplier.count()
  ]);
  const cards = [
    { t: '今日来料检验', v: tip + '件', s: '合格率 ' + (tip > 0 ? Math.round(tpass / tip * 100) : 0) + '%', ic: FileCheck, href: '/iqc', c: 'text-blue-600', bg: 'bg-blue-50' },
    { t: '今日出货检验', v: top + '件', s: '合格率 ' + (top > 0 ? Math.round(topass / top * 100) : 0) + '%', ic: TruckIcon, href: '/oqc', c: 'text-teal-600', bg: 'bg-teal-50' },
    { t: '待处理不合格品', v: defects + '件', s: '需要处置', ic: Shield, href: '/defects', c: 'text-red-600', bg: 'bg-red-50' },
    { t: '物料总数', v: String(mc), s: '已登记', ic: Package, href: '/materials', c: 'text-green-600', bg: 'bg-green-50' },
    { t: '供应商总数', v: String(sc), s: '已登记', ic: Truck, href: '/suppliers', c: 'text-purple-600', bg: 'bg-purple-50' },
  ];
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">QMS 质量管理系统</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {cards.map(function(c) {
          const Ic = c.ic;
          return (
            <Link key={c.t} href={c.href}>
              <Card className="hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-gray-500">{c.t}</CardTitle>
                  <div className={c.bg + ' p-2 rounded-full'}><Ic className={'w-5 h-5 ' + c.c} /></div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{c.v}</div>
                  <p className="text-xs text-gray-400 mt-1">{c.s}</p>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
      <Card>
        <CardHeader><CardTitle>快速操作</CardTitle></CardHeader>
        <CardContent className="flex gap-4">
          <Link href="/iqc/new" className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700">新建IQC检验单</Link>
          <Link href="/oqc/new" className="px-4 py-2 bg-teal-600 text-white rounded-md text-sm hover:bg-teal-700">新建OQC检验单</Link>
          <Link href="/materials/new" className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md text-sm hover:bg-gray-200">新增物料</Link>
        </CardContent>
      </Card>
    </div>
  );
}