'use server';
import { logAudit } from '@/lib/audit';
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createMaterial(fd: FormData) {
  const code = String(fd.get("code") || "").trim();
  const name = String(fd.get("name") || "").trim();
  if (!code || !name) {
    redirect("/materials/new?error=" + encodeURIComponent("物料编码和名称不能为空"));
  }
  const existing = await prisma.material.findUnique({ where: { code } });
  if (existing) {
    redirect("/materials/new?error=" + encodeURIComponent("物料编码 " + code + " 已存在"));
  }
  await prisma.material.create({
    data: {
      code, name,
      spec: String(fd.get("spec") || ""),
      unit: String(fd.get("unit") || ""),
      category: String(fd.get("category") || ""),
      inspectStd: String(fd.get("inspectStd") || ""),
    }
  });
  revalidatePath("/materials");
  await logAudit({ action: 'create', entityType: 'Material', entityId: code, entityName: name });
  redirect("/materials");
}

export async function updateMaterial(id: string, fd: FormData) {
  const code = String(fd.get("code") || "").trim();
  const name = String(fd.get("name") || "").trim();
  if (!code || !name) {
    redirect("/materials/" + id + "/edit?error=" + encodeURIComponent("物料编码和名称不能为空"));
  }
  const existing = await prisma.material.findFirst({ where: { code, id: { not: id } } });
  if (existing) {
    redirect("/materials/" + id + "/edit?error=" + encodeURIComponent("物料编码 " + code + " 已存在"));
  }
  await prisma.material.update({
    where: { id },
    data: {
      code, name,
      spec: String(fd.get("spec") || ""),
      unit: String(fd.get("unit") || ""),
      category: String(fd.get("category") || ""),
      inspectStd: String(fd.get("inspectStd") || ""),
    }
  });
  revalidatePath("/materials");
  // [FIX #7] Was incorrectly 'create', should be 'update'
  await logAudit({ action: 'update', entityType: 'Material', entityId: code, entityName: name });
  redirect("/materials");
}

export async function deleteMaterial(id: string) {
  const mat = await prisma.material.findUnique({ where: { id } });
  // [FIX #11] Precheck related records before delete
  const [iqcCount, oqcCount, receiptCount, batchCount] = await Promise.all([
    prisma.iQCOrder.count({ where: { materialId: id } }),
    prisma.oQCOrder.count({ where: { materialId: id } }),
    prisma.incomingReceipt.count({ where: { materialId: id } }),
    prisma.finishedGoodsBatch.count({ where: { materialId: id } }),
  ]);
  if (iqcCount + oqcCount + receiptCount + batchCount > 0) {
    redirect("/materials?error=" + encodeURIComponent("该物料已被 " + (iqcCount + oqcCount + receiptCount + batchCount) + " 条业务记录引用，无法删除"));
  }
  await prisma.material.delete({ where: { id } });
  await logAudit({ action: 'delete', entityType: 'Material', entityId: id, entityName: mat?.name || '' });
  revalidatePath("/materials");
}

export async function createSupplier(fd: FormData) {
  const code = String(fd.get("code") || "").trim();
  const name = String(fd.get("name") || "").trim();
  if (!code || !name) {
    redirect("/suppliers/new?error=" + encodeURIComponent("供应商编码和名称不能为空"));
  }
  const existing = await prisma.supplier.findUnique({ where: { code } });
  if (existing) {
    redirect("/suppliers/new?error=" + encodeURIComponent("供应商编码 " + code + " 已存在"));
  }
  await prisma.supplier.create({
    data: {
      code, name,
      contact: String(fd.get("contact") || ""),
      phone: String(fd.get("phone") || ""),
      email: String(fd.get("email") || ""),
      address: String(fd.get("address") || ""),
    }
  });
  revalidatePath("/suppliers");
  await logAudit({ action: 'create', entityType: 'Supplier', entityId: code, entityName: name });
  redirect("/suppliers");
}

export async function updateSupplier(id: string, fd: FormData) {
  const code = String(fd.get("code") || "").trim();
  const name = String(fd.get("name") || "").trim();
  if (!code || !name) {
    redirect("/suppliers/" + id + "/edit?error=" + encodeURIComponent("供应商编码和名称不能为空"));
  }
  const existing = await prisma.supplier.findFirst({ where: { code, id: { not: id } } });
  if (existing) {
    redirect("/suppliers/" + id + "/edit?error=" + encodeURIComponent("供应商编码 " + code + " 已存在"));
  }
  await prisma.supplier.update({
    where: { id },
    data: {
      code, name,
      contact: String(fd.get("contact") || ""),
      phone: String(fd.get("phone") || ""),
      email: String(fd.get("email") || ""),
      address: String(fd.get("address") || ""),
    }
  });
  revalidatePath("/suppliers");
  await logAudit({ action: 'update', entityType: 'Supplier', entityId: code, entityName: name });
  redirect("/suppliers");
}

export async function deleteSupplier(id: string) {
  const sup = await prisma.supplier.findUnique({ where: { id } });
  // [FIX #8] Add missing audit log
  // [FIX #11] Precheck related records before delete
  const [iqcCount, receiptCount] = await Promise.all([
    prisma.iQCOrder.count({ where: { supplierId: id } }),
    prisma.incomingReceipt.count({ where: { supplierId: id } }),
  ]);
  if (iqcCount + receiptCount > 0) {
    redirect("/suppliers?error=" + encodeURIComponent("该供应商已被 " + (iqcCount + receiptCount) + " 条业务记录引用，无法删除"));
  }
  await prisma.supplier.delete({ where: { id } });
  await logAudit({ action: 'delete', entityType: 'Supplier', entityId: id, entityName: sup?.name || '' });
  revalidatePath("/suppliers");
}