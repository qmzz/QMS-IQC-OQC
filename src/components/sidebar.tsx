'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { LayoutDashboard, Package, Truck, ClipboardList, FileCheck, Shield, TruckIcon, AlertTriangle, BarChart3, Settings, ScrollText } from 'lucide-react';
const navItems = [
  { href: '/', label: '首页', icon: LayoutDashboard },
  { href: '/materials', label: '物料管理', icon: Package },
  { href: '/suppliers', label: '供应商管理', icon: Truck },
  { href: '/receipts', label: '来料收料', icon: Package },
  { href: '/finished-batches', label: '完工待出货', icon: TruckIcon },
  { href: '/templates', label: '检验模板', icon: ClipboardList },
  { href: '/iqc', label: 'IQC来料检验', icon: FileCheck },
  { href: '/oqc', label: 'OQC出货检验', icon: TruckIcon },
  { href: '/defects', label: '不合格品处置', icon: Shield },
  { href: '/capa', label: 'CAPA纠正预防', icon: AlertTriangle },
  { href: '/reports', label: '报表统计', icon: BarChart3 },
  { href: '/settings', label: '数据字典', icon: Settings },
  { href: '/audit', label: '操作日志', icon: ScrollText },
];
export function Sidebar() {
  const pn = usePathname();
  return (
    <aside className="w-60 bg-white border-r flex flex-col shrink-0">
      <div className="px-5 py-4 border-b">
        <h2 className="text-lg font-bold text-blue-700">QMS</h2>
        <p className="text-xs text-gray-400">质量管理系统</p>
      </div>
      <nav className="flex-1 py-3">
        {navItems.map(function (it) {
          const Ic = it.icon;
          const act = it.href === '/' ? pn === '/' : pn.startsWith(it.href);
          return (
            <Link key={it.href} href={it.href} className={cn('flex items-center gap-3 px-5 py-2.5 text-sm', act ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-600 hover:bg-gray-50')}>
              <Ic className="w-4 h-4" />
              {it.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
