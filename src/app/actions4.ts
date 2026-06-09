'use server';
import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { calculateAQL } from '@/lib/aql';
import { nextDocumentNo } from '@/lib/numbering';

export async function createOQCOrder(fd: FormData) {
  let materialId = String(fd.get('materialId') || '');
  const templateId = String(fd.get('templateId') || '') || null;
  let quantity = Number(fd.get('quantity') || 0);
  const aqlValue = Number(fd.get('aqlValue') || 1.0);
  const inspectLevel = String(fd.get('inspectLevel') || 'II');
  let salesNo = String(fd.get('salesNo') || '');
  let workOrderNo = String(fd.get('workOrderNo') || '');
  let productName = String(fd.get('productName') || '');
  let productSpec = String(fd.get('productSpec') || '');
  const finishedBatchId = String(fd.get('finishedBatchId') || '') || null;
  if (finishedBatchId) {
    const batch = await prisma.finishedGoodsBatch.findUnique({ where: { id: finishedBatchId } });
    if (!batch || batch.status !== 'pending') {
      redirect('/oqc/new?error=' + encodeURIComponent('完工批次不存在或已生成检验单'));
    }
    materialId = batch.materialId;
    salesNo = batch.salesNo;
    workOrderNo = batch.workOrderNo;
    productName = batch.productName;
    productSpec = batch.productSpec;
    quantity = batch.quantity;
  }
  if (!materialId || !productName || quantity <= 0) {
    redirect('/oqc/new?error=' + encodeURIComponent('请选择物料，并填写产品名称和有效出货数量'));
  }
  if (templateId) {
    const template = await prisma.inspectionTemplate.findUnique({ where: { id: templateId }, select: { materialId: true } });
    if (!template) {
      redirect('/oqc/new?error=' + encodeURIComponent('检验模板不存在'));
    }
    if (template.materialId && template.materialId !== materialId) {
      redirect('/oqc/new?error=' + encodeURIComponent('检验模板与所选物料不匹配'));
    }
  }
  const aql = calculateAQL(quantity, aqlValue, inspectLevel);
  const orderNo = await nextDocumentNo('OQCOrder', 'OQC');
  const order = await prisma.oQCOrder.create({
    data: {
      orderNo, salesNo, workOrderNo, productName, productSpec, quantity,
      sampleSize: aql?.sampleSize || 0,
      aqlValue,
      inspectLevel,
      acceptNum: aql?.acceptNum || 0,
      rejectNum: aql?.rejectNum || 0,
      materialId, templateId, finishedBatchId,
    }
  });
  if (templateId) {
    const items = await prisma.inspectionItem.findMany({ where: { templateId }, orderBy: { sortOrder: 'asc' } });
    for (const item of items) {
      await prisma.inspectionResult.create({ data: { itemId: item.id, oqcId: order.id } });
    }
  }
  if (finishedBatchId) {
    await prisma.finishedGoodsBatch.update({ where: { id: finishedBatchId }, data: { status: 'inspected' } });
  }
  revalidatePath('/oqc');
  redirect('/oqc/' + order.id);
}

export async function startOQCInspection(id: string, fd: FormData) {
  const inspector = String(fd.get('inspector') || 'OQC检验员');
  await prisma.oQCOrder.update({ where: { id }, data: { status: 'inspecting', inspector } });
  revalidatePath('/oqc/' + id);
}

export async function saveOQCResult(resultId: string, oqcId: string, fd: FormData) {
  await prisma.inspectionResult.update({
    where: { id: resultId },
    data: {
      measuredVal: String(fd.get('measuredVal') || ''),
      isPass: fd.get('isPass') === 'pass',
      remark: String(fd.get('remark') || ''),
    }
  });
  revalidatePath('/oqc/' + oqcId);
}

export async function completeOQC(id: string) {
  const order = await prisma.oQCOrder.findUnique({ where: { id }, include: { results: true } });
  if (!order) return;
  const defectCount = order.results.filter(function(r) { return !r.isPass; }).length;
  const passed = defectCount <= order.acceptNum;
  await prisma.oQCOrder.update({
    where: { id },
    data: {
      status: passed ? 'passed' : 'failed',
      conclusion: passed ? '合格放行' : '不合格拦截',
      defectCount,
      inspectDate: new Date(),
    }
  });
  revalidatePath('/oqc/' + id);
  revalidatePath('/oqc');
}

export async function releaseOQC(id: string) {
  await prisma.oQCOrder.update({ where: { id }, data: { status: 'released', conclusion: '已放行' } });
  revalidatePath('/oqc/' + id);
  revalidatePath('/oqc');
}

export async function blockOQC(id: string, fd: FormData) {
  await prisma.oQCOrder.update({
    where: { id },
    data: { status: 'blocked', conclusion: '已拦截 - ' + String(fd.get('reason') || ''), remark: String(fd.get('reason') || '') }
  });
  revalidatePath('/oqc/' + id);
  revalidatePath('/oqc');
}

export async function addOQCDefect(oqcId: string, fd: FormData) {
  await prisma.defectRecord.create({
    data: {
      oqcId,
      defectType: String(fd.get('defectType') || ''),
      description: String(fd.get('description') || ''),
      quantity: Number(fd.get('quantity') || 1),
    }
  });
  revalidatePath('/oqc/' + oqcId);
}

export async function updateOQCDisposition(defectId: string, oqcId: string, fd: FormData) {
  await prisma.defectRecord.update({
    where: { id: defectId },
    data: {
      disposition: String(fd.get('disposition') || 'pending'),
      dispositionStatus: 'approved',
      approvedBy: String(fd.get('approvedBy') || '质量经理'),
      approvedAt: new Date(),
      remark: String(fd.get('remark') || ''),
    }
  });
  revalidatePath('/oqc/' + oqcId);
  revalidatePath('/defects');
}
