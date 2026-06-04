'use server';
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createTemplate(fd:FormData){
  await prisma.inspectionTemplate.create({data:{name:String(fd.get("name")||""),category:String(fd.get("category")||""),description:String(fd.get("description")||""),materialId:String(fd.get("materialId")||"")||null}});
  revalidatePath("/templates");redirect("/templates");
}
export async function updateTemplate(id:string,fd:FormData){
  await prisma.inspectionTemplate.update({where:{id},data:{name:String(fd.get("name")||""),category:String(fd.get("category")||""),description:String(fd.get("description")||"")}});
  revalidatePath("/templates");redirect("/templates");
}
export async function deleteTemplate(id:string){await prisma.inspectionTemplate.delete({where:{id}});revalidatePath("/templates")}
export async function addTemplateItem(tid:string,fd:FormData){
  await prisma.inspectionItem.create({data:{templateId:tid,name:String(fd.get("name")||""),standard:String(fd.get("standard")||""),tolerance:String(fd.get("tolerance")||""),method:String(fd.get("method")||""),isKey:fd.get("isKey")==="on",sortOrder:Number(fd.get("sortOrder")||0)}});
  revalidatePath("/templates/"+tid+"/edit");
}
export async function deleteTemplateItem(id:string,tid:string){await prisma.inspectionItem.delete({where:{id}});revalidatePath("/templates/"+tid+"/edit")}
