import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync('D:\\Percy\\codex\\qms-iqc-oqc\\prisma\\dev.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS "FinishedGoodsBatch" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "batchNo" TEXT NOT NULL,
    "salesNo" TEXT NOT NULL DEFAULT '',
    "workOrderNo" TEXT NOT NULL DEFAULT '',
    "productName" TEXT NOT NULL DEFAULT '',
    "productSpec" TEXT NOT NULL DEFAULT '',
    "quantity" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "completedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "materialId" TEXT NOT NULL,
    CONSTRAINT "FinishedGoodsBatch_materialId_fkey" FOREIGN KEY ("materialId") REFERENCES "Material" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
  );
`);

db.exec('CREATE UNIQUE INDEX IF NOT EXISTS "FinishedGoodsBatch_batchNo_key" ON "FinishedGoodsBatch"("batchNo");');
db.exec('CREATE INDEX IF NOT EXISTS "FinishedGoodsBatch_status_completedAt_idx" ON "FinishedGoodsBatch"("status", "completedAt");');

const oqcColumns = db.prepare('PRAGMA table_info(OQCOrder)').all();
const hasFinishedBatchId = oqcColumns.some(function(column: any) {
  return column.name === 'finishedBatchId';
});
if (!hasFinishedBatchId) {
  db.exec('ALTER TABLE "OQCOrder" ADD COLUMN "finishedBatchId" TEXT');
}
db.exec('CREATE UNIQUE INDEX IF NOT EXISTS "OQCOrder_finishedBatchId_key" ON "OQCOrder"("finishedBatchId");');

const materials = db.prepare('SELECT id, name, spec FROM Material ORDER BY createdAt ASC LIMIT 3').all() as Array<{ id: string; name: string; spec: string }>;
const existing = db.prepare('SELECT COUNT(*) AS count FROM FinishedGoodsBatch').get() as { count: number };

if (existing.count === 0 && materials.length > 0) {
  const insert = db.prepare(`
    INSERT INTO "FinishedGoodsBatch" ("id", "batchNo", "salesNo", "workOrderNo", "productName", "productSpec", "quantity", "status", "materialId", "completedAt", "createdAt", "updatedAt")
    VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
  `);
  materials.forEach(function(material, index) {
    const seq = String(index + 1).padStart(3, '0');
    insert.run(
      `finished_${seq}`,
      `FG-2026-${seq}`,
      `SO-2026-${seq}`,
      `WO-2026-${seq}`,
      `${material.name} 成品批`,
      material.spec || '标准规格',
      120 + index * 60,
      material.id,
    );
  });
  console.log('Seeded FinishedGoodsBatch rows');
}

db.close();
console.log('FinishedGoodsBatch migration completed');
