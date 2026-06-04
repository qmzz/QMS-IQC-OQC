'use server';
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createMaterial(fd: FormData) {
  await prisma.material.create({data:{code:String(fd.get("code")||""),name:String(fd.get("name")||""),spec:String(fd.get("spec")||""),unit:String(fd.get("unit")||""),category:String(fd.get("category")||""),inspectStd:String(fd.get("inspectStd")||"")}});
  revalidatePath("/materials"); redirect("/materials");
}

export async function updateMaterial(id:string,fd:FormData){
  await prisma.material.update({where:{id},data:{code:String(fd.get("code")||""),name:String(fd.get("name")||""),spec:String(fd.get("spec")||""),unit:String(fd.get("unit")||""),category:String(fd.get("category")||""),inspectStd:String(fd.get("inspectStd")||"")}});
  revalidatePath("/materials"); redirect("/materials");
}

export async function deleteMaterial(id:string){await prisma.material.delete({where:{id}});revalidatePath("/materials")}

export async function createSupplier(fd:FormData){
  await prisma.supplier.create({data:{code:String(fd.get("code")||""),name:String(fd.get("name")||""),contact:String(fd.get("contact")||""),phone:String(fd.get("phone")||""),email:String(fd.get("email")||""),address:String(fd.get("address")||"")}});
  revalidatePath("/suppliers"); redirect("/suppliers");
}

export async function updateSupplier(id:string,fd:FormData){
  await prisma.supplier.update({where:{id},data:{code:String(fd.get("code")||""),name:String(fd.get("name")||""),contact:String(fd.get("contact")||""),phone:String(fd.get("phone")||""),email:String(fd.get("email")||""),address:String(fd.get("address")||"")}});
  revalidatePath("/suppliers"); redirect("/suppliers");
}

export async function deleteSupplier(id:string){await prisma.supplier.delete({where:{id}});revalidatePath("/suppliers")}
