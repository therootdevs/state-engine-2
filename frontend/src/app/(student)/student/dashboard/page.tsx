'use client';

import React from 'react';
import Link from 'next/link';
import {
  Activity,
  Bell,
  BookOpenText,
  IndianRupee,
  UserCircle2,
} from 'lucide-react';
import { Card, MetricCard } from '@/components/Card';
import { Button } from '@/components/Button';
import { Alert } from '@/components/Alert';
import { Skeleton } from '@/components/Skeleton';
import { useStudentData } from '@/hooks/useStudentData';
import { useAuthStore } from '@/store/auth';
import { hasCapabilityAction } from '@/lib/rbac';

function formatINR(value: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value || 0);
}

export default function StudentDashboardPage() {
  const capabilities = useAuthStore((state) => state.capabilities || []);
  const canAttendanceView = hasCapabilityAction(
    capabilities,
    'attendance',
    'view',
  );
  const canFinanceView = hasCapabilityAction(capabilities, 'finance', 'view');
  const canStudentsView = hasCapabilityAction(capabilities, 'students', 'view');
  const canCampusView = hasCapabilityAction(capabilities, 'campus', 'view');
  const { data, loading, error, isEmpty } = useStudentData();

  if (loading) {
    return (
      <div className="space-y-4">
        <Card>
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <Skeleton width="180px" height="22px" />
              <Skeleton width="260px" height="14px" />
            </div>
            <Skeleton width="42px" height="42px" circle />
          </div>
        </Card>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <Skeleton width="90px" height="14px" />
              <div className="mt-3">
                <Skeleton width="120px" height="28px" />
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Alert
        type="error"
        title="Unable to load your dashboard"
        message={error}
      />
    );
  }

  if (isEmpty || !data) {
    return (
      <Alert
        type="info"
        title="No student data available"
        message="Your dashboard will appear once attendance, fees, and profile data are available."
      />
    );
  }

  const attendanceSubtitle =
    data.attendancePercentage > 75
      ? 'Excellent attendance'
      : data.attendancePercentage >= 60
        ? 'Needs attention'
        : 'Critical level';

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold text-slate-900">
              Welcome, {data.studentName}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Your personal academic snapshot for today.
            </p>
          </div>
          <div className="h-12 w-12 overflow-hidden rounded-full bg-slate-200">
            {data.avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={data.avatar}
                alt={data.studentName}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-slate-500">
                <UserCircle2 className="h-8 w-8" />
              </div>
            )}
          </div>
        </div>
      </Card>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="My Attendance"
          value={`${Math.round(data.attendancePercentage)}%`}
          subtitle={attendanceSubtitle}
          tone={data.attendanceTone}
          icon={Activity}
        />
        <MetricCard
          title="My Fees"
          value={formatINR(data.pendingAmount)}
          subtitle={`Status: ${data.feeStatus}`}
          tone={
            data.feeStatus === 'PAID'
              ? 'success'
              : data.feeStatus === 'OVERDUE'
                ? 'danger'
                : 'warning'
          }
          icon={IndianRupee}
        />
        <MetricCard
          title="My Subjects"
          value={String(data.subjectsEnrolled)}
          subtitle="Current subjects"
          tone="neutral"
          icon={BookOpenText}
        />
        <MetricCard
          title="Notifications"
          value={String(data.unreadNotifications)}
          subtitle="Unread messages"
          tone={data.unreadNotifications > 0 ? 'warning' : 'success'}
          icon={Bell}
        />
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr,1fr]">
        <Card>
          <h3 className="text-lg font-semibold text-slate-900">
            Recent Activity
          </h3>
          <div className="mt-4 space-y-3">
            {data.recentActivity.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-300 p-3 text-sm text-slate-600">
                No recent updates yet.
              </p>
            ) : (
              data.recentActivity.slice(0, 5).map((item, index) => (
                <div key={item.id} className="relative pl-7">
                  <span className="absolute left-0 top-1.5 h-2.5 w-2.5 rounded-full bg-sky-600" />
                  {index !== data.recentActivity.length - 1 ? (
                    <span className="absolute left-[4px] top-4 h-[calc(100%-2px)] w-[2px] bg-slate-200" />
                  ) : null}
                  <p className="text-sm font-semibold text-slate-900">
                    {item.title}
                  </p>
                  <p className="text-xs text-slate-500">
                    {new Date(item.createdAt).toLocaleString()}
                  </p>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card>
          <h3 className="text-lg font-semibold text-slate-900">
            Quick Actions
          </h3>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {canAttendanceView ? (
              <Link href="/student/attendance" className="block">
                <Button className="w-full" variant="secondary">
                  View Attendance
                </Button>
              </Link>
            ) : null}
            {canAttendanceView ? (
              <Link href="/student/timetable" className="block">
                <Button className="w-full" variant="secondary">
                  View Timetable
                </Button>
              </Link>
            ) : null}
            {canFinanceView ? (
              <Link href="/student/fees" className="block">
                <Button className="w-full" variant="secondary">
                  Pay Fees
                </Button>
              </Link>
            ) : null}
            {canStudentsView ? (
              <Link href="/student/exams" className="block">
                <Button className="w-full" variant="secondary">
                  Exam Center
                </Button>
              </Link>
            ) : null}
            <Link href="/student/notifications" className="block">
              <Button className="w-full" variant="secondary">
                Notifications
              </Button>
            </Link>
            {canCampusView ? (
              <Link href="/student/campus" className="block">
                <Button className="w-full" variant="secondary">
                  Campus Services
                </Button>
              </Link>
            ) : null}
            {canStudentsView ? (
              <Link href="/student/profile" className="block">
                <Button className="w-full" variant="secondary">
                  View Profile
                </Button>
              </Link>
            ) : null}
          </div>
        </Card>
      </section>
    </div>
  );
}
