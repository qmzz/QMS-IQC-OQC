'use server';
import { prisma } from '@/lib/db';
import { randomUUID } from 'crypto';

export async function logAudit({
  action,
  entityType,
  entityId,
  entityName = '',
  operator = 'system',
  detail = '',
}: {
  action: string;
  entityType: string;
  entityId: string;
  entityName?: string;
  operator?: string;
  detail?: string;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        id: randomUUID(),
        action,
        entityType,
        entityId,
        entityName,
        operator,
        detail,
      },
    });
  } catch (e) {
    console.error('Failed to write audit log:', e);
  }
}