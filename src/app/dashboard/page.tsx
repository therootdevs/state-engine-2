'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { clearStoredToken, isAuthenticated } from '@/lib/auth';

type StudentRecord = {
  id: string;
  isActive?: boolean;
  registrationNo?: string;
  createdAt?: string;
};

type FeeDemandRecord = {
  id: string;
  studentId?: string;
  amount?: number;
  status?: 'PENDING' | 'PAID' | 'PARTIAL' | 'OVERDUE';
  createdAt?: string;
  dueDate?: string;
};

type AttendanceSessionRecord = {
  id: string;
  sessionType?: string;
  sessionDate?: string;
  totalStudents?: number;
  records?: { id: string }[];
  createdAt?: string;
};

type DashboardState = {
  activeStudents: StudentRecord[];
  inactiveStudents: StudentRecord[];
  feeDemands: FeeDemandRecord[];
  attendanceSessions: AttendanceSessionRecord[];
};

const EMPTY_STATE: DashboardState = {
  activeStudents: [],
  inactiveStudents: [],
  feeDemands: [],
  attendanceSessions: [],
};

function extractArrayPayload<T>(payload: unknown): T[] {
  return Array.isArray(payload) ? (payload as T[]) : [];
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
}

function formatShortDate(value?: string) {
  if (!value) {
    return 'Recently';
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return 'Recently';
  }

  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
  }).format(date);
}

