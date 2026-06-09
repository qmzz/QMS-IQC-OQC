import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync('D:\\Percy\\codex\\qms-iqc-oqc\\prisma\\dev.db');

const columns = db.prepare('PRAGMA table_info(OQCOrder)').all();
const hasInspectLevel = columns.some(function (column: any) {
  return column.name === 'inspectLevel';
});

if (!hasInspectLevel) {
  db.exec("ALTER TABLE OQCOrder ADD COLUMN inspectLevel TEXT NOT NULL DEFAULT 'II'");
  console.log('Added inspectLevel column to OQCOrder');
} else {
  console.log('inspectLevel column already exists');
}

db.close();
console.log('Migration completed');
