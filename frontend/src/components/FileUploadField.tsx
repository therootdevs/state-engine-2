'use client';

import React, { useRef, useState } from 'react';
import { Button } from '@/components/Button';

interface FileUploadFieldProps {
  label: string;
  accept?: string;
  disabled?: boolean;
  onUpload: (file: File) => Promise<void>;
  helperText?: string;
}

export function FileUploadField({
  label,
  accept,
  disabled,
  onUpload,
  helperText,
}: FileUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFileName, setSelectedFileName] = useState('');
  const [uploading, setUploading] = useState(false);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setSelectedFileName(file?.name || '');
  };

  const handleUpload = async () => {
    const file = inputRef.current?.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      await onUpload(file);
      setSelectedFileName('');
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-neutral-700">
        {label}
      </label>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          disabled={disabled || uploading}
          onChange={handleFileChange}
          className="block w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
        />
        <Button
          size="sm"
          onClick={handleUpload}
          disabled={!selectedFileName || disabled || uploading}
          isLoading={uploading}
        >
          Upload
        </Button>
      </div>
      {selectedFileName ? (
        <p className="text-xs text-neutral-500">Selected: {selectedFileName}</p>
      ) : null}
      {helperText ? (
        <p className="text-xs text-neutral-500">{helperText}</p>
      ) : null}
    </div>
  );
}
