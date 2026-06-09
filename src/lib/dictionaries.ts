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
} from '@/lib/constants';
import { prisma } from '@/lib/db';

export const DICTIONARY_TYPES = [
  { type: 'unit', label: '计量单位', fallback: UNITS },
  { type: 'material_category', label: '物料分类', fallback: MATERIAL_CATEGORIES },
  { type: 'inspection_standard', label: '检验标准', fallback: INSPECTION_STANDARDS },
  { type: 'template_category', label: '模板分类', fallback: TEMPLATE_CATEGORIES },
  { type: 'defect_type', label: '缺陷类型', fallback: DEFECT_TYPES },
  { type: 'inspection_method', label: '检验方法', fallback: INSPECTION_METHODS },
  { type: 'inspector', label: '检验员', fallback: INSPECTORS },
  { type: 'aql_value', label: 'AQL 值', fallback: AQL_VALUES },
  { type: 'inspection_level', label: '检验水平', fallback: INSPECTION_LEVELS },
] as const;

export type DictionaryType = typeof DICTIONARY_TYPES[number]['type'];

export type DictionaryOption = {
  value: string;
  label: string;
};

export async function getDictionaryOptions(type: DictionaryType): Promise<DictionaryOption[]> {
  const items = await prisma.dictionaryItem.findMany({
    where: { type, enabled: true },
    orderBy: [{ sortOrder: 'asc' }, { label: 'asc' }],
  });
  if (items.length > 0) {
    return items.map(function(item) {
      return { value: item.value, label: item.label };
    });
  }

  const config = DICTIONARY_TYPES.find(function(item) {
    return item.type === type;
  });
  return (config?.fallback || []).map(function(value) {
    return { value, label: value };
  });
}
