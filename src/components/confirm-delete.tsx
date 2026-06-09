'use client';

import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ConfirmDeleteProps {
  itemName: string;
}

export function ConfirmDelete({ itemName }: ConfirmDeleteProps) {
  function handleClick(e: React.MouseEvent) {
    e.preventDefault();
    if (!window.confirm('确定要删除 ' + itemName + ' 吗？此操作不可撤销。')) return;
    const form = (e.currentTarget as HTMLElement).closest('form');
    if (form) form.requestSubmit();
  }

  return (
    <Button variant="ghost" size="sm" type="button" onClick={handleClick}>
      <Trash2 className="h-4 w-4 text-red-500" />
    </Button>
  );
}