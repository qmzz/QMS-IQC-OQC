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
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

function DictSection({ title, items }: { title: string; items: readonly string[] }) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          {title}
          <Badge variant="outline" className="text-xs">{items.length} 项</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2">
          {items.map(function(item) {
            return <Badge key={item} variant="secondary" className="text-sm">{item}</Badge>;
          })}
        </div>
      </CardContent>
    </Card>
  );
}

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">数据字典</h1>
        <p className="mt-1 text-sm text-gray-500">系统下拉选项统一从字典维护，新增业务字典后各表单同步引用。</p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <DictSection title="计量单位" items={UNITS} />
        <DictSection title="物料分类" items={MATERIAL_CATEGORIES} />
        <DictSection title="检验标准" items={INSPECTION_STANDARDS} />
        <DictSection title="模板分类" items={TEMPLATE_CATEGORIES} />
        <DictSection title="缺陷类型" items={DEFECT_TYPES} />
        <DictSection title="检验方法" items={INSPECTION_METHODS} />
        <DictSection title="检验员" items={INSPECTORS} />
        <DictSection title="AQL 值" items={AQL_VALUES} />
        <DictSection title="检验水平" items={INSPECTION_LEVELS} />
      </div>
    </div>
  );
}
