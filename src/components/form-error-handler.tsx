'use client';
import { useEffect } from 'react';
import { toast } from 'sonner';

export function FormErrorHandler() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const error = params.get('error');
    if (error) {
      toast.error(decodeURIComponent(error));
      // Clean up URL
      params.delete('error');
      const newUrl = params.toString() ? window.location.pathname + '?' + params.toString() : window.location.pathname;
      window.history.replaceState({}, '', newUrl);
    }
  }, []);
  return null;
}