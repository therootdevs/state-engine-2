'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ShieldAlert } from 'lucide-react';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';

function AccessRestrictedContent() {
  const searchParams = useSearchParams();
  const from = searchParams.get('from');

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <Card className="w-full max-w-xl">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100 text-rose-700">
            <ShieldAlert className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Access Restricted
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Your login role does not currently have permission for this
              module.
            </p>
            {from ? (
              <p className="mt-2 text-xs text-slate-500">
                Requested route: {from}
              </p>
            ) : null}
          </div>
        </div>

        <div className="mt-5 flex gap-2">
          <Link href="/dashboard">
            <Button variant="primary">Go To My Dashboard</Button>
          </Link>
          <Link href="/profile/capabilities">
            <Button variant="secondary">View My Capabilities</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}

export default function AccessRestrictedPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4 text-slate-600">
          Loading...
        </div>
      }
    >
      <AccessRestrictedContent />
    </Suspense>
  );
}
