import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync('D:\\Percy\\codex\\qms-iqc-oqc\\prisma\\dev.db');

// Check if oqcId column already exists
const columns = db.prepare("PRAGMA table_info(DefectRecord)").all();
const hasOqcId = columns.some(function(c: any) { return c.name === 'oqcId'; });

if (!hasOqcId) {
  db.exec("ALTER TABLE DefectRecord ADD COLUMN oqcId TEXT REFERENCES OQCOrder(id) ON DELETE CASCADE");
  console.log('Added oqcId column to DefectRecord');
} else {
  console.log('oqcId column already exists');
}

db.close();
console.log('Migration completed!');