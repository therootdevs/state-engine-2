'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import apiClient from '@/lib/api';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { useApi } from '@/hooks/useApi';
import { Alert } from '@/components/Alert';
import { useAuthStore } from '@/store/auth';
import { hasCapabilityAction } from '@/lib/rbac';

interface Section {
  id: string;
  name: string;
  sectionCode?: string;
  department?: { name?: string };
}

interface AttendanceSession {
  id: string;
  date?: string;
  sectionId?: string;
  subjectId?: string;
}

interface CorrectionRequest {
  id: string;
  status: 'REQUESTED' | 'APPROVED' | 'REJECTED';
  reason?: string;
  requestedBy?: { firstName?: string; lastName?: string };
  attendanceSession?: { date?: string; section?: { name?: string } };
}

export default function FacultyAttendancePage() {
  const capabilities = useAuthStore((state) => state.capabilities || []);
  const [sectionId, setSectionId] = useState('');
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const options = { staleTimeMs: 10000, refetchIntervalMs: 15000 };

  const { data: sessionsPayload } = useApi<
    { data?: AttendanceSession[] } | AttendanceSession[]
  >('/attendance/sessions?take=20&skip=0', options);
  const { data: sections } = useApi<Section[]>(
    '/academics/sections?take=200&skip=0',
    options,
  );
  const { data: corrections, refetch: refetchCorrections } = useApi<
    CorrectionRequest[]
  >('/attendance/corrections?status=REQUESTED', options);

  const sessions = Array.isArray(sessionsPayload)
    ? sessionsPayload
    : Array.isArray(sessionsPayload?.data)
      ? sessionsPayload.data
      : [];

  const today = new Date().toDateString();
  const todaysSessions = sessions.filter((item) =>
    item.date ? new Date(item.date).toDateString() === today : false,
  );
  const pendingCorrections = corrections || [];
  const canAttendanceView = hasCapabilityAction(
    capabilities,
    'attendance',
    'view',
  );
  const canAttendanceCreate = hasCapabilityAction(
    capabilities,
    'attendance',
    'create',
  );
  const canAttendanceUpdate = hasCapabilityAction(
    capabilities,
    'attendance',
    'update',
  );
  const canAttendanceOperate = canAttendanceCreate || canAttendanceUpdate;

  const selectedSectionName = useMemo(() => {
    if (!sectionId) return '';
    const section = (sections || []).find((item) => item.id === sectionId);
    return section?.name || '';
  }, [sections, sectionId]);

  const reviewCorrection = async (
    id: string,
    decision: 'APPROVE' | 'REJECT',
  ) => {
    if (!canAttendanceUpdate) {
      setNotice({
        type: 'error',
        message: 'You do not have permission to review correction requests.',
      });
      return;
    }
    try {
      setReviewingId(id);
      setNotice(null);
      await apiClient.post(`/attendance/corrections/${id}/review`, {
        decision,
        reviewRemarks:
          decision === 'APPROVE'
            ? 'Approved by faculty'
            : 'Rejected by faculty',
      });
      await refetchCorrections();
      setNotice({
        type: 'success',
        message: `Correction ${decision.toLowerCase()}d successfully`,
      });
    } catch (err: any) {
      setNotice({
        type: 'error',
        message: err?.message || 'Failed to review correction request',
      });
    } finally {
      setReviewingId(null);
    }
  };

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
        <h2 className="text-xl font-bold text-slate-900">
          Attendance Operations
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Daily marking, session tracking, and correction review for faculty.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {canAttendanceOperate ? (
            <Link href="/faculty/attendance/marking" className="block">
              <Button variant="primary" className="w-full">
                Open Marking Screen
              </Button>
            </Link>
          ) : null}
          {canAttendanceView ? (
            <Link href="/faculty/attendance/history" className="block">
              <Button variant="secondary" className="w-full">
                Open History
              </Button>
            </Link>
          ) : null}
          {canAttendanceView ? (
            <Link href="/faculty/timetable" className="block">
              <Button variant="secondary" className="w-full">
                Open Timetable
              </Button>
            </Link>
          ) : null}
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {canAttendanceView ? (
            <Link href="/faculty/attendance/heatmap" className="block">
              <Button variant="secondary" className="w-full">
                Attendance Heatmap
              </Button>
            </Link>
          ) : null}
          {canAttendanceUpdate ? (
            <Link href="/faculty/attendance/governance" className="block">
              <Button variant="secondary" className="w-full">
                Governance
              </Button>
            </Link>
          ) : null}
        </div>
      </Card>

      {notice ? (
        <Alert
          type={notice.type}
          message={notice.message}
          autoClose={false}
          onClose={() => setNotice(null)}
        />
      ) : null}

      <Card>
        <h3 className="text-lg font-semibold text-slate-900">
          Start Marking by Section
        </h3>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="w-full sm:max-w-md">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Section
            </label>
            <select
              value={sectionId}
              onChange={(e) => setSectionId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/30"
            >
              <option value="">Select section</option>
              {(sections || []).map((section) => (
                <option key={section.id} value={section.id}>
                  {section.name}
                  {section.sectionCode ? ` (${section.sectionCode})` : ''}
                </option>
              ))}
            </select>
          </div>
          {canAttendanceOperate ? (
            <Link
              href={`/faculty/attendance/marking${sectionId ? `?sectionId=${sectionId}` : ''}`}
            >
              <Button variant="primary" disabled={!sectionId}>
                Go To Marking
              </Button>
            </Link>
          ) : (
            <Button variant="secondary" disabled>
              Marking Restricted
            </Button>
          )}
          {selectedSectionName ? (
            <p className="text-sm text-slate-600">
              Selected: {selectedSectionName}
            </p>
          ) : null}
        </div>
      </Card>

      <Card>
        <h3 className="text-lg font-semibold text-slate-900">
          Recent Sessions
        </h3>
        <div className="mt-3 space-y-2">
          {sessions.slice(0, 8).map((session) => (
            <div
              key={session.id}
              className="rounded-lg border border-slate-200 bg-white p-3"
            >
              <p className="text-sm font-semibold text-slate-900">
                Session {session.id.slice(0, 8)}
              </p>
              <p className="text-xs text-slate-600">
                {session.date
                  ? new Date(session.date).toLocaleString()
                  : 'Date unavailable'}
              </p>
            </div>
          ))}
          {sessions.length === 0 ? (
            <p className="text-sm text-slate-500">No sessions available.</p>
          ) : null}
        </div>
        <p className="mt-3 text-xs text-slate-500">
          Today sessions: {todaysSessions.length}
        </p>
      </Card>

      <Card>
        <h3 className="text-lg font-semibold text-slate-900">
          Pending Correction Requests
        </h3>
        <div className="mt-3 space-y-2">
          {pendingCorrections.slice(0, 10).map((item) => (
            <div
              key={item.id}
              className="rounded-lg border border-slate-200 bg-white p-3"
            >
              <p className="text-sm font-semibold text-slate-900">
                {(item.requestedBy?.firstName || '').trim()}{' '}
                {(item.requestedBy?.lastName || '').trim()}
              </p>
              <p className="text-xs text-slate-600">
                {item.attendanceSession?.section?.name || 'Section'} •{' '}
                {item.attendanceSession?.date
                  ? new Date(item.attendanceSession.date).toLocaleDateString()
                  : 'Unknown date'}
              </p>
              <p className="mt-1 text-xs text-slate-700">
                {item.reason || 'No reason provided'}
              </p>

              <div className="mt-2 flex gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={!canAttendanceUpdate}
                  isLoading={reviewingId === item.id}
                  onClick={() => reviewCorrection(item.id, 'APPROVE')}
                >
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={!canAttendanceUpdate}
                  isLoading={reviewingId === item.id}
                  onClick={() => reviewCorrection(item.id, 'REJECT')}
                >
                  Reject
                </Button>
              </div>
            </div>
          ))}
          {pendingCorrections.length === 0 ? (
            <p className="text-sm text-slate-500">
              No pending correction requests.
            </p>
          ) : null}
        </div>

        <div className="mt-4">
          {canAttendanceView ? (
            <Link href="/faculty/attendance/history">
              <Button variant="secondary">View Full Attendance History</Button>
            </Link>
          ) : (
            <Button variant="secondary" disabled>
              History Restricted
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}

