'use client';

import { useMemo } from 'react';
import { ClipboardCheck, Users } from 'lucide-react';
import { useApi } from '@/hooks/useApi';
import { Alert } from '@/components/Alert';
import { Card, MetricCard } from '@/components/Card';
import { extractRows, extractTotal } from '@/utils/apiPayload';
import Link from 'next/link';

interface AdmissionApplication {
  id: string;
  applicantName?: string;
  applicantEmail?: string;
  applicantPhone?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  status?: string;
  createdAt?: string;
}

interface ParentRow {
  id: string;
  user?: {
    firstName?: string;
    lastName?: string;
    email?: string;
  };
}

interface Paged<T> {
  data: T[];
  pagination?: {
    total: number;
  };
}

export default function AdminAdmissionsPage() {
  const options = { staleTimeMs: 10000, refetchIntervalMs: 15000 };
  const {
    data: applications,
    loading,
    error,
  } = useApi<Paged<AdmissionApplication> | AdmissionApplication[]>(
    '/admissions/applications',
    options,
  );
  const { data: parents } = useApi<Paged<ParentRow> | ParentRow[]>(
    '/admissions/parents?take=20&skip=0',
    options,
  );

  const appRows = extractRows<AdmissionApplication>(applications);
  const parentRows = extractRows<ParentRow>(parents);

  const pendingCount = useMemo(
    () =>
      appRows.filter((row) =>
        String(row.status || '')
          .toUpperCase()
          .includes('PENDING'),
      ).length,
    [appRows],
  );

  const board = useMemo(() => {
    const groups: Record<
      'INQUIRY' | 'REVIEW' | 'DECISION' | 'CLOSED',
      AdmissionApplication[]
    > = {
      INQUIRY: [],
      REVIEW: [],
      DECISION: [],
      CLOSED: [],
    };

    appRows.forEach((row) => {
      const status = String(row.status || '').toUpperCase();
      if (['ENQUIRY', 'APPLICATION_SUBMITTED'].includes(status)) {
        groups.INQUIRY.push(row);
      } else if (['DOCUMENTS_PENDING', 'UNDER_REVIEW'].includes(status)) {
        groups.REVIEW.push(row);
      } else if (status === 'OFFERED') {
        groups.DECISION.push(row);
      } else {
        groups.CLOSED.push(row);
      }
    });

    return groups;
  }, [appRows]);

  return (
    <div className="space-y-5">
      {error ? (
        <Alert
          type="error"
          title="Admissions Load Failed"
          message={error.message}
          autoClose={false}
        />
      ) : null}

      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <MetricCard
          title="Applications"
          value={loading ? '...' : appRows.length}
          subtitle="From admissions pipeline"
          icon={ClipboardCheck}
          tone="neutral"
        />
        <MetricCard
          title="Pending Review"
          value={loading ? '...' : pendingCount}
          subtitle="Needs approval action"
          icon={ClipboardCheck}
          tone="warning"
        />
        <MetricCard
          title="Parent Records"
          value={loading ? '...' : extractTotal<ParentRow>(parents, parentRows)}
          subtitle="Admission contacts"
          icon={Users}
          tone="success"
        />
      </section>

      <Card>
        <div className="mb-4 flex flex-wrap gap-2">
          <Link
            href="/admin/admissions/workflow"
            className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-700"
          >
            Admissions Workflow
          </Link>
          <Link
            href="/admin/admissions/manage"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Full Admissions Module
          </Link>
          <Link
            href="/admin/admissions/advanced"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Advanced Operations
          </Link>
          <Link
            href="/admin/admissions/workflow"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Workflow
          </Link>
          <Link
            href="/admin/admissions/compliance"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Compliance
          </Link>
          <Link
            href="/admin/admissions/preferences"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Parent Preferences
          </Link>
        </div>

        <h2 className="text-lg font-semibold text-slate-900">
          Admissions Pipeline
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Four-stage board from /admissions/applications
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {(
            [
              {
                key: 'INQUIRY',
                label: 'Inquiry',
                tone: 'bg-blue-50 border-blue-200',
              },
              {
                key: 'REVIEW',
                label: 'Review',
                tone: 'bg-amber-50 border-amber-200',
              },
              {
                key: 'DECISION',
                label: 'Decision',
                tone: 'bg-violet-50 border-violet-200',
              },
              {
                key: 'CLOSED',
                label: 'Closed',
                tone: 'bg-emerald-50 border-emerald-200',
              },
            ] as const
          ).map((column) => {
            const items = loading ? [] : board[column.key] || [];
            return (
              <div
                key={column.key}
                className={`rounded-xl border p-3 ${column.tone}`}
              >
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-sm font-semibold text-slate-900">
                    {column.label}
                  </p>
                  <span className="text-xs font-medium text-slate-600">
                    {items.length}
                  </span>
                </div>

                <div className="space-y-2 max-h-72 overflow-y-auto">
                  {items.length === 0 ? (
                    <p className="text-xs text-slate-500">No applications</p>
                  ) : (
                    items.slice(0, 10).map((row) => (
                      <div
                        key={row.id}
                        className="rounded-md border border-white bg-white/80 p-2"
                      >
                        <p className="text-sm font-medium text-slate-900">
                          {row.applicantName ||
                            `${(row.firstName || '').trim()} ${(row.lastName || '').trim()}`.trim() ||
                            'Applicant'}
                        </p>
                        <p className="text-xs text-slate-600">
                          {row.applicantEmail ||
                            row.email ||
                            row.applicantPhone ||
                            '-'}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-1">
                          {row.createdAt
                            ? new Date(row.createdAt).toLocaleDateString()
                            : '-'}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
