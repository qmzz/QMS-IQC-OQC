'use server';
import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { logAudit } from '@/lib/audit';

function fail(path: string, msg: string): never {
  redirect(path + '?error=' + encodeURIComponent(msg));
}

export async function createTemplate(fd: FormData) {
  const name = String(fd.get('name') || '').trim();
  if (!name) fail('/templates/new', '\u68c0\u9a8c\u6a21\u677f\u540d\u79f0\u4e0d\u80fd\u4e3a\u7a7a');
  const tpl = await prisma.inspectionTemplate.create({
    data: {
      name,
      category: String(fd.get('category') || ''),
      description: String(fd.get('description') || ''),
      materialId: String(fd.get('materialId') || '') || null,
    }
  });
  await logAudit({ action: 'create', entityType: 'InspectionTemplate', entityId: tpl.id, entityName: tpl.name });
  revalidatePath('/templates');
  redirect('/templates');
}

export async function updateTemplate(id: string, fd: FormData) {
  const name = String(fd.get('name') || '').trim();
  if (!name) fail('/templates/' + id + '/edit', '\u68c0\u9a8c\u6a21\u677f\u540d\u79f0\u4e0d\u80fd\u4e3a\u7a7a');
  const tpl = await prisma.inspectionTemplate.update({
    where: { id },
    data: {
      name,
      category: String(fd.get('category') || ''),
      description: String(fd.get('description') || ''),
      materialId: String(fd.get('materialId') || '') || null,
    }
  });
  await logAudit({ action: 'update', entityType: 'InspectionTemplate', entityId: id, entityName: tpl.name });
  revalidatePath('/templates');
  redirect('/templates');
}

export async function deleteTemplate(id: string) {
  const tpl = await prisma.inspectionTemplate.findUnique({ where: { id } });
  if (!tpl) return;
  const [iqcCount, oqcCount] = await Promise.all([
    prisma.iQCOrder.count({ where: { templateId: id } }),
    prisma.oQCOrder.count({ where: { templateId: id } }),
  ]);
  if (iqcCount + oqcCount > 0) {
    fail('/templates', '\u8be5\u6a21\u677f\u5df2\u88ab ' + (iqcCount + oqcCount) + ' \u6761\u68c0\u9a8c\u5355\u5f15\u7528\uff0c\u65e0\u6cd5\u5220\u9664');
  }
  await prisma.inspectionTemplate.delete({ where: { id } });
  await logAudit({ action: 'delete', entityType: 'InspectionTemplate', entityId: id, entityName: tpl.name });
  revalidatePath('/templates');
}

export async function addTemplateItem(tid: string, fd: FormData) {
  const name = String(fd.get('name') || '').trim();
  if (!name) fail('/templates/' + tid + '/edit', '\u68c0\u9a8c\u9879\u540d\u79f0\u4e0d\u80fd\u4e3a\u7a7a');
  const item = await prisma.inspectionItem.create({
    data: {
      templateId: tid,
      name,
      standard: String(fd.get('standard') || ''),
      tolerance: String(fd.get('tolerance') || ''),
      method: String(fd.get('method') || ''),
      isKey: fd.get('isKey') === 'on',
      sortOrder: Number(fd.get('sortOrder') || 0),
    }
  });
  await logAudit({ action: 'create', entityType: 'InspectionItem', entityId: item.id, entityName: item.name, detail: 'templateId=' + tid });
  revalidatePath('/templates/' + tid + '/edit');
}

export async function deleteTemplateItem(id: string, tid: string) {
  const item = await prisma.inspectionItem.findUnique({ where: { id } });
  if (!item) return;
  const resultCount = await prisma.inspectionResult.count({ where: { itemId: id } });
  if (resultCount > 0) {
    fail('/templates/' + tid + '/edit', '\u8be5\u68c0\u9a8c\u9879\u5df2\u88ab ' + resultCount + ' \u6761\u68c0\u9a8c\u7ed3\u679c\u5f15\u7528\uff0c\u65e0\u6cd5\u5220\u9664');
  }
  await prisma.inspectionItem.delete({ where: { id } });
  await logAudit({ action: 'delete', entityType: 'InspectionItem', entityId: id, entityName: item.name });
  revalidatePath('/templates/' + tid + '/edit');
}
