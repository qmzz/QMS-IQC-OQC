import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  basePath: string;
  searchParams?: Record<string, string>;
}

export function Pagination({ currentPage, totalPages, basePath, searchParams = {} }: PaginationProps) {
  if (totalPages <= 1) return null;

  function buildUrl(page: number) {
    const params = new URLSearchParams(searchParams);
    params.set('page', String(page));
    return basePath + '?' + params.toString();
  }

  const pages: (number | '...')[] = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (currentPage > 3) pages.push('...');
    for (let i = Math.max(2, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) {
      pages.push(i);
    }
    if (currentPage < totalPages - 2) pages.push('...');
    pages.push(totalPages);
  }

  return (
    <div className="flex items-center justify-center gap-1 py-4">
      {currentPage > 1 && (
        <Link href={buildUrl(currentPage - 1)}>
          <Button variant="ghost" size="sm"><ChevronLeft className="w-4 h-4" /></Button>
        </Link>
      )}
      {pages.map(function(p, i) {
        if (p === '...') return <span key={'e' + i} className="px-2 text-gray-400">...</span>;
        return (
          <Link key={p} href={buildUrl(p)}>
            <Button variant={p === currentPage ? 'default' : 'ghost'} size="sm">{p}</Button>
          </Link>
        );
      })}
      {currentPage < totalPages && (
        <Link href={buildUrl(currentPage + 1)}>
          <Button variant="ghost" size="sm"><ChevronRight className="w-4 h-4" /></Button>
        </Link>
      )}
    </div>
  );
}