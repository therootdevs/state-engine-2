'use client';

import { Card } from '@/components/Card';
import { ScholarshipApplication } from '../types';
import { StatusBadge } from './StatusBadge';
import { formatDate } from '../utils';

interface ApplicationCardProps {
  application: ScholarshipApplication;
}

export function ApplicationCard({ application }: ApplicationCardProps) {
  return (
    <Card className="h-full">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-neutral-950">
            {application.scholarship?.name || 'Scholarship'}
          </h3>
          <p className="mt-1 text-sm text-neutral-600">
            {application.scholarship?.portal?.name || '-'}
          </p>
        </div>
        <StatusBadge status={application.status} />
      </div>

      <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-neutral-500">Applied Date</dt>
          <dd className="mt-1 font-medium text-neutral-950">
            {formatDate(application.appliedAt)}
          </dd>
        </div>
        <div>
          <dt className="text-neutral-500">Review Date</dt>
          <dd className="mt-1 font-medium text-neutral-950">
            {formatDate(application.reviewedAt)}
          </dd>
        </div>
      </dl>

      <div className="mt-5">
        <p className="text-sm font-medium text-neutral-900">Remarks</p>
        <p className="mt-1 text-sm text-neutral-600">
          {application.remarks || 'No remarks yet.'}
        </p>
      </div>
    </Card>
  );
}

