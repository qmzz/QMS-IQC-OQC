import { UNITS, MATERIAL_CATEGORIES, INSPECTION_STANDARDS, TEMPLATE_CATEGORIES, DEFECT_TYPES, INSPECTION_METHODS, INSPECTORS, AQL_VALUES, INSPECTION_LEVELS } from '@/lib/constants';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

function DictSection({ title, items }: { title: string; items: readonly string[] }) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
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
      <h1 className="text-2xl font-bold">数据字典</h1>
      <p className="text-sm text-gray-500">系统内置的下拉选项数据，修改请联系管理员更新 constants.ts 文件。</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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