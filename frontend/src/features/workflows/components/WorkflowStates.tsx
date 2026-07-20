'use client';

import { RefreshCw } from 'lucide-react';
import { Button } from '@/components/Button';

export function WorkflowEmptyState({
  title,
  message,
}: {
  title: string;
  message: string;
}) {
  return (
    <div className="rounded-lg border border-dashed border-neutral-300 bg-white p-8 text-center">
      <p className="text-sm font-semibold text-neutral-950">{title}</p>
      <p className="mt-1 text-sm text-neutral-600">{message}</p>
    </div>
  );
}

export function WorkflowErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="rounded-lg border border-red-200 bg-red-50 p-5">
      <p className="text-sm font-semibold text-red-900">
        Unable to load workflows
      </p>
      <p className="mt-1 text-sm text-red-800">{message}</p>
      <Button
        type="button"
        size="sm"
        variant="secondary"
        className="mt-4 gap-2"
        onClick={onRetry}
      >
        <RefreshCw className="h-4 w-4" />
        Retry
      </Button>
    </div>
  );
}
