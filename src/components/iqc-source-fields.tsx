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

type SupplierOption = {
  id: string;
  code: string;
  name: string;
};

type TemplateOption = {
  id: string;
  name: string;
  materialId: string | null;
  materialName: string | null;
};

type ReceiptOption = {
  id: string;
  receiptNo: string;
  purchaseNo: string;
  batchNo: string;
  quantity: number;
  materialId: string;
  supplierId: string;
  materialName: string;
  supplierName: string;
};

type Props = {
  materials: MaterialOption[];
  suppliers: SupplierOption[];
  templates: TemplateOption[];
  receipts: ReceiptOption[];
};

export function IQCSourceFields({ materials, suppliers, templates, receipts }: Props) {
  const [receiptId, setReceiptId] = useState('');
  const selectedReceipt = receipts.find(function(receipt) {
    return receipt.id === receiptId;
  });
  const [manualMaterialId, setManualMaterialId] = useState('');
  const [manualSupplierId, setManualSupplierId] = useState('');
  const [templateId, setTemplateId] = useState('');
  const [purchaseNo, setPurchaseNo] = useState('');
  const [batchNo, setBatchNo] = useState('');
  const [quantity, setQuantity] = useState('');

  const materialId = selectedReceipt?.materialId || manualMaterialId;
  const supplierId = selectedReceipt?.supplierId || manualSupplierId;

  const selectedMaterial = materials.find(function(material) {
    return material.id === materialId;
  });

  const availableTemplates = useMemo(function() {
    return templates.filter(function(template) {
      return !template.materialId || template.materialId === materialId;
    });
  }, [materialId, templates]);

  function handleReceiptChange(nextReceiptId: string) {
    setReceiptId(nextReceiptId);
    const receipt = receipts.find(function(item) {
      return item.id === nextReceiptId;
    });
    if (receipt) {
      setManualMaterialId(receipt.materialId);
      setManualSupplierId(receipt.supplierId);
      setPurchaseNo(receipt.purchaseNo);
      setBatchNo(receipt.batchNo);
      setQuantity(String(receipt.quantity));
      const stillAvailable = templates.some(function(template) {
        return template.id === templateId && (!template.materialId || template.materialId === receipt.materialId);
      });
      if (!stillAvailable) setTemplateId('');
    }
  }

  function handleMaterialChange(nextMaterialId: string) {
    setManualMaterialId(nextMaterialId);
    const stillAvailable = templates.some(function(template) {
      return template.id === templateId && (!template.materialId || template.materialId === nextMaterialId);
    });
    if (!stillAvailable) setTemplateId('');
  }

  return (
    <>
      <div className="col-span-2">
        <Label>待检来料</Label>
        <select
          name="receiptId"
          className="w-full rounded-md border p-2"
          value={receiptId}
          onChange={function(event) { handleReceiptChange(event.target.value); }}
        >
          <option value="">手动创建检验单</option>
          {receipts.map(function(receipt) {
            return (
              <option key={receipt.id} value={receipt.id}>
                {receipt.receiptNo} / {receipt.materialName} / {receipt.supplierName} / {receipt.quantity}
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
          disabled={Boolean(selectedReceipt)}
        >
          <option value="">请选择物料</option>
          {materials.map(function(material) {
            return <option key={material.id} value={material.id}>{material.name} ({material.code})</option>;
          })}
        </select>
        {selectedReceipt && <input type="hidden" name="materialId" value={selectedReceipt.materialId} />}
        {selectedMaterial && (
          <div className="mt-1 text-xs text-gray-500">
            {selectedMaterial.category || '未分类'} / {selectedMaterial.unit || '未设置单位'}
          </div>
        )}
      </div>

      <div>
        <Label>供应商</Label>
        <select
          name="supplierId"
          className="w-full rounded-md border p-2"
          required
          value={supplierId}
          onChange={function(event) { setManualSupplierId(event.target.value); }}
          disabled={Boolean(selectedReceipt)}
        >
          <option value="">请选择供应商</option>
          {suppliers.map(function(supplier) {
            return <option key={supplier.id} value={supplier.id}>{supplier.name} ({supplier.code})</option>;
          })}
        </select>
        {selectedReceipt && <input type="hidden" name="supplierId" value={selectedReceipt.supplierId} />}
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
        <Label>采购单号</Label>
        <Input name="purchaseNo" value={purchaseNo} onChange={function(event) { setPurchaseNo(event.target.value); }} placeholder="如 PO-2026-001" readOnly={Boolean(selectedReceipt)} />
      </div>
      <div>
        <Label>批次号</Label>
        <Input name="batchNo" value={batchNo} onChange={function(event) { setBatchNo(event.target.value); }} placeholder="如 B20260601" readOnly={Boolean(selectedReceipt)} />
      </div>
      <div>
        <Label>来料数量</Label>
        <Input name="quantity" type="number" required min="1" value={quantity} onChange={function(event) { setQuantity(event.target.value); }} placeholder="请输入批量" readOnly={Boolean(selectedReceipt)} />
      </div>
    </>
  );
}
