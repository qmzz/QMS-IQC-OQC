import { prisma } from '@/lib/db';

export interface ExportData {
  headers: string[];
  rows: (string | number)[][];
}

export async function exportIQCOrder(orderId: string): Promise<ExportData> {
  const order = await prisma.iQCOrder.findUnique({
    where: { id: orderId },
    include: {
      material: true,
      supplier: true,
      results: { include: { item: true } },
      defects: true,
    },
  });

  if (!order) throw new Error('Order not found');

  const headers = ['\u68c0\u9a8c\u9879', '\u6807\u51c6\u503c', '\u516c\u5dee', '\u5b9e\u6d4b\u503c', '\u5224\u5b9a', '\u5907\u6ce8'];
  const rows = order.results.map(r => [
    r.item.name,
    r.item.standard,
    r.item.tolerance,
    r.measuredVal,
    r.isPass ? '\u5408\u683c' : '\u4e0d\u5408\u683c',
    r.remark,
  ]);

  return { headers, rows };
}

export async function exportOQCOrder(orderId: string): Promise<ExportData> {
  const order = await prisma.oQCOrder.findUnique({
    where: { id: orderId },
    include: {
      material: true,
      results: { include: { item: true } },
      defects: true,
    },
  });

  if (!order) throw new Error('Order not found');

  const headers = ['\u68c0\u9a8c\u9879', '\u6807\u51c6\u503c', '\u516c\u5dee', '\u5b9e\u6d4b\u503c', '\u5224\u5b9a', '\u5907\u6ce8'];
  const rows = order.results.map(r => [
    r.item.name,
    r.item.standard,
    r.item.tolerance,
    r.measuredVal,
    r.isPass ? '\u5408\u683c' : '\u4e0d\u5408\u683c',
    r.remark,
  ]);

  return { headers, rows };
}

export function generateCSV(data: ExportData): string {
  const BOM = '\uFEFF';
  const lines = [
    data.headers.join(','),
    ...data.rows.map(row => row.map(cell => '"' + String(cell).replace(/"/g, '""') + '"').join(',')),
  ];
  return BOM + lines.join('\n');
}
