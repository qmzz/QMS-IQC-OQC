'use server';
import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { calculateAQL } from '@/lib/aql';
import { nextDocumentNo } from '@/lib/numbering';
import { logAudit } from '@/lib/audit';

export async function createIQCOrder(fd: FormData) {
  let materialId = String(fd.get('materialId') || '');
  let supplierId = String(fd.get('supplierId') || '');
  const templateId = String(fd.get('templateId') || '') || null;
  let quantity = Number(fd.get('quantity') || 0);
  const aqlValue = Number(fd.get('aqlValue') || 1.0);
  const inspectLevel = String(fd.get('inspectLevel') || 'II');
  let purchaseNo = String(fd.get('purchaseNo') || '');
  let batchNo = String(fd.get('batchNo') || '');
  const receiptId = String(fd.get('receiptId') || '') || null;
  if (receiptId) {
    const receipt = await prisma.incomingReceipt.findUnique({ where: { id: receiptId } });
    if (!receipt || receipt.status !== 'pending') {
      redirect('/iqc/new?error=' + encodeURIComponent('来料记录不存在或已生成检验单'));
    }
    materialId = receipt.materialId;
    supplierId = receipt.supplierId;
    purchaseNo = receipt.purchaseNo;
    batchNo = receipt.batchNo;
    quantity = receipt.quantity;
  }
  if (!materialId || !supplierId || quantity <= 0) {
    redirect('/iqc/new?error=' + encodeURIComponent('请选择物料、供应商，并填写有效来料数量'));
  }
  if (templateId) {
    const template = await prisma.inspectionTemplate.findUnique({ where: { id: templateId }, select: { materialId: true } });
    if (!template) {
      redirect('/iqc/new?error=' + encodeURIComponent('检验模板不存在'));
    }
    if (template.materialId && template.materialId !== materialId) {
      redirect('/iqc/new?error=' + encodeURIComponent('检验模板与所选物料不匹配'));
    }
  }
  const aql = calculateAQL(quantity, aqlValue, inspectLevel);
  const orderNo = await nextDocumentNo('IQCOrder', 'IQC');

  // [FIX #5] Wrap create + results + receipt update in transaction
  const order = await prisma.$transaction(async (tx) => {
    const created = await tx.iQCOrder.create({
      data: {
        orderNo, purchaseNo, batchNo, quantity,
        sampleSize: aql?.sampleSize || 0,
        aqlValue,
        inspectLevel,
        acceptNum: aql?.acceptNum || 0,
        rejectNum: aql?.rejectNum || 0,
        materialId, supplierId, templateId, receiptId,
      }
    });
    if (templateId) {
      const items = await tx.inspectionItem.findMany({ where: { templateId }, orderBy: { sortOrder: 'asc' } });
      for (const item of items) {
        await tx.inspectionResult.create({ data: { itemId: item.id, iqcId: created.id } });
      }
    }
    if (receiptId) {
      await tx.incomingReceipt.update({ where: { id: receiptId }, data: { status: 'inspected' } });
    }
    return created;
  });

  await logAudit({
    action: 'create',
    entityType: 'IQCOrder',
    entityId: order.id,
    entityName: order.orderNo,
    detail: `quantity=${quantity}; source=${receiptId || 'manual'}`,
  });
  revalidatePath('/iqc');
  redirect('/iqc/' + order.id);
}

export async function startInspection(id: string, fd: FormData) {
  const inspector = String(fd.get('inspector') || 'IQC检验员');
  // [FIX #3] Only allow starting from pending status
  const order = await prisma.iQCOrder.findUnique({ where: { id } });
  if (!order || order.status !== 'pending') {
    revalidatePath('/iqc/' + id);
    return;
  }
  await prisma.iQCOrder.update({ where: { id }, data: { status: 'inspecting', inspector } });
  await logAudit({ action: 'start', entityType: 'IQCOrder', entityId: id, entityName: order.orderNo, operator: inspector, detail: '开始 IQC 检验' });
  revalidatePath('/iqc/' + id);
}

