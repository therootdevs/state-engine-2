'use client';

import { BriefcaseBusiness, Users } from 'lucide-react';
import { useApi } from '@/hooks/useApi';
import { Alert } from '@/components/Alert';
import { Card, MetricCard } from '@/components/Card';
import { extractRows } from '@/utils/apiPayload';
import Link from 'next/link';

interface EmployeeProfile {
  id: string;
  employeeLoginId?: string;
  designation?: string;
  isActive?: boolean;
  user?: {
    firstName?: string;
    lastName?: string;
    email?: string;
  };
  department?: {
    name?: string;
    code?: string;
  };
}

interface EmployeeListResponse {
  data: EmployeeProfile[];
  pagination?: {
    total: number;
  };
}

interface EmployeeStatsResponse {
  total: number;
  active: number;
  inactive: number;
  byEmploymentType?: Array<{ type: string; count: number }>;
}

export default function AdminEmployeesPage() {
  const options = { staleTimeMs: 1000, refetchIntervalMs: 5000 };
  const {
    data: listData,
    loading,
    error,
  } = useApi<EmployeeListResponse | EmployeeProfile[]>(
    '/employees?take=25&skip=0',
    options,
  );
  const { data: statsData } = useApi<EmployeeStatsResponse>(
    '/employees/stats',
    options,
  );

  const rows = extractRows<EmployeeProfile>(listData);

  return (
    <div className="space-y-5">
      {error ? (
        <Alert
          type="error"
          title="Employees Load Failed"
          message={error.message}
          autoClose={false}
        />
      ) : null}

      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <MetricCard
          title="Total Employees"
          value={loading ? '...' : (statsData?.total ?? rows.length)}
          subtitle="From employee profiles"
          icon={Users}
          tone="neutral"
        />
        <MetricCard
          title="Active"
          value={
            loading
              ? '...'
              : (statsData?.active ?? rows.filter((row) => row.isActive).length)
          }
          subtitle="Current workforce"
          icon={BriefcaseBusiness}
          tone="success"
        />
        <MetricCard
          title="Inactive"
          value={
            loading
              ? '...'
              : (statsData?.inactive ??
                rows.filter((row) => !row.isActive).length)
          }
          subtitle="Needs follow-up"
          icon={BriefcaseBusiness}
          tone="warning"
        />
      </section>

      <Card>
        <div className="mb-4 flex flex-wrap gap-2">
          <Link
            href="/admin/employees/new"
            className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-700"
          >
            Create Employee
          </Link>
          <Link
            href="/admin/employees"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Employee Module
          </Link>
          <Link
            href="/admin/employees/operations"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Faculty Operations
          </Link>
        </div>

        <h2 className="text-lg font-semibold text-slate-900">
          Employee Directory
        </h2>
        <p className="mt-1 text-sm text-slate-600">Live data from /employees</p>

        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3">Login ID</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Designation</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {(loading ? [] : rows).map((row) => (
                <tr key={row.id}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900">
                      {(row.user?.firstName || '').trim()}{' '}
                      {(row.user?.lastName || '').trim()}
                    </p>
                    <p className="text-xs text-slate-500">
                      {row.user?.email || '-'}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {row.employeeLoginId || '-'}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {row.department?.code || row.department?.name || '-'}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {row.designation || '-'}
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
                  <td colSpan={5} className="px-4 py-5 text-slate-500">
                    No employees found.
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
