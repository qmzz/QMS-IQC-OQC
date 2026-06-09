'use server';

import { DICTIONARY_TYPES, type DictionaryType } from '@/lib/dictionaries';
import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

function isDictionaryType(type: string): type is DictionaryType {
  return DICTIONARY_TYPES.some(function(item) {
    return item.type === type;
  });
}

function fail(message: string): never {
  redirect('/settings?error=' + encodeURIComponent(message));
}

export async function createDictionaryItem(fd: FormData) {
  const type = String(fd.get('type') || '');
  const value = String(fd.get('value') || '').trim();
  const label = String(fd.get('label') || '').trim() || value;
  const sortOrder = Number(fd.get('sortOrder') || 0);

  if (!isDictionaryType(type)) fail('字典类型无效');
  if (!value) fail('字典值不能为空');

  try {
    await prisma.dictionaryItem.create({
      data: { type, value, label, sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0 },
    });
  } catch {
    fail('字典值已存在');
  }

  revalidatePath('/settings');
}

export async function updateDictionaryItem(id: string, fd: FormData) {
  const value = String(fd.get('value') || '').trim();
  const label = String(fd.get('label') || '').trim() || value;
  const sortOrder = Number(fd.get('sortOrder') || 0);
  const enabled = fd.get('enabled') === 'on';

  if (!value) fail('字典值不能为空');

  try {
    await prisma.dictionaryItem.update({
      where: { id },
      data: { value, label, sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0, enabled },
    });
  } catch {
    fail('字典值已存在或记录不存在');
  }

  revalidatePath('/settings');
}

export async function deleteDictionaryItem(id: string) {
  await prisma.dictionaryItem.delete({ where: { id } });
  revalidatePath('/settings');
}
