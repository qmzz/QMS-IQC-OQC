// Data dictionary constants for QMS dropdowns

export const UNITS = ['PCS', 'M', 'KG', 'L', '套', '组', '片', '个', '卷', '支'] as const;

export const MATERIAL_CATEGORIES = ['电芯', '保护板', '隔膜', 'BMS', '连接器', '外壳', '正极材料', '负极材料', '电解液', '其他'] as const;

export const INSPECTION_STANDARDS = [
  'GB/T 31484-2015', 'GB/T 31485-2015', 'GB/T 31467-2015',
  'GB/T 36363-2018', 'GB/T 36276-2023',
  '企业标准', '客户指定标准',
] as const;

export const INSPECTION_LEVELS = ['I', 'II', 'III'] as const;

export const AQL_VALUES = ['0.065', '0.10', '0.15', '0.25', '0.40', '0.65', '1.0', '1.5', '2.5', '4.0', '6.5'] as const;

export const TEMPLATE_CATEGORIES = ['电芯', '保护板', '隔膜', 'BMS', '成品模组', '结构件', '其他'] as const;

export const DEFECT_TYPES = [
  '外观不良', '尺寸超差', '性能不合格', '包装破损', '标识错误',
  '材质不良', '装配不良', '功能异常', '表面缺陷', '其他',
] as const;

export const DEFECT_DISPOSITION_TYPES = [
  { value: 'return', label: '退货' },
  { value: 'concession', label: '让步接收' },
  { value: 'special_admit', label: '特采' },
  { value: 'scrap', label: '报废' },
] as const;

export const DEFECT_DISPOSITION_STATUSES = [
  { value: 'pending', label: '待审批' },
  { value: 'approved', label: '已审批' },
] as const;

export const CAPA_TYPES = [
  { value: 'corrective', label: '纠正措施' },
  { value: 'preventive', label: '预防措施' },
] as const;

export const CAPA_PRIORITIES = [
  { value: 'high', label: '高' },
  { value: 'medium', label: '中' },
  { value: 'low', label: '低' },
] as const;

export const CAPA_SOURCES = ['IQC来料检验', 'OQC出货检验', '客户投诉', '内部审核', '过程检验', '其他'] as const;

export const INSPECTION_METHODS = ['目视检查', '卡尺测量', '万用表测量', '内阻测试仪', '电子秤', '高度尺', '测试仪', '其他'] as const;

export const INSPECTORS = ['张工', '李工', '王工', '赵工', '刘工'] as const;