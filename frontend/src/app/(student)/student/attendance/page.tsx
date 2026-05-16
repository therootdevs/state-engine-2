'use client';

import React, { useMemo } from 'react';
import { Card } from '@/components/Card';
import { Alert } from '@/components/Alert';
import { useApi } from '@/hooks/useApi';
import { useAuthStore } from '@/store/auth';
import { hasCapabilityAction } from '@/lib/rbac';

interface AttendanceOverview {
  studentId?: string;
  attendancePercentage?: number;
  recent?: Array<{ id: string; status?: string; recordedAt?: string }>;
  summary?: {
    attendancePercentage?: number | string;
    total?: number;
    present?: number;
    absent?: number;
    late?: number;
    leave?: number;
    totalSessions?: number;
    attendedSessions?: number;
  };
}

interface StudentMe {
  id: string;
}

interface AttendanceReportRow {
  id: string;
  status: string;
  recordedAt: string;
  session?: { sessionDate?: string };
}

interface AttendanceReport {
  data?: AttendanceReportRow[];
  statistics?: {
    total?: number;
    present?: number;
    absent?: number;
    late?: number;
    leave?: number;
    attendancePercentage?: string | number;
  };
}

export default function StudentAttendancePage() {
  const capabilities = useAuthStore((state) => state.capabilities || []);
  const canAttendanceView = hasCapabilityAction(
    capabilities,
    'attendance',
    'view',
  );
  const options = { staleTimeMs: 10000, refetchIntervalMs: 15000 };

  const { data: me } = useApi<StudentMe>(
    canAttendanceView ? '/students/me' : null,
    options,
  );
  const { data: attendanceOverview } = useApi<AttendanceOverview>(
    canAttendanceView ? '/attendance?studentId=me' : null,
    options,
  );
  const { data: report } = useApi<AttendanceReport>(
    canAttendanceView && me?.id ? `/attendance/students/${me.id}/report` : null,
    options,
  );

  const attendance = attendanceOverview || null;

  const percentage = Number(
    attendance?.attendancePercentage ??
      attendance?.summary?.attendancePercentage ??
      0,
  );
  const stats = report?.statistics || attendance?.summary || {};
  const rows = useMemo(
    () => (Array.isArray(report?.data) ? report?.data.slice(0, 12) : []),
    [report],
  );

  return (
    <div className="space-y-4">
      {!canAttendanceView ? (
        <Alert
          type="error"
          message="Attendance access is restricted by your role permissions."
          autoClose={false}
        />
      ) : null}

      <Card>
        <h2 className="text-xl font-bold text-slate-900">My Attendance</h2>
        <p className="mt-1 text-sm text-slate-600">
          Overview and detailed attendance records for your account.
        </p>
      </Card>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Card>
          <p className="text-sm text-slate-600">Attendance Percentage</p>
          <p className="mt-2 text-4xl font-bold text-slate-900">
            {Math.round(percentage)}%
          </p>
        </Card>
        <Card>
          <p className="text-sm text-slate-600">Total Sessions</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {Number(stats.total || 0)}
          </p>
        </Card>
        <Card>
          <p className="text-sm text-slate-600">Present / Late</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {Number(stats.present || 0)} / {Number(stats.late || 0)}
          </p>
        </Card>
      </div>

      <Card>
        <h3 className="text-lg font-semibold text-slate-900">
          Recent Attendance Records
        </h3>
        <div className="mt-3 space-y-2">
          {rows.map((item) => (
            <div
              key={item.id}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
            >
              <p className="font-semibold text-slate-900">{item.status}</p>
              <p className="text-xs text-slate-600">
                {item.session?.sessionDate
                  ? new Date(item.session.sessionDate).toLocaleDateString()
                  : '-'}{' '}
                • {new Date(item.recordedAt).toLocaleString()}
              </p>
            </div>
          ))}
          {rows.length === 0 ? (
            <p className="text-sm text-slate-500">
              No attendance records available.
            </p>
          ) : null}
        </div>
      </Card>
    </div>
  );
}

