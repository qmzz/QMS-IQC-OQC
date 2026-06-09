'use client';

import { useMemo, useState } from 'react';
import { Input } from '@/components/ui/input';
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

type FinishedBatchOption = {
  id: string;
  batchNo: string;
  salesNo: string;
  workOrderNo: string;
  productName: string;
  productSpec: string;
  quantity: number;
  materialId: string;
  materialName: string;
};

type Props = {
  materials: MaterialOption[];
  templates: TemplateOption[];
  batches: FinishedBatchOption[];
};

export function OQCSourceFields({ materials, templates, batches }: Props) {
  const [batchId, setBatchId] = useState('');
  const selectedBatch = batches.find(function(batch) {
    return batch.id === batchId;
  });
  const [manualMaterialId, setManualMaterialId] = useState('');
  const [templateId, setTemplateId] = useState('');
  const [productName, setProductName] = useState('');
  const [productSpec, setProductSpec] = useState('');
  const [salesNo, setSalesNo] = useState('');
  const [workOrderNo, setWorkOrderNo] = useState('');
  const [quantity, setQuantity] = useState('');

  const materialId = selectedBatch?.materialId || manualMaterialId;

  const selectedMaterial = materials.find(function(material) {
    return material.id === materialId;
  });

  const availableTemplates = useMemo(function() {
    return templates.filter(function(template) {
      return !template.materialId || template.materialId === materialId;
    });
  }, [materialId, templates]);

  function clearUnavailableTemplate(nextMaterialId: string) {
    const stillAvailable = templates.some(function(template) {
      return template.id === templateId && (!template.materialId || template.materialId === nextMaterialId);
    });
    if (!stillAvailable) setTemplateId('');
  }

  function handleBatchChange(nextBatchId: string) {
    setBatchId(nextBatchId);
    const batch = batches.find(function(item) {
      return item.id === nextBatchId;
    });
    if (batch) {
      setManualMaterialId(batch.materialId);
      setProductName(batch.productName);
      setProductSpec(batch.productSpec);
      setSalesNo(batch.salesNo);
      setWorkOrderNo(batch.workOrderNo);
      setQuantity(String(batch.quantity));
      clearUnavailableTemplate(batch.materialId);
    }
  }

  function handleMaterialChange(nextMaterialId: string) {
    setManualMaterialId(nextMaterialId);
    clearUnavailableTemplate(nextMaterialId);
  }

  return (
    <>
      <div className="col-span-2">
        <Label>完工待出货批次</Label>
        <select
          name="finishedBatchId"
          className="w-full rounded-md border p-2"
          value={batchId}
          onChange={function(event) { handleBatchChange(event.target.value); }}
        >
          <option value="">手动创建检验单</option>
          {batches.map(function(batch) {
            return (
              <option key={batch.id} value={batch.id}>
                {batch.batchNo} / {batch.productName} / {batch.quantity}
              </option>
            );
          })}
        </select>
      </div>

      <div>
        <Label>物料</Label>
        <select
          name="materialId"
          className="w-full rounded-md border p-2"
          required
          value={materialId}
          onChange={function(event) { handleMaterialChange(event.target.value); }}
          disabled={Boolean(selectedBatch)}
        >
          <option value="">请选择物料</option>
          {materials.map(function(material) {
            return <option key={material.id} value={material.id}>{material.name} ({material.code})</option>;
          })}
        </select>
        {selectedBatch && <input type="hidden" name="materialId" value={selectedBatch.materialId} />}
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
          <option value="">不使用模板</option>
          {availableTemplates.map(function(template) {
            return (
              <option key={template.id} value={template.id}>
                {template.name}{template.materialName ? ' - ' + template.materialName : ' - 通用模板'}
              </option>
            );
          })}
        </select>
      </div>

      <div>
        <Label>产品名称</Label>
        <Input name="productName" required value={productName} onChange={function(event) { setProductName(event.target.value); }} placeholder="如 48V 100Ah 电池模组" readOnly={Boolean(selectedBatch)} />
      </div>
      <div>
        <Label>产品规格</Label>
        <Input name="productSpec" value={productSpec} onChange={function(event) { setProductSpec(event.target.value); }} placeholder="如 48V 100Ah LiFePO4" readOnly={Boolean(selectedBatch)} />
      </div>
      <div>
        <Label>销售单号</Label>
        <Input name="salesNo" value={salesNo} onChange={function(event) { setSalesNo(event.target.value); }} placeholder="如 SO-2026-001" readOnly={Boolean(selectedBatch)} />
      </div>
      <div>
        <Label>工单号</Label>
        <Input name="workOrderNo" value={workOrderNo} onChange={function(event) { setWorkOrderNo(event.target.value); }} placeholder="如 WO-2026-001" readOnly={Boolean(selectedBatch)} />
      </div>
      <div>
        <Label>出货数量</Label>
        <Input name="quantity" type="number" required min="1" value={quantity} onChange={function(event) { setQuantity(event.target.value); }} placeholder="请输入批量" readOnly={Boolean(selectedBatch)} />
      </div>
    </>
  );
}
