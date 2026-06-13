'use server';
import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { calculateAQL } from '@/lib/aql';
import { nextDocumentNo } from '@/lib/numbering';
import { logAudit } from '@/lib/audit';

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

  // [FIX #5] Wrap create + results + batch update in transaction
  const order = await prisma.$transaction(async (tx) => {
    const created = await tx.oQCOrder.create({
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
      const items = await tx.inspectionItem.findMany({ where: { templateId }, orderBy: { sortOrder: 'asc' } });
      for (const item of items) {
        await tx.inspectionResult.create({ data: { itemId: item.id, oqcId: created.id } });
      }
    }
    if (finishedBatchId) {
      await tx.finishedGoodsBatch.update({ where: { id: finishedBatchId }, data: { status: 'inspected' } });
    }
    return created;
  });

  await logAudit({
    action: 'create',
    entityType: 'OQCOrder',
    entityId: order.id,
    entityName: order.orderNo,
    detail: `quantity=${quantity}; source=${finishedBatchId || 'manual'}`,
  });
  revalidatePath('/oqc');
  redirect('/oqc/' + order.id);
}

export async function startOQCInspection(id: string, fd: FormData) {
  const inspector = String(fd.get('inspector') || 'OQC检验员');
  // [FIX #3] Only allow starting from pending status
  const order = await prisma.oQCOrder.findUnique({ where: { id } });
  if (!order || order.status !== 'pending') {
    revalidatePath('/oqc/' + id);
    return;
  }
  await prisma.oQCOrder.update({ where: { id }, data: { status: 'inspecting', inspector } });
  await logAudit({ action: 'start', entityType: 'OQCOrder', entityId: id, entityName: order.orderNo, operator: inspector, detail: '开始 OQC 检验' });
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
  const order = await prisma.oQCOrder.findUnique({ where: { id }, include: { results: true, defects: true } });
  if (!order) return;
  // [FIX #3] Only allow completing from inspecting status
  if (order.status !== 'inspecting') return;

  // [FIX #6] Verify all inspection results have been explicitly judged
  const incomplete = order.results.filter(function(r) {
    return r.measuredVal === '' && r.remark === '' && r.isPass === true;
  });
  if (incomplete.length > 0) {
    redirect('/oqc/' + id + '?error=' + encodeURIComponent('还有 ' + incomplete.length + ' 个检验项未填写结果，请逐项填写后再完成'));
  }

  // [FIX #12] Combine InspectionResult defects + DefectRecord for accurate count
  const resultDefects = order.results.filter(function(r) { return !r.isPass; }).length;
  const defectRecords = order.defects.reduce(function(sum, d) { return sum + d.quantity; }, 0);
  const defectCount = Math.max(resultDefects, defectRecords);
  const passed = defectCount <= order.acceptNum;
  await prisma.oQCOrder.update({
    where: { id },
    data: {
      status: passed ? 'passed' : 'failed',
      conclusion: passed ? '合格放行' : '不合格拒收',
      defectCount,
      inspectDate: new Date(),
    }
  });
  await logAudit({
    action: passed ? 'pass' : 'fail',
    entityType: 'OQCOrder',
    entityId: id,
    entityName: order.orderNo,
    detail: `defectCount=${defectCount}; Ac=${order.acceptNum}`,
  });
  revalidatePath('/oqc/' + id);
  revalidatePath('/oqc');
}

// [FIX #4] releaseOQC: only allow from 'passed' status
export async function releaseOQC(id: string) {
  const order = await prisma.oQCOrder.findUnique({ where: { id } });
  if (!order || order.status !== 'passed') return;
  await prisma.oQCOrder.update({ where: { id }, data: { status: 'released', conclusion: '已放行' } });
  await logAudit({ action: 'release', entityType: 'OQCOrder', entityId: id, entityName: order.orderNo, detail: '出货放行' });
  revalidatePath('/oqc/' + id);
  revalidatePath('/oqc');
}

// [FIX #4] blockOQC: only allow from 'failed' status
export async function blockOQC(id: string, fd: FormData) {
  const order = await prisma.oQCOrder.findUnique({ where: { id } });
  if (!order || order.status !== 'failed') return;
  const reason = String(fd.get('reason') || '');
  await prisma.oQCOrder.update({
    where: { id },
    data: { status: 'blocked', conclusion: '已拦截 - ' + reason, remark: reason }
  });
  await logAudit({ action: 'block', entityType: 'OQCOrder', entityId: id, entityName: order.orderNo, detail: reason || '出货拦截' });
  revalidatePath('/oqc/' + id);
  revalidatePath('/oqc');
}

export async function addOQCDefect(oqcId: string, fd: FormData) {
  const defect = await prisma.defectRecord.create({
    data: {
      oqcId,
      defectType: String(fd.get('defectType') || ''),
      description: String(fd.get('description') || ''),
      quantity: Number(fd.get('quantity') || 1),
    }
  });
  await logAudit({ action: 'create', entityType: 'DefectRecord', entityId: defect.id, entityName: defect.defectType, detail: `OQC=${oqcId}; quantity=${defect.quantity}` });
  revalidatePath('/oqc/' + oqcId);
}

export async function updateOQCDisposition(defectId: string, oqcId: string, fd: FormData) {
  // [FIX #10] Prevent overwriting already-approved disposition
  const existing = await prisma.defectRecord.findUnique({ where: { id: defectId } });
  if (!existing || existing.dispositionStatus === 'approved') {
    revalidatePath('/oqc/' + oqcId);
    revalidatePath('/defects');
    return;
  }
  const defect = await prisma.defectRecord.update({
    where: { id: defectId },
    data: {
      disposition: String(fd.get('disposition') || 'pending'),
      dispositionStatus: 'approved',
      approvedBy: String(fd.get('approvedBy') || '质量经理'),
      approvedAt: new Date(),
      remark: String(fd.get('remark') || ''),
    }
  });
  await logAudit({ action: 'approve', entityType: 'DefectRecord', entityId: defectId, entityName: defect.defectType, detail: `OQC=${oqcId}; disposition=${defect.disposition}` });
  revalidatePath('/oqc/' + oqcId);
  revalidatePath('/defects');
}