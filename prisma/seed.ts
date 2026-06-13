import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Create default users
  const adminPassword = await bcrypt.hash('admin123', 10);
  const iqcPassword = await bcrypt.hash('iqc123', 10);
  const oqcPassword = await bcrypt.hash('oqc123', 10);
  const viewerPassword = await bcrypt.hash('viewer123', 10);

  const users = [
    { email: 'admin@qms.com', name: 'Admin', role: 'admin', passwordHash: adminPassword },
    { email: 'iqc@qms.com', name: 'IQC Inspector', role: 'iqc_inspector', passwordHash: iqcPassword },
    { email: 'oqc@qms.com', name: 'OQC Inspector', role: 'oqc_inspector', passwordHash: oqcPassword },
    { email: 'viewer@qms.com', name: 'Viewer', role: 'viewer', passwordHash: viewerPassword },
  ];

  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {},
      create: user,
    });
  }

  // Seed dictionary items
  const units = ['pcs', 'kg', 'm', 'mm', 'L', 'set', 'roll', 'box'];
  const categories = ['\u7535\u82af', '\u5916\u58f3', '\u7535\u6c60', '\u539f\u6599', '\u8f85\u6599', '\u5305\u88c5'];
  const methods = ['\u76ee\u89c6', '\u5c3a\u5bf8\u6d4b\u91cf', '\u7535\u6d4b', '\u79f0\u91cd', '\u62bd\u68c0\u6d4b\u8bd5', '\u529f\u80fd\u6d4b\u8bd5'];
  const defectTypes = ['\u5916\u89c2\u7f3a\u9677', '\u5c3a\u5bf8\u4e0d\u7b26', '\u6027\u80fd\u4e0d\u8fbe\u6807', '\u529f\u80fd\u5f02\u5e38', '\u6807\u8bc6\u9519\u8bef', '\u5305\u88c5\u7834\u635f'];

  for (const type of ['unit', 'material_category', 'inspection_method', 'defect_type']) {
    const values = type === 'unit' ? units : type === 'material_category' ? categories : type === 'inspection_method' ? methods : defectTypes;
    for (let i = 0; i < values.length; i++) {
      await prisma.dictionaryItem.upsert({
        where: { type_value: { type, value: values[i] } },
        update: {},
        create: { type, value: values[i], label: values[i], sortOrder: i },
      });
    }
  }

  console.log('Seed completed');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
