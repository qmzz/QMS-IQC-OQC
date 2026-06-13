'use server';

import { logAudit } from '@/lib/audit';
import { prisma } from '@/lib/db';
import { nextDocumentNo } from '@/lib/numbering';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

// [FIX #9] Valid CAPA status transitions
const VALID_CAPA_TRANSITIONS: Record<string, string[]> = {
  open: ['investigating'],
  investigating: ['implementing'],
  implementing: ['verified'],
  verified: ['closed'],
  closed: [],
};

function isValidStatusTransition(from: string, to: string): boolean {
  return VALID_CAPA_TRANSITIONS[from]?.includes(to) ?? false;
}

export async function createCAPA(fd: FormData) {
  const title = String(fd.get('title') || '').trim();
  const defectId = String(fd.get('defectId') || '') || null;
  if (!title) {
    redirect('/capa/new?error=' + encodeURIComponent('请填写 CAPA 标题'));
  }

  const capaNo = await nextDocumentNo('CAPA', 'CAPA');
  const capa = await prisma.cAPA.create({
    data: {
      capaNo,
      title,
      type: String(fd.get('type') || 'corrective'),
      source: String(fd.get('source') || ''),
      sourceRef: String(fd.get('sourceRef') || ''),
      description: String(fd.get('description') || ''),
      responsiblePerson: String(fd.get('responsiblePerson') || ''),
      dueDate: fd.get('dueDate') ? new Date(String(fd.get('dueDate'))) : null,
      priority: String(fd.get('priority') || 'medium'),
      defectId,
    }
  });

  await logAudit({
    action: 'create',
    entityType: 'CAPA',
    entityId: capa.id,
    entityName: capa.capaNo,
    detail: `title=${title}; defect=${defectId || 'none'}`,
  });

  revalidatePath('/capa');
  revalidatePath('/defects');
  redirect('/capa');
}

export async function updateCAPA(id: string, fd: FormData) {
  const capa = await prisma.cAPA.update({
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
  await logAudit({ action: 'update', entityType: 'CAPA', entityId: id, entityName: capa.capaNo, detail: '更新 CAPA 信息' });
  revalidatePath('/capa/' + id);
}

export async function updateCAPAStatus(id: string, fd: FormData) {
  const status = String(fd.get('status') || 'open');
  const capa = await prisma.cAPA.findUnique({ where: { id } });
  if (!capa) return;

  // [FIX #9] Validate status transition
  if (!isValidStatusTransition(capa.status, status)) {
    revalidatePath('/capa/' + id);
    revalidatePath('/capa');
    return;
  }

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
  await logAudit({ action: 'update', entityType: 'CAPA', entityId: id, entityName: capa.capaNo, detail: `status=${status}` });
  revalidatePath('/capa/' + id);
  revalidatePath('/capa');
}

export async function deleteCAPA(id: string) {
  // [FIX #16] Only allow deleting closed CAPAs
  const capa = await prisma.cAPA.findUnique({ where: { id } });
  if (!capa) return;
  if (capa.status !== 'closed') return;
  await prisma.cAPA.delete({ where: { id } });
  await logAudit({ action: 'delete', entityType: 'CAPA', entityId: id, entityName: capa?.capaNo || id });
  revalidatePath('/capa');
  revalidatePath('/defects');
}