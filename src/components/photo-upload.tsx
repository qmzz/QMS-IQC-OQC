'use client';
import { useRef } from 'react';
import { Camera } from 'lucide-react';

interface PhotoUploadProps {
  resultId: string;
  orderId: string;
  action: (resultId: string, orderId: string, fd: FormData) => Promise<void>;
  currentPhoto?: string;
}

export function PhotoUpload({ resultId, orderId, action, currentPhoto }: PhotoUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleSubmit(fd: FormData) {
    await action(resultId, orderId, fd);
    if (inputRef.current) inputRef.current.value = '';
  }

  return (
    <div className="flex items-center gap-2">
      {currentPhoto && (
        <a href={currentPhoto} target="_blank" rel="noopener noreferrer" className="text-blue-600 text-xs hover:underline">查看照片</a>
      )}
      <form action={handleSubmit} className="flex items-center gap-1">
        <label className="cursor-pointer">
          <input
            ref={inputRef}
            type="file"
            name="photo"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={function(e) { if (e.target.files?.length) e.currentTarget.form?.requestSubmit(); }}
          />
          <span className="inline-flex items-center gap-1 px-2 py-1 text-xs border rounded hover:bg-gray-50">
            <Camera className="w-3 h-3" />
            {currentPhoto ? '重拍' : '拍照'}
          </span>
        </label>
      </form>
    </div>
  );
}