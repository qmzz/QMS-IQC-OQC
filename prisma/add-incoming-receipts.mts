import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync('D:\\Percy\\codex\\qms-iqc-oqc\\prisma\\dev.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS "IncomingReceipt" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "receiptNo" TEXT NOT NULL,
    "purchaseNo" TEXT NOT NULL DEFAULT '',
    "batchNo" TEXT NOT NULL DEFAULT '',
    "quantity" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "receivedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "materialId" TEXT NOT NULL,
    "supplierId" TEXT NOT NULL,
    CONSTRAINT "IncomingReceipt_materialId_fkey" FOREIGN KEY ("materialId") REFERENCES "Material" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "IncomingReceipt_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Supplier" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
  );
`);

db.exec('CREATE UNIQUE INDEX IF NOT EXISTS "IncomingReceipt_receiptNo_key" ON "IncomingReceipt"("receiptNo");');
db.exec('CREATE INDEX IF NOT EXISTS "IncomingReceipt_status_receivedAt_idx" ON "IncomingReceipt"("status", "receivedAt");');

const iqcColumns = db.prepare('PRAGMA table_info(IQCOrder)').all();
const hasReceiptId = iqcColumns.some(function(column: any) {
  return column.name === 'receiptId';
});
if (!hasReceiptId) {
  db.exec('ALTER TABLE "IQCOrder" ADD COLUMN "receiptId" TEXT');
}
db.exec('CREATE UNIQUE INDEX IF NOT EXISTS "IQCOrder_receiptId_key" ON "IQCOrder"("receiptId");');

const materials = db.prepare('SELECT id, code FROM Material ORDER BY createdAt ASC LIMIT 3').all() as Array<{ id: string; code: string }>;
const suppliers = db.prepare('SELECT id, code FROM Supplier ORDER BY createdAt ASC LIMIT 3').all() as Array<{ id: string; code: string }>;
const existing = db.prepare('SELECT COUNT(*) AS count FROM IncomingReceipt').get() as { count: number };

if (existing.count === 0 && materials.length > 0 && suppliers.length > 0) {
  const insert = db.prepare(`
    INSERT INTO "IncomingReceipt" ("id", "receiptNo", "purchaseNo", "batchNo", "quantity", "status", "materialId", "supplierId", "receivedAt", "createdAt", "updatedAt")
    VALUES (?, ?, ?, ?, ?, 'pending', ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
  `);
  materials.forEach(function(material, index) {
    const supplier = suppliers[index % suppliers.length];
    const seq = String(index + 1).padStart(3, '0');
    insert.run(
      `receipt_${seq}`,
      `RCV-2026-${seq}`,
      `PO-2026-${seq}`,
      `B202606${String(index + 1).padStart(2, '0')}`,
      500 + index * 250,
      material.id,
      supplier.id,
    );
  });
  console.log('Seeded IncomingReceipt rows');
}

db.close();
console.log('IncomingReceipt migration completed');
