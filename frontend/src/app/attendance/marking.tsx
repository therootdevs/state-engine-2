'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';

export default function AttendanceMarking() {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith('/admin');
  const isFacultyRoute = pathname.startsWith('/faculty');

  const backPath = isFacultyRoute
    ? '/faculty/attendance'
    : isAdminRoute
      ? '/admin/attendance'
      : '/attendance';

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Attendance Marking
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Use the main attendance screen to mark section attendance.
          </p>
        </div>
        <Link href={backPath}>
          <Button variant="secondary">
            <ArrowLeft className="mr-1 h-4 w-4" />
            Back
          </Button>
        </Link>
      </div>

      <Card>
        <p className="text-sm text-slate-700">
          Marking is now consolidated into one optimized workflow to avoid
          duplicate UI and route-level lag.
        </p>
      </Card>
    </div>
  );
}