export async function saveResult(resultId: string, iqcId: string, fd: FormData) {
  await prisma.inspectionResult.update({
    where: { id: resultId },
    data: {
      measuredVal: String(fd.get('measuredVal') || ''),
      isPass: fd.get('isPass') === 'pass',
      remark: String(fd.get('remark') || ''),
    }
  });
  revalidatePath('/iqc/' + iqcId);
}

export async function completeIQC(id: string) {
  const order = await prisma.iQCOrder.findUnique({ where: { id }, include: { results: true, defects: true } });
  if (!order) return;
  // [FIX #3] Only allow completing from inspecting status
  if (order.status !== 'inspecting') return;

  // [FIX #6] Verify all inspection results have been explicitly judged (not default)
  const incomplete = order.results.filter(function(r) {
    return r.measuredVal === '' && r.remark === '' && r.isPass === true;
  });
  if (incomplete.length > 0) {
    redirect('/iqc/' + id + '?error=' + encodeURIComponent('还有 ' + incomplete.length + ' 个检验项未填写结果，请逐项填写后再完成'));
  }

  // [FIX #12] Combine InspectionResult defects + DefectRecord for accurate count
  const resultDefects = order.results.filter(function(r) { return !r.isPass; }).length;
  const defectRecords = order.defects.reduce(function(sum, d) { return sum + d.quantity; }, 0);
  const defectCount = Math.max(resultDefects, defectRecords);
  const passed = defectCount <= order.acceptNum;
  await prisma.iQCOrder.update({
    where: { id },
    data: {
      status: passed ? 'passed' : 'failed',
      conclusion: passed ? '允收' : '拒收',
      defectCount,
      inspectDate: new Date(),
    }
  });
  await updateSupplierRating(order.supplierId);
  await logAudit({
    action: passed ? 'pass' : 'fail',
    entityType: 'IQCOrder',
    entityId: id,
    entityName: order.orderNo,
    detail: `defectCount=${defectCount}; Ac=${order.acceptNum}`,
  });
  revalidatePath('/iqc/' + id);
  revalidatePath('/iqc');
}

export async function addDefect(iqcId: string, fd: FormData) {
  const defect = await prisma.defectRecord.create({
    data: {
      iqcId,
      defectType: String(fd.get('defectType') || ''),
      description: String(fd.get('description') || ''),
      quantity: Number(fd.get('quantity') || 1),
    }
  });
  await logAudit({ action: 'create', entityType: 'DefectRecord', entityId: defect.id, entityName: defect.defectType, detail: `IQC=${iqcId}; quantity=${defect.quantity}` });
  revalidatePath('/iqc/' + iqcId);
}

export async function updateDisposition(id: string, iqcId: string, fd: FormData) {
  // [FIX #10] Prevent overwriting already-approved disposition
  const existing = await prisma.defectRecord.findUnique({ where: { id } });
  if (!existing || existing.dispositionStatus === 'approved') {
    revalidatePath('/iqc/' + iqcId);
    revalidatePath('/defects');
    return;
  }
  const defect = await prisma.defectRecord.update({
    where: { id },
    data: {
      disposition: String(fd.get('disposition') || 'pending'),
      dispositionStatus: 'approved',
      approvedBy: String(fd.get('approvedBy') || '质量经理'),
      approvedAt: new Date(),
      remark: String(fd.get('remark') || ''),
    }
  });
  await logAudit({ action: 'approve', entityType: 'DefectRecord', entityId: id, entityName: defect.defectType, detail: `IQC=${iqcId}; disposition=${defect.disposition}` });
  revalidatePath('/iqc/' + iqcId);
  revalidatePath('/defects');
}

async function updateSupplierRating(supplierId: string) {
  const orders = await prisma.iQCOrder.findMany({
    where: { supplierId, status: { in: ['passed', 'failed'] } }
  });
  if (orders.length === 0) return;
  const passed = orders.filter(function(o) { return o.status === 'passed'; }).length;
  const rating = Math.round(passed / orders.length * 100) / 10;
  await prisma.supplier.update({ where: { id: supplierId }, data: { rating } });
  revalidatePath('/suppliers');
}