import { DatabaseSync } from 'node:sqlite';
const db = new DatabaseSync('D:\\Percy\\codex\\qms-iqc-oqc\\prisma\\dev.db');
const columns = db.prepare("PRAGMA table_info(AuditLog)").all();
if (columns.length === 0) {
  db.exec("CREATE TABLE AuditLog (id TEXT PRIMARY KEY, action TEXT NOT NULL, entityType TEXT NOT NULL, entityId TEXT NOT NULL, entityName TEXT DEFAULT '', operator TEXT DEFAULT 'system', detail TEXT DEFAULT '', createdAt DATETIME DEFAULT CURRENT_TIMESTAMP)");
  console.log('Created AuditLog table');
} else {
  console.log('AuditLog table already exists');
}
db.close();
console.log('Done');