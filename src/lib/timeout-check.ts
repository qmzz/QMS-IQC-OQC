import { prisma } from '@/lib/db';

export interface OverdueInspection {
  id: string;
  orderNo: string;
  type: 'IQC' | 'OQC';
  status: string;
  createdAt: Date;
  daysPending: number;
  inspector: string;
}

export async function getOverdueInspections(maxDays: number = 3): Promise<OverdueInspection[]> {
  const cutoff = new Date(Date.now() - maxDays * 24 * 60 * 60 * 1000);
  
  const [iqcOrders, oqcOrders] = await Promise.all([
    prisma.iQCOrder.findMany({
      where: {
        status: { in: ['pending', 'inspecting'] },
        createdAt: { lt: cutoff },
      },
      select: { id: true, orderNo: true, status: true, createdAt: true, inspector: true },
    }),
    prisma.oQCOrder.findMany({
      where: {
        status: { in: ['pending', 'inspecting'] },
        createdAt: { lt: cutoff },
      },
      select: { id: true, orderNo: true, status: true, createdAt: true, inspector: true },
    }),
  ]);

  const now = Date.now();
  const results: OverdueInspection[] = [];

  for (const order of iqcOrders) {
    results.push({
      ...order,
      type: 'IQC',
      daysPending: Math.floor((now - order.createdAt.getTime()) / (1000 * 60 * 60 * 24)),
    });
  }

  for (const order of oqcOrders) {
    results.push({
      ...order,
      type: 'OQC',
      daysPending: Math.floor((now - order.createdAt.getTime()) / (1000 * 60 * 60 * 24)),
    });
  }

  return results.sort((a, b) => b.daysPending - a.daysPending);
}
