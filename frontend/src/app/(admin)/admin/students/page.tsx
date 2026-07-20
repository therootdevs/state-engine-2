'use client';

import { useMemo } from 'react';
import { Users } from 'lucide-react';
import { useApi } from '@/hooks/useApi';
import { Alert } from '@/components/Alert';
import { Card, MetricCard } from '@/components/Card';
import { extractRows, extractTotal } from '@/utils/apiPayload';
import Link from 'next/link';

interface StudentRow {
  id: string;
  registrationNo?: string;
  isActive?: boolean;
  user?: {
    firstName?: string;
    lastName?: string;
    email?: string;
  };
}

interface StudentListResponse {
  data: StudentRow[];
  pagination?: {
    total: number;
    skip: number;
    take: number;
  };
}

export default function AdminStudentsPage() {
  const { data, loading, error } = useApi<StudentListResponse | StudentRow[]>(
    '/students?take=25&skip=0',
    {
      staleTimeMs: 10000,
      refetchIntervalMs: 15000,
    },
  );

  const rows = extractRows<StudentRow>(data);
  const total = extractTotal<StudentRow>(data, rows);
  const active = useMemo(
    () => rows.filter((row) => row.isActive).length,
    [rows],
  );

  return (
    <div className="space-y-5">
      {error ? (
        <Alert
          type="error"
          title="Students Load Failed"
          message={error.message}
          autoClose={false}
        />
      ) : null}

      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <MetricCard
          title="Total Students"
          value={loading ? '...' : total}
          subtitle="From students table"
          icon={Users}
          tone="neutral"
        />
        <MetricCard
          title="Active"
          value={loading ? '...' : active}
          subtitle="Operational records"
          icon={Users}
          tone="success"
        />
        <MetricCard
          title="Inactive"
          value={loading ? '...' : Math.max(total - active, 0)}
          subtitle="Need review"
          icon={Users}
          tone="warning"
        />
      </section>

      <Card>
        <div className="mb-4 flex flex-wrap gap-2">
          <Link
            href="/admin/students/new"
            className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-700"
          >
            Create Student
          </Link>
          <Link
            href="/admin/students"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Student Module
          </Link>
        </div>

        <h2 className="text-lg font-semibold text-slate-900">
          Student Directory
        </h2>
        <p className="mt-1 text-sm text-slate-600">Live data from /students</p>

        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Registration</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {(loading ? [] : rows).map((row) => (
                <tr key={row.id}>
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {(row.user?.firstName || '').trim()}{' '}
                    {(row.user?.lastName || '').trim()}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {row.registrationNo || '-'}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {row.user?.email || '-'}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${
                        row.isActive
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      {row.isActive ? 'ACTIVE' : 'INACTIVE'}
                    </span>
                  </td>
                </tr>
              ))}
              {!loading && rows.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-5 text-slate-500">
                    No students found.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
