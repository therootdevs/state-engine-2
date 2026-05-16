'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  Bell,
  IndianRupee,
  Users,
} from 'lucide-react';
import { Card, MetricCard } from '@/components/Card';
import { Button } from '@/components/Button';
import { useApi } from '@/hooks/useApi';

interface StudentRow {
  id: string;
  user?: { firstName?: string; lastName?: string; email?: string };
  registrationNo?: string;
  isActive?: boolean;
}

interface FeeDemandRow {
  id: string;
  amount: number;
  status: string;
  dueDate?: string;
  student?: { user?: { firstName?: string; lastName?: string } };
}

interface NotificationPayload {
  unreadCount?: number;
  recentActivity?: Array<{ id: string; title: string; createdAt: string }>;
}

export default function AdminDashboardPage() {
  const commonOptions = { staleTimeMs: 10000, refetchIntervalMs: 15000 };
  const {
    data: studentPayload,
    loading: loadingStudents,
    error: studentsError,
  } = useApi<{ data?: StudentRow[] } | StudentRow[]>(
    '/students?take=200&skip=0',
    commonOptions,
  );
  const {
    data: feePayload,
    loading: loadingFees,
    error: feesError,
  } = useApi<{ data?: FeeDemandRow[] } | FeeDemandRow[]>(
    '/finance/fee-demands?take=200&skip=0',
    commonOptions,
  );
  const {
    data: notificationsPayload,
    loading: loadingNotifications,
    error: notificationsError,
  } = useApi<NotificationPayload>('/notifications', commonOptions);

  const loading = loadingStudents || loadingFees || loadingNotifications;
  const error = studentsError || feesError || notificationsError;

  const students = useMemo(
    () =>
      Array.isArray(studentPayload)
        ? studentPayload
        : Array.isArray(studentPayload?.data)
          ? studentPayload.data
          : [],
    [studentPayload],
  );

  const fees = useMemo(
    () =>
      Array.isArray(feePayload)
        ? feePayload
        : Array.isArray(feePayload?.data)
          ? feePayload.data
          : [],
    [feePayload],
  );

  const unread = Number(notificationsPayload?.unreadCount || 0);

  const metrics = useMemo(() => {
    const totalStudents = students.length;
    const activeStudents = students.filter((s) => s.isActive).length;
    const totalPending = fees
      .filter((fee) =>
        ['PENDING', 'PARTIAL', 'OVERDUE'].includes(
          String(fee.status || '').toUpperCase(),
        ),
      )
      .reduce((sum, fee) => sum + Number(fee.amount || 0), 0);
    const overdueCount = fees.filter(
      (fee) => String(fee.status || '').toUpperCase() === 'OVERDUE',
    ).length;

    return {
      totalStudents,
      activeStudents,
      totalPending,
      overdueCount,
    };
  }, [fees, students]);

  return (
    <div className="space-y-6">
      {error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error.message}
        </div>
      ) : null}

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Total Students"
          value={metrics.totalStudents}
          subtitle="Institution-wide"
          icon={Users}
          tone="neutral"
        />
        <MetricCard
          title="Active Students"
          value={metrics.activeStudents}
          subtitle="Currently active"
          icon={Users}
          tone="success"
        />
        <MetricCard
          title="Pending Fees"
          value={new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0,
          }).format(metrics.totalPending)}
          subtitle="Open dues"
          icon={IndianRupee}
          tone={metrics.totalPending > 0 ? 'warning' : 'success'}
        />
        <MetricCard
          title="Alerts"
          value={unread + metrics.overdueCount}
          subtitle="Unread + overdue"
          icon={Bell}
          tone="danger"
        />
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-[2fr,1fr]">
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Students Needing Attention
              </h2>
              <p className="text-sm text-slate-600">
                Data-heavy queue for immediate intervention
              </p>
            </div>
            <Link href="/admin/students">
              <Button size="sm" variant="secondary">
                Open Students
                <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Registration</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {(loading ? [] : students.slice(0, 8)).map((student) => (
                  <tr key={student.id}>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {(student.user?.firstName || '').trim()}{' '}
                      {(student.user?.lastName || '').trim()}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {student.registrationNo || '-'}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {student.user?.email || '-'}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${
                          student.isActive
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {student.isActive ? 'ACTIVE' : 'INACTIVE'}
                      </span>
                    </td>
                  </tr>
                ))}
                {!loading && students.length === 0 ? (
                  <tr>
                    <td className="px-4 py-4 text-slate-500" colSpan={4}>
                      No student records found.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-slate-900">
            Quick Control Actions
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Cross-module execution panel
          </p>

          <div className="mt-4 space-y-3">
            <Link href="/admin/admissions" className="block">
              <Button className="w-full" variant="secondary">
                Review Admissions
              </Button>
            </Link>
            <Link href="/admin/finance" className="block">
              <Button className="w-full" variant="secondary">
                Resolve Fee Alerts
              </Button>
            </Link>
            <Link href="/admin/academics" className="block">
              <Button className="w-full" variant="secondary">
                Manage Academics
              </Button>
            </Link>
            <Link href="/admin/attendance" className="block">
              <Button className="w-full" variant="secondary">
                Attendance Control
              </Button>
            </Link>
            <Link href="/admin/timetables" className="block">
              <Button className="w-full" variant="secondary">
                Timetable Planner
              </Button>
            </Link>
            <Link href="/admin/exams" className="block">
              <Button className="w-full" variant="secondary">
                Exam Operations
              </Button>
            </Link>
            <Link href="/admin/notifications" className="block">
              <Button className="w-full" variant="secondary">
                Notification Center
              </Button>
            </Link>
            <Link href="/admin/workflows" className="block">
              <Button className="w-full" variant="secondary">
                Workflow Console
              </Button>
            </Link>
            <Link href="/admin/reports" className="block">
              <Button className="w-full" variant="secondary">
                Analytics And Reports
              </Button>
            </Link>
            <Link href="/admin/control" className="block">
              <Button className="w-full" variant="secondary">
                Admin Control Center
              </Button>
            </Link>
          </div>

          <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4" />
              <p>
                Admin workflows intentionally allow deeper, multi-step control
                and cross-module actions.
              </p>
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
}

