'use server';

import { logAudit } from '@/lib/audit';
import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

function fail(path: string, message: string): never {
  redirect(path + '?error=' + encodeURIComponent(message));
}

export async function createIncomingReceipt(fd: FormData) {
  const receiptNo = String(fd.get('receiptNo') || '').trim();
  const purchaseNo = String(fd.get('purchaseNo') || '').trim();
  const batchNo = String(fd.get('batchNo') || '').trim();
  const materialId = String(fd.get('materialId') || '');
  const supplierId = String(fd.get('supplierId') || '');
  const quantity = Number(fd.get('quantity') || 0);

  if (!receiptNo || !materialId || !supplierId || quantity <= 0) {
    fail('/receipts/new', '请填写收料单号、物料、供应商和有效数量');
  }

  const existing = await prisma.incomingReceipt.findUnique({ where: { receiptNo } });
  if (existing) fail('/receipts/new', '收料单号已存在');

  const receipt = await prisma.incomingReceipt.create({
    data: { receiptNo, purchaseNo, batchNo, materialId, supplierId, quantity },
  });

  await logAudit({
    action: 'create',
    entityType: 'IncomingReceipt',
    entityId: receipt.id,
    entityName: receipt.receiptNo,
    detail: `materialId=${materialId}; supplierId=${supplierId}; quantity=${quantity}`,
  });

  revalidatePath('/receipts');
  revalidatePath('/');
  redirect('/receipts');
}

export async function createFinishedGoodsBatch(fd: FormData) {
  const batchNo = String(fd.get('batchNo') || '').trim();
  const salesNo = String(fd.get('salesNo') || '').trim();
  const workOrderNo = String(fd.get('workOrderNo') || '').trim();
  const productName = String(fd.get('productName') || '').trim();
  const productSpec = String(fd.get('productSpec') || '').trim();
  const materialId = String(fd.get('materialId') || '');
  const quantity = Number(fd.get('quantity') || 0);

  if (!batchNo || !productName || !materialId || quantity <= 0) {
    fail('/finished-batches/new', '请填写完工批次、产品名称、物料和有效数量');
  }

  const existing = await prisma.finishedGoodsBatch.findUnique({ where: { batchNo } });
  if (existing) fail('/finished-batches/new', '完工批次已存在');

  const batch = await prisma.finishedGoodsBatch.create({
    data: { batchNo, salesNo, workOrderNo, productName, productSpec, materialId, quantity },
  });

  await logAudit({
    action: 'create',
    entityType: 'FinishedGoodsBatch',
    entityId: batch.id,
    entityName: batch.batchNo,
    detail: `product=${productName}; materialId=${materialId}; quantity=${quantity}`,
  });

  revalidatePath('/finished-batches');
  revalidatePath('/');
  redirect('/finished-batches');
}