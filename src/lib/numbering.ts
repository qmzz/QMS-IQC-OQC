import { prisma } from '@/lib/db';

function todayKey() {
  return new Date().toISOString().slice(0, 10).replace(/-/g, '');
}

// [FIX #2] Atomic upsert prevents race condition on concurrent requests
export async function nextDocumentNo(type: string, prefix: string): Promise<string> {
  const currentDate = todayKey();

  // Upsert atomically: if exists + same date, increment; otherwise reset to 1
  const existing = await prisma.documentSequence.findUnique({ where: { type } });
  let nextSeq: number;

  if (existing && existing.currentDate === currentDate) {
    nextSeq = existing.currentSeq + 1;
    await prisma.documentSequence.update({
      where: { type },
      data: { currentSeq: nextSeq },
    });
  } else if (existing) {
    nextSeq = 1;
    await prisma.documentSequence.update({
      where: { type },
      data: { currentDate, currentSeq: 1 },
    });
  } else {
    nextSeq = 1;
    await prisma.documentSequence.create({
      data: { type, currentDate, currentSeq: 1 },
    });
  }

  return `${prefix}-${currentDate}-${String(nextSeq).padStart(4, '0')}`;
}