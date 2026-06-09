import { DatabaseSync } from 'node:sqlite';
import {
  AQL_VALUES,
  DEFECT_TYPES,
  INSPECTION_LEVELS,
  INSPECTION_METHODS,
  INSPECTION_STANDARDS,
  INSPECTORS,
  MATERIAL_CATEGORIES,
  TEMPLATE_CATEGORIES,
  UNITS,
} from '../src/lib/constants';

const db = new DatabaseSync('D:\\Percy\\codex\\qms-iqc-oqc\\prisma\\dev.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS "DictionaryItem" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "type" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);

db.exec('CREATE UNIQUE INDEX IF NOT EXISTS "DictionaryItem_type_value_key" ON "DictionaryItem"("type", "value");');
db.exec('CREATE INDEX IF NOT EXISTS "DictionaryItem_type_enabled_sortOrder_idx" ON "DictionaryItem"("type", "enabled", "sortOrder");');

const sections = [
  ['unit', UNITS],
  ['material_category', MATERIAL_CATEGORIES],
  ['inspection_standard', INSPECTION_STANDARDS],
  ['template_category', TEMPLATE_CATEGORIES],
  ['defect_type', DEFECT_TYPES],
  ['inspection_method', INSPECTION_METHODS],
  ['inspector', INSPECTORS],
  ['aql_value', AQL_VALUES],
  ['inspection_level', INSPECTION_LEVELS],
] as const;

const insert = db.prepare(`
  INSERT OR IGNORE INTO "DictionaryItem" ("id", "type", "value", "label", "sortOrder", "enabled", "createdAt", "updatedAt")
  VALUES (?, ?, ?, ?, ?, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
`);

for (const [type, values] of sections) {
  values.forEach(function(value, index) {
    insert.run(`${type}_${index}_${String(value).replace(/[^a-zA-Z0-9]/g, '_')}`, type, value, value, index + 1);
  });
}

db.close();
console.log('DictionaryItem migration completed');
