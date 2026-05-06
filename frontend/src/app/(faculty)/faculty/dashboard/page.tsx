'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckSquare, Clock3, Users2 } from 'lucide-react';
import apiClient from '@/lib/api';
import { Card, MetricCard } from '@/components/Card';
import { Button } from '@/components/Button';
import { useAuthStore } from '@/store/auth';
import { hasCapabilityAction } from '@/lib/rbac';

interface Envelope<T> {
  statusCode: number;
  message: string;
  data: T;
}

interface StudentRow {
  id: string;
  user?: { firstName?: string; lastName?: string };
}

interface AttendanceSession {
  id: string;
  date?: string;
  subjectId?: string;
  sectionId?: string;
}

export default function FacultyDashboardPage() {
  const capabilities = useAuthStore((state) => state.capabilities || []);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [sessions, setSessions] = useState<AttendanceSession[]>([]);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        setLoading(true);
        setError(null);

        const emptySessionEnvelope: Envelope<{ data: AttendanceSession[] }> = {
          statusCode: 200,
          message: 'Fallback empty sessions',
          data: { data: [] },
        };

        const [studentRes, sessionRes] = await Promise.all([
          apiClient.get<Envelope<{ data?: StudentRow[] } | StudentRow[]>>(
            '/students?take=20&skip=0',
          ),
          apiClient
            .get<
              Envelope<{ data?: AttendanceSession[] } | AttendanceSession[]>
            >('/attendance/sessions?take=10&skip=0')
            .catch(() => ({ data: emptySessionEnvelope })),
        ]);

        const studentPayload = studentRes.data.data;
        const sessionPayload = sessionRes.data.data;

        const studentList = Array.isArray(studentPayload)
          ? studentPayload
          : Array.isArray(studentPayload?.data)
            ? studentPayload.data
            : [];

        const attendanceSessions = Array.isArray(sessionPayload)
          ? sessionPayload
          : Array.isArray(sessionPayload?.data)
            ? sessionPayload.data
            : [];

        if (!active) return;

        setStudents(studentList);
        setSessions(attendanceSessions);
      } catch (err: any) {
        if (!active) return;
        setError(err?.message || 'Unable to load faculty operations');
      } finally {
        if (active) setLoading(false);
      }
    };

    load();

    return () => {
      active = false;
    };
  }, []);

  const today = new Date().toDateString();
  const todaysSessions = sessions.filter((item) => {
    if (!item.date) return false;
    return new Date(item.date).toDateString() === today;
  });
  const canAttendanceView = hasCapabilityAction(
    capabilities,
    'attendance',
    'view',
  );
  const canAttendanceOperate =
    hasCapabilityAction(capabilities, 'attendance', 'create') ||
    hasCapabilityAction(capabilities, 'attendance', 'update');
  const canStudentsView = hasCapabilityAction(capabilities, 'students', 'view');

  return (
    <div className="space-y-5">
      {error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
          {error}
        </div>
      ) : null}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <MetricCard
          title="Assigned Students"
          value={loading ? '...' : students.length}
          subtitle="Scoped learners"
          icon={Users2}
          tone="neutral"
        />
        <MetricCard
          title="Today Sessions"
          value={loading ? '...' : todaysSessions.length}
          subtitle="Attendance windows"
          icon={Clock3}
          tone={todaysSessions.length > 0 ? 'success' : 'warning'}
        />
        <MetricCard
          title="Primary Task"
          value="Mark Attendance"
          subtitle="1-click access"
          icon={CheckSquare}
          tone="success"
        />
      </section>

      <Card>
        <h2 className="text-lg font-semibold text-slate-900">
          Today First Workflow
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Faculty UX is optimized for fast daily execution in 1-2 actions.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {canAttendanceOperate ? (
            <Link href="/faculty/attendance/marking" className="block">
              <Button className="h-14 w-full text-base" variant="primary">
                Mark Attendance
              </Button>
            </Link>
          ) : null}
          {canStudentsView ? (
            <Link href="/faculty/students" className="block">
              <Button className="h-14 w-full text-base" variant="secondary">
                Open Assigned Students
              </Button>
            </Link>
          ) : null}
          {canAttendanceView ? (
            <Link href="/faculty/timetable" className="block">
              <Button className="h-14 w-full text-base" variant="secondary">
                View Timetable
              </Button>
            </Link>
          ) : null}
          {canAttendanceView ? (
            <Link href="/faculty/attendance/history" className="block">
              <Button className="h-14 w-full text-base" variant="secondary">
                Attendance History
              </Button>
            </Link>
          ) : null}
          <Link href="/faculty/exams" className="block">
            <Button className="h-14 w-full text-base" variant="secondary">
              Exam Operations
            </Button>
          </Link>
          <Link href="/faculty/notifications" className="block">
            <Button className="h-14 w-full text-base" variant="secondary">
              Notifications
            </Button>
          </Link>
          <Link href="/faculty/operations" className="block">
            <Button className="h-14 w-full text-base" variant="secondary">
              Faculty Operations
            </Button>
          </Link>
        </div>
      </Card>

      <Card>
        <h2 className="text-lg font-semibold text-slate-900">
          Quick Student Snapshot
        </h2>
        <div className="mt-3 space-y-2">
          {(loading || !canStudentsView ? [] : students.slice(0, 6)).map(
            (student) => (
              <div
                key={student.id}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
              >
                {(student.user?.firstName || '').trim()}{' '}
                {(student.user?.lastName || '').trim()}
              </div>
            ),
          )}
          {!loading && canStudentsView && students.length === 0 ? (
            <p className="text-sm text-slate-500">
              No assigned students found.
            </p>
          ) : null}
          {!canStudentsView ? (
            <p className="text-sm text-slate-500">
              Student roster access is restricted by your permissions.
            </p>
          ) : null}
        </div>
      </Card>
    </div>
  );
}
