import { prisma } from '@/lib/db';

export interface OverdueCAPA {
  id: string;
  capaNo: string;
  title: string;
  dueDate: Date;
  daysOverdue: number;
  responsiblePerson: string;
}

export async function getOverdueCAPAs(): Promise<OverdueCAPA[]> {
  const now = new Date();
  const overdue = await prisma.cAPA.findMany({
    where: {
      status: { in: ['open', 'investigating', 'implementing'] },
      dueDate: { lt: now },
    },
    select: {
      id: true,
      capaNo: true,
      title: true,
      dueDate: true,
      responsiblePerson: true,
    },
    orderBy: { dueDate: 'asc' },
  });

  return overdue.map(c => ({
    ...c,
    dueDate: c.dueDate!,
    daysOverdue: Math.floor((now.getTime() - c.dueDate!.getTime()) / (1000 * 60 * 60 * 24)),
  }));
}

export async function getUpcomingCAPAs(days: number = 7): Promise<OverdueCAPA[]> {
  const now = new Date();
  const upcoming = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
  
  const results = await prisma.cAPA.findMany({
    where: {
      status: { in: ['open', 'investigating', 'implementing'] },
      dueDate: { gte: now, lte: upcoming },
    },
    select: {
      id: true,
      capaNo: true,
      title: true,
      dueDate: true,
      responsiblePerson: true,
    },
    orderBy: { dueDate: 'asc' },
  });

  return results.map(c => ({
    ...c,
    dueDate: c.dueDate!,
    daysOverdue: 0,
  }));
}
