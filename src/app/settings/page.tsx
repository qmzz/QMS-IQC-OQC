import { createDictionaryItem, deleteDictionaryItem, updateDictionaryItem } from '@/app/settings/actions';
import { FormErrorHandler } from '@/components/form-error-handler';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DICTIONARY_TYPES } from '@/lib/dictionaries';
import { prisma } from '@/lib/db';

function DictSection({
  title,
  type,
  items,
}: {
  title: string;
  type: string;
  items: Array<{ id: string; value: string; label: string; sortOrder: number; enabled: boolean }>;
}) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          {title}
          <Badge variant="outline" className="text-xs">{items.length} 项</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <form action={createDictionaryItem} className="grid grid-cols-[1fr_1fr_90px_auto] items-end gap-2">
          <input type="hidden" name="type" value={type} />
          <div>
            <Label className="text-xs">字典值</Label>
            <Input name="value" className="h-8" placeholder="用于保存" required />
          </div>
          <div>
            <Label className="text-xs">显示名称</Label>
            <Input name="label" className="h-8" placeholder="默认同字典值" />
          </div>
          <div>
            <Label className="text-xs">排序</Label>
            <Input name="sortOrder" type="number" className="h-8" defaultValue={items.length + 1} />
          </div>
          <Button type="submit" size="sm" className="h-8">新增</Button>
        </form>

        <div className="space-y-2">
          {items.map(function(item) {
            return (
              <div key={item.id} className="grid grid-cols-[1fr_1fr_90px_70px_auto_auto] items-end gap-2 rounded-md border p-2">
                <form id={'dict-' + item.id} action={updateDictionaryItem.bind(null, item.id)} className="contents">
                  <div>
                    <Label className="text-xs">字典值</Label>
                    <Input name="value" className="h-8" defaultValue={item.value} required />
                  </div>
                  <div>
                    <Label className="text-xs">显示名称</Label>
                    <Input name="label" className="h-8" defaultValue={item.label} />
                  </div>
                  <div>
                    <Label className="text-xs">排序</Label>
                    <Input name="sortOrder" type="number" className="h-8" defaultValue={item.sortOrder} />
                  </div>
                  <label className="flex h-8 items-center gap-2 text-sm">
                    <input name="enabled" type="checkbox" defaultChecked={item.enabled} />
                    启用
                  </label>
                </form>
                <Button type="submit" form={'dict-' + item.id} size="sm" variant="outline" className="h-8">保存</Button>
                <form action={deleteDictionaryItem.bind(null, item.id)}>
                  <Button type="submit" size="sm" variant="ghost" className="h-8 text-red-600">删除</Button>
                </form>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

export default async function SettingsPage() {
  const dictionaryItems = await prisma.dictionaryItem.findMany({
    orderBy: [{ type: 'asc' }, { sortOrder: 'asc' }, { label: 'asc' }],
  });

  return (
    <div className="space-y-6">
      <FormErrorHandler />
      <div>
        <h1 className="text-2xl font-bold">数据字典</h1>
        <p className="mt-1 text-sm text-gray-500">维护系统下拉选项。已启用的字典项会同步进入对应业务表单。</p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {DICTIONARY_TYPES.map(function(section) {
          const items = dictionaryItems.filter(function(item) {
            return item.type === section.type;
          });
          return <DictSection key={section.type} title={section.label} type={section.type} items={items} />;
        })}
      </div>
    </div>
  );
}
