'use client';

import { useMemo, useState } from 'react';
import { Label } from '@/components/ui/label';

type MaterialOption = {
  id: string;
  code: string;
  name: string;
  category: string;
  unit: string;
};

type TemplateOption = {
  id: string;
  name: string;
  materialId: string | null;
  materialName: string | null;
};

type Props = {
  materials: MaterialOption[];
  templates: TemplateOption[];
  templateEmptyLabel?: string;
};

export function InspectionTemplateSelect({
  materials,
  templates,
  templateEmptyLabel = '不使用模板',
}: Props) {
  const [materialId, setMaterialId] = useState('');
  const [templateId, setTemplateId] = useState('');

  const selectedMaterial = materials.find(function(material) {
    return material.id === materialId;
  });

  const availableTemplates = useMemo(function() {
    return templates.filter(function(template) {
      return !template.materialId || template.materialId === materialId;
    });
  }, [materialId, templates]);

  function handleMaterialChange(nextMaterialId: string) {
    setMaterialId(nextMaterialId);
    const stillAvailable = templates.some(function(template) {
      return template.id === templateId && (!template.materialId || template.materialId === nextMaterialId);
    });
    if (!stillAvailable) setTemplateId('');
  }

  return (
    <>
      <div>
        <Label>物料</Label>
        <select
          name="materialId"
          className="w-full rounded-md border p-2"
          required
          value={materialId}
          onChange={function(event) { handleMaterialChange(event.target.value); }}
        >
          <option value="">请选择物料</option>
          {materials.map(function(material) {
            return (
              <option key={material.id} value={material.id}>
                {material.name} ({material.code})
              </option>
            );
          })}
        </select>
        {selectedMaterial && (
          <div className="mt-1 text-xs text-gray-500">
            {selectedMaterial.category || '未分类'} / {selectedMaterial.unit || '未设置单位'}
          </div>
        )}
      </div>

      <div>
        <Label>检验模板</Label>
        <select
          name="templateId"
          className="w-full rounded-md border p-2"
          value={templateId}
          onChange={function(event) { setTemplateId(event.target.value); }}
        >
          <option value="">{templateEmptyLabel}</option>
          {availableTemplates.map(function(template) {
            return (
              <option key={template.id} value={template.id}>
                {template.name}{template.materialName ? ' - ' + template.materialName : ' - 通用模板'}
              </option>
            );
          })}
        </select>
        {materialId && availableTemplates.length === 0 && (
          <div className="mt-1 text-xs text-amber-600">当前物料暂无可用模板</div>
        )}
      </div>
    </>
  );
}