export default function DashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [ready, setReady] = useState(false);
  const [dashboardState, setDashboardState] =
    useState<DashboardState>(EMPTY_STATE);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
      return;
    }

    setReady(true);
    void fetchData();
  }, [router]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');

      const [studentRes, inactiveStudentRes, feeRes, attendanceRes] =
        await Promise.all([
          api.get('/students', {
            params: {
              take: 1000,
            },
          }),
          api.get('/students/inactive', {
            params: {
              take: 1000,
            },
          }),
          api.get('/finance/fee-demands', {
            params: {
              take: 1000,
            },
          }),
          api.get('/attendance', {
            params: {
              take: 20,
            },
          }),
        ]);

      setDashboardState({
        activeStudents: extractArrayPayload<StudentRecord>(
          studentRes.data?.data,
        ),
        inactiveStudents: extractArrayPayload<StudentRecord>(
          inactiveStudentRes.data?.data,
        ),
        feeDemands: extractArrayPayload<FeeDemandRecord>(feeRes.data?.data),
        attendanceSessions: extractArrayPayload<AttendanceSessionRecord>(
          attendanceRes.data?.data,
        ),
      });
    } catch (err: any) {
      const statusCode = err?.response?.status;

      if (statusCode === 401 || statusCode === 403) {
        clearStoredToken();
        router.push('/login');
        return;
      }

      const message = err?.response?.data?.message;
      setError(
        Array.isArray(message)
          ? message.join(', ')
          : message || 'Unable to load dashboard',
      );
    } finally {
      setLoading(false);
    }
  };

  if (!ready) {
    return <div className="status-shell">Checking session...</div>;
  }

  if (loading) {
    return <div className="status-shell">Loading...</div>;
  }

  const totalStudents =
    dashboardState.activeStudents.length +
    dashboardState.inactiveStudents.length;
  const activeStudents = dashboardState.activeStudents.filter(
    (student) => student.isActive !== false,
  ).length;
  const inactiveStudents = dashboardState.inactiveStudents.length;
  const pendingFeeItems = dashboardState.feeDemands.filter(
    (fee) =>
      fee.status === 'PENDING' ||
      fee.status === 'PARTIAL' ||
      fee.status === 'OVERDUE',
  );
  const pendingFees = pendingFeeItems.reduce(
    (accumulator, fee) => accumulator + (fee.amount || 0),
    0,
  );
  const overdueFees = dashboardState.feeDemands.filter(
    (fee) => fee.status === 'OVERDUE',
  ).length;
  const pendingFeeStudents = new Set(
    pendingFeeItems.map((fee) => fee.studentId).filter(Boolean),
  ).size;
  const incompleteAttendanceSessions = dashboardState.attendanceSessions.filter(
    (session) => {
      const markedCount = session.records?.length || 0;
      return markedCount < (session.totalStudents || 0);
    },
  );
  const recentActions = [
    ...dashboardState.activeStudents.map((student) => ({
      id: `student-${student.id}`,
      timestamp: student.createdAt || '',
      label: `Student ${student.registrationNo || student.id} added`,
      meta: `Student record created on ${formatShortDate(student.createdAt)}`,
    })),
    ...dashboardState.feeDemands.map((fee) => ({
      id: `fee-${fee.id}`,
      timestamp: fee.createdAt || '',
      label: `Fee demand created for ${formatCurrency(fee.amount || 0)}`,
      meta: `Due ${formatShortDate(fee.dueDate || fee.createdAt)}`,
    })),
    ...dashboardState.attendanceSessions.map((session) => ({
      id: `attendance-${session.id}`,
      timestamp: session.createdAt || session.sessionDate || '',
      label: `${session.sessionType || 'Attendance'} session marked`,
      meta: `Class date ${formatShortDate(session.sessionDate || session.createdAt)}`,
    })),
  ]
    .sort((left, right) => {
      const leftTime = new Date(left.timestamp).getTime() || 0;
      const rightTime = new Date(right.timestamp).getTime() || 0;
      return rightTime - leftTime;
    })
    .slice(0, 3);

  const actionItems = [
    ...(pendingFeeStudents > 0
      ? [`${pendingFeeStudents} student(s) have pending or overdue fees.`]
      : []),
    ...(incompleteAttendanceSessions.length > 0
      ? [
          `${incompleteAttendanceSessions.length} attendance session(s) still need marking.`,
        ]
      : []),
    ...(inactiveStudents > 0
      ? [`${inactiveStudents} inactive student record(s) need review.`]
      : []),
    ...(overdueFees > 0 ? [`${overdueFees} fee demand(s) are overdue.`] : []),
  ];

  return (
    <main className="dashboard-shell">
      <section className="dashboard-card">
        <div className="dashboard-header">
          <div>
            <h1>Dashboard</h1>
            <p className="dashboard-copy">
              System overview for the current ERP workspace.
            </p>
          </div>

          <button
            type="button"
            className="secondary-button dashboard-logout"
            onClick={async () => {
              try {
                await api.post('/auth/logout');
              } catch {
                // Best-effort cookie clear; continue with local logout.
              }
              clearStoredToken();
              router.push('/login');
            }}
          >
            Logout
          </button>
        </div>

        {error ? <p className="dashboard-error">{error}</p> : null}

        <div className="dashboard-grid">
          <DashboardStatCard
            title="Total Students"
            value={String(totalStudents)}
            tone="neutral"
            note="All student records"
          />
          <DashboardStatCard
            title="Active vs Inactive"
            value={`${activeStudents} / ${inactiveStudents}`}
            tone="positive"
            note="Active / inactive"
          />
          <DashboardStatCard
            title="Pending Fees"
            value={formatCurrency(pendingFees)}
            tone="danger"
            note={`${pendingFeeItems.length} pending demand(s)`}
          />
          <ActionPanel items={actionItems} />
        </div>

        <section className="quick-actions-panel">
          <div className="dashboard-panel-header">
            <div>
              <h2>Quick Actions</h2>
              <p>Move directly from overview to the next task.</p>
            </div>
          </div>

          <div className="quick-actions-row">
            <button
              type="button"
              className="primary-button quick-action-button"
              onClick={() => router.push('/students')}
            >
              + Add Student
            </button>
            <button
              type="button"
              className="secondary-button quick-action-button"
              onClick={() => router.push('/attendance')}
            >
              Mark Attendance
            </button>
            <button
              type="button"
              className="secondary-button quick-action-button"
              onClick={() => router.push('/finance')}
            >
              Create Fee
            </button>
          </div>
        </section>

        <section className="dashboard-panel">
          <div className="dashboard-panel-header">
            <div>
              <h2>Recent Actions</h2>
              <p>Latest system activity from students, fees, and attendance.</p>
            </div>
          </div>

          {recentActions.length > 0 ? (
            <ul className="dashboard-alert-list">
              {recentActions.map((action) => (
                <li key={action.id}>
                  <strong>{action.label}</strong>
                  <span>{action.meta}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="dashboard-placeholder">
              No recent actions yet. As records are created, they will appear
              here.
            </p>
          )}
        </section>
      </section>
    </main>
  );
}

function DashboardStatCard({
  title,
  value,
  note,
  tone,
}: {
  title: string;
  value: string;
  note: string;
  tone: 'neutral' | 'positive' | 'danger';
}) {
  return (
    <article className={`dashboard-stat dashboard-stat-${tone}`}>
      <p className="dashboard-stat-title">{title}</p>
      <h2>{value}</h2>
      <p className="dashboard-stat-note">{note}</p>
    </article>
  );
}

function ActionPanel({ items }: { items: string[] }) {
  return (
    <article className="dashboard-action-panel">
      <p className="dashboard-stat-title">Action Panel</p>
      {items.length > 0 ? (
        <ul className="dashboard-action-list">
          {items.slice(0, 3).map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : (
        <p className="dashboard-stat-note">
          No urgent actions right now. Use a quick action below to keep work
          moving.
        </p>
      )}
    </article>
  );
}
