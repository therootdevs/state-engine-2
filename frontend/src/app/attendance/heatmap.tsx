'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';

export default function AttendanceHeatmap() {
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
            Attendance Heatmap
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Heatmap visualization is being streamlined to keep attendance pages
            fast and consistent.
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
          Use reports and history views for current attendance analytics while
          the heatmap view remains lightweight.
        </p>
      </Card>
    </div>
  );
}
