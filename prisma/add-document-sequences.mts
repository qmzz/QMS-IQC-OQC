import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync('D:\\Percy\\codex\\qms-iqc-oqc\\prisma\\dev.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS "DocumentSequence" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "type" TEXT NOT NULL,
    "currentDate" TEXT NOT NULL,
    "currentSeq" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);

db.exec('CREATE UNIQUE INDEX IF NOT EXISTS "DocumentSequence_type_key" ON "DocumentSequence"("type");');

db.close();
console.log('DocumentSequence migration completed');
