'use server';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { revalidatePath } from 'next/cache';

export async function uploadInspectionPhoto(resultId: string, iqcId: string, fd: FormData) {
  const file = fd.get('photo') as File;
  if (!file || file.size === 0) return;

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const uploadDir = join(process.cwd(), 'public', 'uploads', 'inspection');
  await mkdir(uploadDir, { recursive: true });

  const ext = file.name.split('.').pop() || 'jpg';
  const filename = resultId + '-' + Date.now() + '.' + ext;
  const filepath = join(uploadDir, filename);

  await writeFile(filepath, buffer);

  // Update the result with photo path
  const { prisma } = await import('@/lib/db');
  await prisma.inspectionResult.update({
    where: { id: resultId },
    data: { photo: '/uploads/inspection/' + filename },
  });

  revalidatePath('/iqc/' + iqcId);
}

export async function uploadOQCInspectionPhoto(resultId: string, oqcId: string, fd: FormData) {
  const file = fd.get('photo') as File;
  if (!file || file.size === 0) return;

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const uploadDir = join(process.cwd(), 'public', 'uploads', 'inspection');
  await mkdir(uploadDir, { recursive: true });

  const ext = file.name.split('.').pop() || 'jpg';
  const filename = resultId + '-' + Date.now() + '.' + ext;
  const filepath = join(uploadDir, filename);

  await writeFile(filepath, buffer);

  const { prisma } = await import('@/lib/db');
  await prisma.inspectionResult.update({
    where: { id: resultId },
    data: { photo: '/uploads/inspection/' + filename },
  });

  revalidatePath('/oqc/' + oqcId);
}