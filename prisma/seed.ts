import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { calculateAQL } from '../src/lib/aql.js';

const prisma = new PrismaClient();

async function seed() {
  console.log('Seeding database...');

  // 1. Seed AQL sampling plans
  const aqlValues = [0.065, 0.10, 0.15, 0.25, 0.40, 0.65, 1.0, 1.5, 2.5, 4.0, 6.5];
  const batchRanges = [
    { min: 2, max: 8, code: '2' },
    { min: 9, max: 15, code: '3' },
    { min: 16, max: 25, code: '5' },
    { min: 26, max: 50, code: '8' },
    { min: 51, max: 90, code: '13' },
    { min: 91, max: 150, code: '20' },
    { min: 151, max: 280, code: '32' },
    { min: 281, max: 500, code: '50' },
    { min: 501, max: 1200, code: '80' },
    { min: 1201, max: 3200, code: '125' },
    { min: 3201, max: 10000, code: '200' },
    { min: 10001, max: 35000, code: '315' },
    { min: 35001, max: 150000, code: '500' },
    { min: 150001, max: 500000, code: '800' },
  ];

  for (const range of batchRanges) {
    for (const aqlVal of aqlValues) {
      const result = calculateAQL(range.max, aqlVal);
      if (result) {
        await prisma.samplingPlan.create({
          data: {
            batchMin: range.min,
            batchMax: range.max,
            inspectLevel: 'II',
            sampleSize: result.sampleSize,
            acceptNum: result.acceptNum,
            rejectNum: result.rejectNum,
            codeLetter: result.codeLetter,
          },
        });
      }
    }
  }
  console.log('AQL sampling plans seeded.');

  // 2. Seed materials
  const materials = await Promise.all([
    prisma.material.create({ data: { code: 'BAT-NCM-001', name: '三元锂电池电芯', spec: '3.7V 50Ah', unit: 'PCS', category: '电芯', inspectStd: 'GB/T 31484-2015' } }),
    prisma.material.create({ data: { code: 'BAT-LFP-001', name: '磷酸铁锂电池电芯', spec: '3.2V 100Ah', unit: 'PCS', category: '电芯', inspectStd: 'GB/T 31485-2015' } }),
    prisma.material.create({ data: { code: 'PCM-001', name: '电池保护板', spec: '4串 40A', unit: 'PCS', category: '保护板', inspectStd: '企业标准 Q/ABC 001' } }),
    prisma.material.create({ data: { code: 'SEP-001', name: '陶瓷隔膜', spec: '16um PE', unit: 'M', category: '隔膜', inspectStd: 'GB/T 36363-2018' } }),
    prisma.material.create({ data: { code: 'BMS-001', name: '电池管理系统', spec: '16S 48V', unit: 'PCS', category: 'BMS', inspectStd: '企业标准 Q/ABC 002' } }),
  ]);
  console.log('Materials seeded: ' + materials.length);

  // 3. Seed suppliers
  const suppliers = await Promise.all([
    prisma.supplier.create({ data: { code: 'SUP-001', name: '宁德时代新能源', contact: '张经理', phone: '13800001111', email: 'zhang@catl.com', address: '福建省宁德市', rating: 4.8 } }),
    prisma.supplier.create({ data: { code: 'SUP-002', name: '比亚迪电池', contact: '李经理', phone: '13800002222', email: 'li@byd.com', address: '广东省深圳市', rating: 4.5 } }),
    prisma.supplier.create({ data: { code: 'SUP-003', name: '国轩高科', contact: '王经理', phone: '13800003333', email: 'wang@gotion.com', address: '安徽省合肥市', rating: 4.2 } }),
    prisma.supplier.create({ data: { code: 'SUP-004', name: '亿纬锂能', contact: '赵经理', phone: '13800004444', email: 'zhao@eve.com', address: '广东省惠州市', rating: 4.0 } }),
  ]);
  console.log('Suppliers seeded: ' + suppliers.length);

  // 4. Seed inspection templates with items
  const t1 = await prisma.inspectionTemplate.create({
    data: {
      name: '电芯来料检验模板', category: '电芯',
      description: '适用于三元锂和磷酸铁锂电芯的来料检验',
      materialId: materials[0].id,
      items: {
        create: [
          { name: '外观检查', standard: '无变形、无漏液、无锈蚀', tolerance: '', method: '目视检查', isKey: true, sortOrder: 1 },
          { name: '尺寸-长度', standard: '148.0mm', tolerance: '+/-0.5mm', method: '卡尺测量', isKey: false, sortOrder: 2 },
          { name: '尺寸-宽度', standard: '91.0mm', tolerance: '+/-0.5mm', method: '卡尺测量', isKey: false, sortOrder: 3 },
          { name: '尺寸-厚度', standard: '26.5mm', tolerance: '+/-0.3mm', method: '卡尺测量', isKey: false, sortOrder: 4 },
          { name: '开路电压', standard: '3.7V', tolerance: '+/-0.05V', method: '万用表测量', isKey: true, sortOrder: 5 },
          { name: '内阻', standard: '≤2.0mΩ', tolerance: '', method: '内阻测试仪', isKey: true, sortOrder: 6 },
          { name: '重量', standard: '850g', tolerance: '+/-10g', method: '电子秤', isKey: false, sortOrder: 7 },
          { name: '标识标签', standard: '信息完整清晰', tolerance: '', method: '目视检查', isKey: false, sortOrder: 8 },
        ],
      },
    },
  });

  const t2 = await prisma.inspectionTemplate.create({
    data: {
      name: '保护板来料检验模板', category: '保护板',
      description: '电池保护板来料检验方案',
      materialId: materials[2].id,
      items: {
        create: [
          { name: '外观检查', standard: '无划伤、无虚焊', tolerance: '', method: '目视检查', isKey: true, sortOrder: 1 },
          { name: '过充保护电压', standard: '4.25V', tolerance: '+/-0.025V', method: '测试仪', isKey: true, sortOrder: 2 },
          { name: '过放保护电压', standard: '2.7V', tolerance: '+/-0.1V', method: '测试仪', isKey: true, sortOrder: 3 },
          { name: '过流保护', standard: '40A', tolerance: '+/-2A', method: '大电流测试', isKey: true, sortOrder: 4 },
          { name: '静态功耗', standard: '≤15uA', tolerance: '', method: '微安表', isKey: false, sortOrder: 5 },
        ],
      },
    },
  });

  const t3 = await prisma.inspectionTemplate.create({
    data: {
      name: 'BMS来料检验模板', category: 'BMS',
      description: '电池管理系统来料检验方案',
      materialId: materials[4].id,
      items: {
        create: [
          { name: '外观检查', standard: '无损伤、标识清晰', tolerance: '', method: '目视检查', isKey: false, sortOrder: 1 },
          { name: '通信功能', standard: 'CAN通信正常', tolerance: '', method: 'CAN分析仪', isKey: true, sortOrder: 2 },
          { name: '电压采集精度', standard: '±5mV', tolerance: '', method: '标准源校准', isKey: true, sortOrder: 3 },
          { name: '温度采集精度', standard: '±2℃', tolerance: '', method: '恒温槽校准', isKey: true, sortOrder: 4 },
          { name: '均衡功能', standard: '均衡电流50mA', tolerance: '+/-10mA', method: '测试仪', isKey: false, sortOrder: 5 },
        ],
      },
    },
  });
  console.log('Templates seeded.');

  // 5. Seed sample IQC orders
  const templates = [t1, t2, t3];
  for (let i = 0; i < 5; i++) {
    const status = i < 2 ? 'passed' : i < 4 ? 'failed' : 'pending';
    const mat = materials[i % materials.length];
    const sup = suppliers[i % suppliers.length];
    const tpl = templates[i % templates.length];
    const qty = 500 + i * 200;
    const aql = calculateAQL(qty, 1.0);

    const order = await prisma.iQCOrder.create({
      data: {
        orderNo: 'IQC2026060' + (i + 1).toString().padStart(3, '0'),
        purchaseNo: 'PO-2026-' + (100 + i),
        batchNo: 'B' + (20260600 + i),
        quantity: qty,
        sampleSize: aql ? aql.sampleSize : 0,
        aqlValue: 1.0,
        acceptNum: aql ? aql.acceptNum : 0,
        rejectNum: aql ? aql.rejectNum : 0,
        status: status,
        conclusion: status === 'passed' ? '允收' : status === 'failed' ? '拒收' : '',
        defectCount: status === 'failed' ? 3 : 0,
        inspector: status !== 'pending' ? 'IQC-001 王检验员' : '',
        inspectDate: status !== 'pending' ? new Date(2026, 5, 1 + i) : null,
        materialId: mat.id,
        supplierId: sup.id,
        templateId: tpl.id,
      },
    });

    const items = await prisma.inspectionItem.findMany({
      where: { templateId: tpl.id },
      orderBy: { sortOrder: 'asc' },
    });
    let idx = 0;
    for (const item of items) {
      const isFailedItem = status === 'failed' && idx === 0;
      await prisma.inspectionResult.create({
        data: {
          itemId: item.id,
          iqcId: order.id,
          measuredVal: isFailedItem ? '超出公差范围' : item.standard,
          isPass: !isFailedItem,
          remark: isFailedItem ? '外观不良' : '',
        },
      });
      idx++;
    }

    if (status === 'failed') {
      await prisma.defectRecord.create({
        data: {
          iqcId: order.id,
          defectType: '外观不良',
          description: '电芯表面存在划伤和凹坑',
          quantity: 3,
          disposition: i === 2 ? 'return' : 'pending',
          dispositionStatus: i === 2 ? 'approved' : 'pending',
          approvedBy: i === 2 ? '质量经理 李四' : '',
          approvedAt: i === 2 ? new Date() : null,
        },
      });
    }
  }
  console.log('IQC orders seeded.');
  console.log('Seed completed!');
}

seed()
  .catch(function(e) { console.error(e); process.exit(1); })
  .finally(function() { prisma.$disconnect(); });