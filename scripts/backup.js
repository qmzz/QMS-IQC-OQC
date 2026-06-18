#!/usr/bin/env node
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'prisma', 'dev.db');
const backupDir = path.join(__dirname, '..', 'backups');

if (!fs.existsSync(backupDir)) {
  fs.mkdirSync(backupDir, { recursive: true });
}

const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
const backupPath = path.join(backupDir, 'backup-' + timestamp + '.db');

try {
  fs.copyFileSync(dbPath, backupPath);
  console.log('Backup created: ' + backupPath);
  
  // Keep only last 30 backups
  const backups = fs.readdirSync(backupDir)
    .filter(f => f.endsWith('.db'))
    .sort()
    .reverse();
  
  if (backups.length > 30) {
    backups.slice(30).forEach(f => {
      fs.unlinkSync(path.join(backupDir, f));
      console.log('Removed old backup: ' + f);
    });
  }
} catch (err) {
  console.error('Backup failed:', err.message);
  process.exit(1);
}
