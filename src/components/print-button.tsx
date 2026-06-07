'use client';
import { Button } from '@/components/ui/button';
import { Printer } from 'lucide-react';

export function PrintButton() {
  return (
    <Button variant="outline" size="sm" onClick={function() { window.print(); }}>
      <Printer className="w-4 h-4 mr-1" />打印
    </Button>
  );
}