'use server';
import { writeFile, mkdir, unlink } from 'fs/promises';
import { join } from 'path';
import { revalidatePath } from 'next/cache';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

async function savePhoto(resultId: string, fd: FormData, revalidate: string) {
  const file = fd.get('photo') as File;
  if (!file || file.size === 0) return;

  // [FIX #13] Validate file type and size
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error('不支持的文件类型，仅允许 JPG/PNG/WebP/GIF');
  }
  if (file.size > MAX_FILE_SIZE) {
    throw new Error('文件大小超过 5MB 限制');
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const uploadDir = join(process.cwd(), 'public', 'uploads', 'inspection');
  await mkdir(uploadDir, { recursive: true });

  const ext = file.name.split('.').pop() || 'jpg';
  const filename = resultId + '-' + Date.now() + '.' + ext;
  const filepath = join(uploadDir, filename);

  await writeFile(filepath, buffer);

  // [FIX #14] Delete old photo before saving new one
  const { prisma } = await import('@/lib/db');
  const existing = await prisma.inspectionResult.findUnique({ where: { id: resultId }, select: { photo: true } });
  if (existing?.photo) {
    const oldPath = join(process.cwd(), 'public', existing.photo);
    try { await unlink(oldPath); } catch { /* ignore if already deleted */ }
  }

  await prisma.inspectionResult.update({
    where: { id: resultId },
    data: { photo: '/uploads/inspection/' + filename },
  });

  revalidatePath(revalidate);
}

export async function uploadInspectionPhoto(resultId: string, iqcId: string, fd: FormData) {
  await savePhoto(resultId, fd, '/iqc/' + iqcId);
}

export async function uploadOQCInspectionPhoto(resultId: string, oqcId: string, fd: FormData) {
  await savePhoto(resultId, fd, '/oqc/' + oqcId);
}