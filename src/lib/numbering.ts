import { prisma } from '@/lib/db';

function todayKey() {
  return new Date().toISOString().slice(0, 10).replace(/-/g, '');
}

export async function nextDocumentNo(type: string, prefix: string) {
  const currentDate = todayKey();

  const sequence = await prisma.documentSequence.findUnique({ where: { type } });
  const nextSeq = sequence && sequence.currentDate === currentDate ? sequence.currentSeq + 1 : 1;

  if (sequence) {
    await prisma.documentSequence.update({
      where: { type },
      data: { currentDate, currentSeq: nextSeq },
    });
  } else {
    await prisma.documentSequence.create({
      data: { type, currentDate, currentSeq: nextSeq },
    });
  }

  return `${prefix}-${currentDate}-${String(nextSeq).padStart(4, '0')}`;
}
