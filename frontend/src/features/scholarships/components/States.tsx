'use client';

import { RefreshCw } from 'lucide-react';
import { Button } from '@/components/Button';

export function ScholarshipSkeleton() {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {[0, 1, 2, 3].map((item) => (
        <div
          key={item}
          className="h-72 animate-pulse rounded-2xl border border-neutral-200 bg-white p-6"
        >
          <div className="h-5 w-2/3 rounded bg-neutral-200" />
          <div className="mt-4 h-4 w-full rounded bg-neutral-100" />
          <div className="mt-2 h-4 w-5/6 rounded bg-neutral-100" />
          <div className="mt-8 grid grid-cols-2 gap-3">
            <div className="h-12 rounded bg-neutral-100" />
            <div className="h-12 rounded bg-neutral-100" />
            <div className="h-12 rounded bg-neutral-100" />
            <div className="h-12 rounded bg-neutral-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function EmptyState({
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

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="rounded-lg border border-red-200 bg-red-50 p-6">
      <p className="text-sm font-semibold text-red-900">
        Unable to load scholarships
      </p>
      <p className="mt-1 text-sm text-red-800">{message}</p>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        className="mt-4 gap-2"
        onClick={onRetry}
      >
        <RefreshCw className="h-4 w-4" />
        Retry
      </Button>
    </div>
  );
}
