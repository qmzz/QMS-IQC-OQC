'use client';

import { useEffect, useRef, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { calculateAQL, type AQLResult } from '@/lib/aql';

type AqlPreviewProps = {
  defaultLevel?: string;
};

export function AqlPreview({ defaultLevel = 'II' }: AqlPreviewProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [quantity, setQuantity] = useState(0);
  const [aqlValue, setAqlValue] = useState(1.0);
  const [level, setLevel] = useState(defaultLevel);
  const [result, setResult] = useState<AQLResult | null>(null);

  useEffect(() => {
    const form = rootRef.current?.closest('form');
    if (!(form instanceof HTMLFormElement)) return;
    const currentForm = form;

    function refresh() {
      const fd = new FormData(currentForm);
      const nextQuantity = Number(fd.get('quantity') || 0);
      const nextAql = Number(fd.get('aqlValue') || 1.0);
      const nextLevel = String(fd.get('inspectLevel') || defaultLevel);

      setQuantity(nextQuantity);
      setAqlValue(nextAql);
      setLevel(nextLevel);
      setResult(nextQuantity > 0 ? calculateAQL(nextQuantity, nextAql, nextLevel) : null);
    }

    refresh();
    currentForm.addEventListener('input', refresh);
    currentForm.addEventListener('change', refresh);
    return () => {
      currentForm.removeEventListener('input', refresh);
      currentForm.removeEventListener('change', refresh);
    };
  }, [defaultLevel]);

  return (
    <div ref={rootRef} className="rounded-md border bg-blue-50/60 p-3 text-sm">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="font-medium text-blue-900">AQL 抽样方案预览</span>
        <Badge className="bg-blue-100 text-blue-800">GB/T 2828.1</Badge>
      </div>
      {result ? (
        <div className="grid grid-cols-2 gap-2 md:grid-cols-5">
          <div><span className="text-gray-500">批量</span><div className="font-semibold">{quantity}</div></div>
          <div><span className="text-gray-500">检验水平</span><div className="font-semibold">{level}</div></div>
          <div><span className="text-gray-500">AQL</span><div className="font-semibold">{aqlValue}</div></div>
          <div><span className="text-gray-500">样本量 n</span><div className="font-semibold">{result.sampleSize}</div></div>
          <div><span className="text-gray-500">判定</span><div className="font-semibold">Ac={result.acceptNum} Re={result.rejectNum}</div></div>
        </div>
      ) : (
        <div className="text-gray-500">输入批量后自动计算样本量、接收数 Ac 和拒收数 Re。</div>
      )}
    </div>
  );
}
