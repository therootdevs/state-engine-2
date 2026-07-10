'use client';

import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { EligibleScholarshipResult } from '../types';

interface ScholarshipCardProps {
  result: EligibleScholarshipResult;
  alreadyApplied: boolean;
  onApply: (result: EligibleScholarshipResult) => void;
}

function formatCurrency(value?: number | null) {
  if (!value) return 'No limit';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
}

function priorityVariant(priority: string) {
  if (priority === 'HIGH') return 'success';
  if (priority === 'MEDIUM') return 'info';
  if (priority === 'LOW') return 'warning';
  return 'default';
}

export function ScholarshipCard({
  result,
  alreadyApplied,
  onApply,
}: ScholarshipCardProps) {
  const { scholarship } = result;
  const requirements = [
    scholarship.requiresIncomeCertificate ? 'Income Certificate' : null,
    scholarship.requiresCasteCertificate ? 'Caste Certificate' : null,
    scholarship.requiresDomicile ? 'Domicile Certificate' : null,
    scholarship.requiresAadhaar ? 'Aadhaar Card' : null,
  ].filter(Boolean);

  return (
    <Card className="flex h-full flex-col">
      <div className="flex flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-lg font-semibold text-neutral-950">
              {scholarship.name}
            </h3>
            <p className="mt-1 text-sm text-neutral-600">
              {scholarship.description || 'No description provided.'}
            </p>
          </div>
          <Badge variant={result.eligible ? 'success' : 'warning'}>
            {result.eligible ? 'Eligible' : 'Review'}
          </Badge>
        </div>

        <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-neutral-500">Portal</dt>
            <dd className="mt-1 font-medium text-neutral-950">
              {scholarship.portal?.name || '-'}
            </dd>
          </div>
          <div>
            <dt className="text-neutral-500">Category</dt>
            <dd className="mt-1 font-medium text-neutral-950">
              {scholarship.eligibleCategory || 'All categories'}
            </dd>
          </div>
          <div>
            <dt className="text-neutral-500">Income Limit</dt>
            <dd className="mt-1 font-medium text-neutral-950">
              {formatCurrency(scholarship.maxFamilyIncome)}
            </dd>
          </div>
          <div>
            <dt className="text-neutral-500">Priority</dt>
            <dd className="mt-1">
              <Badge variant={priorityVariant(String(result.priority))}>
                {String(result.priority || 'Normal')}
              </Badge>
            </dd>
          </div>
        </dl>

        <div className="mt-5">
          <p className="text-sm font-medium text-neutral-900">
            Eligibility Status
          </p>
          <p className="mt-1 text-sm text-neutral-600">
            {result.message || `${result.score}% match`}
          </p>
        </div>

        <div className="mt-5">
          <p className="text-sm font-medium text-neutral-900">Requirements</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {requirements.length ? (
              requirements.map((requirement) => (
                <Badge key={requirement} variant="default">
                  {requirement}
                </Badge>
              ))
            ) : (
              <span className="text-sm text-neutral-500">
                No document requirements listed.
              </span>
            )}
          </div>
        </div>
      </div>

      <Button
        type="button"
        className="mt-6 w-full"
        disabled={alreadyApplied || !result.eligible}
        onClick={() => onApply(result)}
      >
        {alreadyApplied ? 'Already Applied' : 'Apply'}
      </Button>
    </Card>
  );
}

