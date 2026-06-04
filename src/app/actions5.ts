'use server';
import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function createCAPA(fd: FormData) {
  const capaNo = 'CAPA' + Date.now().toString(36).toUpperCase();
  await prisma.cAPA.create({
    data: {
      capaNo,
      title: String(fd.get('title') || ''),
      type: String(fd.get('type') || 'corrective'),
      source: String(fd.get('source') || ''),
      sourceRef: String(fd.get('sourceRef') || ''),
      description: String(fd.get('description') || ''),
      responsiblePerson: String(fd.get('responsiblePerson') || ''),
      dueDate: fd.get('dueDate') ? new Date(String(fd.get('dueDate'))) : null,
      priority: String(fd.get('priority') || 'medium'),
      defectId: String(fd.get('defectId') || '') || null,
    }
  });
  revalidatePath('/capa');
  redirect('/capa');
}

export async function updateCAPA(id: string, fd: FormData) {
  await prisma.cAPA.update({
    where: { id },
    data: {
      title: String(fd.get('title') || ''),
      type: String(fd.get('type') || 'corrective'),
      source: String(fd.get('source') || ''),
      description: String(fd.get('description') || ''),
      rootCause: String(fd.get('rootCause') || ''),
      correctiveAction: String(fd.get('correctiveAction') || ''),
      preventiveAction: String(fd.get('preventiveAction') || ''),
      responsiblePerson: String(fd.get('responsiblePerson') || ''),
      dueDate: fd.get('dueDate') ? new Date(String(fd.get('dueDate'))) : null,
      priority: String(fd.get('priority') || 'medium'),
    }
  });
  revalidatePath('/capa/' + id);
}

export async function updateCAPAStatus(id: string, fd: FormData) {
  const status = String(fd.get('status') || 'open');
  const data: Record<string, unknown> = { status };
  if (status === 'verified') {
    data.verifiedBy = String(fd.get('verifiedBy') || '质量经理');
    data.verifiedAt = new Date();
    data.effectiveness = String(fd.get('effectiveness') || '');
  }
  if (status === 'closed') {
    data.closedAt = new Date();
  }
  await prisma.cAPA.update({ where: { id }, data });
  revalidatePath('/capa/' + id);
  revalidatePath('/capa');
}

export async function deleteCAPA(id: string) {
  await prisma.cAPA.delete({ where: { id } });
  revalidatePath('/capa');
}