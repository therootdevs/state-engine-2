'use client';

import { Building2, ClipboardList, GraduationCap } from 'lucide-react';
import { useApi } from '@/hooks/useApi';
import { Alert } from '@/components/Alert';
import { Card, MetricCard } from '@/components/Card';
import { extractRows } from '@/utils/apiPayload';
import Link from 'next/link';

interface GenericRow {
  id: string;
  name?: string;
  title?: string;
  status?: string;
  createdAt?: string;
}

export default function AdminCampusPage() {
  const options = { staleTimeMs: 1000, refetchIntervalMs: 5000 };
  const {
    data: feedbackForms,
    loading,
    error,
  } = useApi<{ data?: GenericRow[] } | GenericRow[]>(
    '/campus/feedback/forms',
    options,
  );
  const { data: lmsMaterials } = useApi<{ data?: GenericRow[] } | GenericRow[]>(
    '/campus/lms/materials',
    options,
  );
  const { data: tnpJobs } = useApi<{ data?: GenericRow[] } | GenericRow[]>(
    '/campus/tnp/jobs',
    options,
  );
  const { data: certificateRequests } = useApi<
    { data?: GenericRow[] } | GenericRow[]
  >('/campus/certificates/requests', options);

  const forms = extractRows<GenericRow>(feedbackForms);
  const materials = extractRows<GenericRow>(lmsMaterials);
  const jobs = extractRows<GenericRow>(tnpJobs);
  const certificates = extractRows<GenericRow>(certificateRequests);

  return (
    <div className="space-y-5">
      {error ? (
        <Alert
          type="error"
          title="Campus Load Failed"
          message={error.message}
          autoClose={false}
        />
      ) : null}

      <section className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <MetricCard
          title="Feedback Forms"
          value={loading ? '...' : forms.length}
          subtitle="Campus feedback"
          icon={ClipboardList}
          tone="neutral"
        />
        <MetricCard
          title="LMS Materials"
          value={loading ? '...' : materials.length}
          subtitle="Learning content"
          icon={GraduationCap}
          tone="success"
        />
        <MetricCard
          title="TNP Jobs"
          value={loading ? '...' : jobs.length}
          subtitle="Placement opportunities"
          icon={Building2}
          tone="warning"
        />
        <MetricCard
          title="Certificate Requests"
          value={loading ? '...' : certificates.length}
          subtitle="Student services"
          icon={ClipboardList}
          tone="danger"
        />
      </section>

      <Card>
        <div className="mb-4 flex flex-wrap gap-2">
          <Link
            href="/admin/campus/operations"
            className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-700"
          >
            Campus Operations
          </Link>
          <Link
            href="/admin/notifications"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Notifications
          </Link>
          <Link
            href="/admin/exams"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Exams
          </Link>
        </div>

        <h2 className="text-lg font-semibold text-slate-900">
          Recent Campus Activities
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Live data from campus module endpoints
        </p>

        <div className="mt-4 grid grid-cols-1 gap-2 md:grid-cols-2">
          {[
            ...forms.slice(0, 3),
            ...materials.slice(0, 3),
            ...jobs.slice(0, 3),
          ].map((row) => (
            <div
              key={row.id}
              className="rounded-lg border border-slate-200 bg-white p-3"
            >
              <p className="font-semibold text-slate-900">
                {row.name || row.title || 'Campus record'}
              </p>
              <p className="text-xs text-slate-600">
                {row.status
                  ? `Status: ${String(row.status).toUpperCase()}`
                  : 'Operational entry'}
              </p>
            </div>
          ))}
          {!loading && forms.length + materials.length + jobs.length === 0 ? (
            <p className="text-sm text-slate-500">
              No campus activity records found.
            </p>
          ) : null}
        </div>
      </Card>
    </div>
  );
}
