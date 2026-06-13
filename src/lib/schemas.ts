import { z } from 'zod';

// Material validation
export const materialSchema = z.object({
  code: z.string().min(1, '物料编码不能为空').max(50),
  name: z.string().min(1, '物料名称不能为空').max(100),
  spec: z.string().max(200).optional().default(''),
  unit: z.string().max(20).optional().default(''),
  category: z.string().max(50).optional().default(''),
  inspectStd: z.string().max(200).optional().default(''),
});

// Supplier validation
export const supplierSchema = z.object({
  code: z.string().min(1, '供应商编码不能为空').max(50),
  name: z.string().min(1, '供应商名称不能为空').max(100),
  contact: z.string().max(50).optional().default(''),
  phone: z.string().max(20).optional().default(''),
  email: z.string().email('邮箱格式不正确').optional().or(z.literal('')).default(''),
  address: z.string().max(200).optional().default(''),
});

// Inspection template validation
export const templateSchema = z.object({
  name: z.string().min(1, '模板名称不能为空').max(100),
  category: z.string().max(50).optional().default(''),
  description: z.string().max(500).optional().default(''),
  materialId: z.string().optional().nullable(),
});

// Inspection item validation
export const inspectionItemSchema = z.object({
  name: z.string().min(1, '检验项名称不能为空').max(100),
  standard: z.string().max(200).optional().default(''),
  tolerance: z.string().max(100).optional().default(''),
  method: z.string().max(100).optional().default(''),
  isKey: z.boolean().optional().default(false),
  sortOrder: z.number().int().min(0).optional().default(0),
});

// IQC Order validation
export const iqcOrderSchema = z.object({
  materialId: z.string().min(1, '请选择物料'),
  supplierId: z.string().min(1, '请选择供应商'),
  templateId: z.string().optional().nullable(),
  quantity: z.number().int().min(1, '数量必须大于0'),
  aqlValue: z.number().min(0.01).max(100),
  inspectLevel: z.enum(['I', 'II', 'III']),
  purchaseNo: z.string().max(50).optional().default(''),
  batchNo: z.string().max(50).optional().default(''),
  receiptId: z.string().optional().nullable(),
});

// OQC Order validation
export const oqcOrderSchema = z.object({
  materialId: z.string().min(1, '请选择物料'),
  templateId: z.string().optional().nullable(),
  quantity: z.number().int().min(1, '数量必须大于0'),
  aqlValue: z.number().min(0.01).max(100),
  inspectLevel: z.enum(['I', 'II', 'III']),
  salesNo: z.string().max(50).optional().default(''),
  workOrderNo: z.string().max(50).optional().default(''),
  productName: z.string().min(1, '产品名称不能为空').max(100),
  productSpec: z.string().max(200).optional().default(''),
  finishedBatchId: z.string().optional().nullable(),
});

// Inspection result validation
export const inspectionResultSchema = z.object({
  measuredVal: z.string().max(100).optional().default(''),
  isPass: z.boolean(),
  remark: z.string().max(500).optional().default(''),
});

// Defect record validation
export const defectRecordSchema = z.object({
  defectType: z.string().min(1, '请选择缺陷类型'),
  description: z.string().max(500).optional().default(''),
  quantity: z.number().int().min(1, '数量必须大于0'),
});

// CAPA validation
export const capaSchema = z.object({
  title: z.string().min(1, 'CAPA标题不能为空').max(200),
  type: z.enum(['corrective', 'preventive']),
  source: z.string().max(100).optional().default(''),
  sourceRef: z.string().max(100).optional().default(''),
  description: z.string().max(2000).optional().default(''),
  responsiblePerson: z.string().max(50).optional().default(''),
  dueDate: z.string().optional().nullable(),
  priority: z.enum(['high', 'medium', 'low']),
});

// Disposition validation
export const dispositionSchema = z.object({
  disposition: z.enum(['return', 'concession', 'special_admit', 'scrap']),
  approvedBy: z.string().min(1, '审批人不能为空').max(50),
  remark: z.string().max(500).optional().default(''),
});

// Incoming receipt validation
export const incomingReceiptSchema = z.object({
  receiptNo: z.string().min(1, '收料单号不能为空').max(50),
  purchaseNo: z.string().max(50).optional().default(''),
  batchNo: z.string().max(50).optional().default(''),
  materialId: z.string().min(1, '请选择物料'),
  supplierId: z.string().min(1, '请选择供应商'),
  quantity: z.number().int().min(1, '数量必须大于0'),
});

// Finished goods batch validation
export const finishedGoodsBatchSchema = z.object({
  batchNo: z.string().min(1, '完工批次号不能为空').max(50),
  salesNo: z.string().max(50).optional().default(''),
  workOrderNo: z.string().max(50).optional().default(''),
  productName: z.string().min(1, '产品名称不能为空').max(100),
  productSpec: z.string().max(200).optional().default(''),
  materialId: z.string().min(1, '请选择物料'),
  quantity: z.number().int().min(1, '数量必须大于0'),
});

// Helper to parse FormData with zod
export function parseFormData<T>(fd: FormData, schema: z.ZodSchema<T>): { success: true; data: T } | { success: false; error: string } {
  const data: Record<string, unknown> = {};
  for (const [key, value] of fd.entries()) {
    if (value === 'on') data[key] = true;
    else if (value === '' || value === null) data[key] = undefined;
    else if (!isNaN(Number(value)) && value !== '') data[key] = Number(value);
    else data[key] = value;
  }
  
  const result = schema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data };
  }
  const errors = result.error.issues.map(e => e.message).join('; ');
  return { success: false, error: errors };
}
