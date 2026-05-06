'use client';

import clsx from 'clsx';

interface SkeletonProps {
  width?: string;
  height?: string;
  count?: number;
  className?: string;
  circle?: boolean;
}

export function Skeleton({
  width = '100%',
  height = '20px',
  count = 1,
  className,
  circle = false,
}: SkeletonProps) {
  const skeletons = Array.from({ length: count }, (_, i) => i);

  return (
    <>
      {skeletons.map((i) => (
        <div
          key={i}
          className={clsx(
            'bg-neutral-200 animate-skeleton',
            circle && 'rounded-full',
            !circle && 'rounded-lg',
            className,
          )}
          style={{ width, height }}
        />
      ))}
    </>
  );
}

export function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl border border-neutral-200 shadow-soft p-6">
      <Skeleton height="24px" width="60%" className="mb-4" />
      <Skeleton height="16px" width="100%" count={3} className="mb-2" />
      <Skeleton height="40px" width="40%" className="mt-6" />
    </div>
  );
}

export function SkeletonTable() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex gap-4">
          <Skeleton width="80px" height="40px" />
          <Skeleton width="100%" height="40px" />
          <Skeleton width="100px" height="40px" />
        </div>
      ))}
    </div>
  );
}
