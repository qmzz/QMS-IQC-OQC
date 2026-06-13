'use server';
import { writeFile, mkdir, unlink } from 'fs/promises';
import { join } from 'path';
import { randomBytes } from 'crypto';
import { revalidatePath } from 'next/cache';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

// Magic bytes for file type verification
const MAGIC_BYTES: Record<string, Buffer[]> = {
  'image/jpeg': [Buffer.from([0xFF, 0xD8, 0xFF])],
  'image/png': [Buffer.from([0x89, 0x50, 0x4E, 0x47])],
  'image/gif': [Buffer.from([0x47, 0x49, 0x46])],
  'image/webp': [Buffer.from([0x52, 0x49, 0x46, 0x46])],
};

function verifyMagicBytes(buffer: Buffer, mimeType: string): boolean {
  const signatures = MAGIC_BYTES[mimeType];
  if (!signatures) return false;
  return signatures.some(sig => buffer.subarray(0, sig.length).equals(sig));
}

async function savePhoto(resultId: string, fd: FormData, revalidate: string) {
  const file = fd.get('photo') as File;
  if (!file || file.size === 0) return;

  // Validate file type
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error('\u4e0d\u652f\u6301\u7684\u6587\u4ef6\u7c7b\u578b\uff0c\u4ec5\u5141\u8bb8 JPG/PNG/WebP/GIF');
  }
  
  // Validate file size
  if (file.size > MAX_FILE_SIZE) {
    throw new Error('\u6587\u4ef6\u5927\u5c0f\u8d85\u8fc7 5MB \u9650\u5236');
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  // Verify magic bytes match declared MIME type
  if (!verifyMagicBytes(buffer, file.type)) {
    throw new Error('\u6587\u4ef6\u5934\u4e0e\u58f0\u660e\u7684\u7c7b\u578b\u4e0d\u5339\u914d');
  }

  const uploadDir = join(process.cwd(), 'public', 'uploads', 'inspection');
  await mkdir(uploadDir, { recursive: true });

  // Generate random filename to prevent path traversal
  const ext = file.name.split('.').pop()?.replace(/[^a-zA-Z0-9]/g, '') || 'jpg';
  const randomName = randomBytes(16).toString('hex');
  const filename = randomName + '.' + ext;
  const filepath = join(uploadDir, filename);

  await writeFile(filepath, buffer);

  // Delete old photo before saving new one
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
