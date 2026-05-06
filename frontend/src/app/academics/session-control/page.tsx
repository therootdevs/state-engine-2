'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useApi, useMutation } from '@/hooks/useApi';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { Alert } from '@/components/Alert';

interface AcademicSession {
  id: string;
  name: string;
  code: string;
  status: 'DRAFT' | 'ACTIVE' | 'LOCKED' | 'ARCHIVED';
  isFinanceLocked: boolean;
  isAttendanceLocked: boolean;
  isExamLocked: boolean;
}

export default function SessionControlPage() {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [notice, setNotice] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const { data, refetch } = useApi<AcademicSession[]>('/academics/sessions');
  const { mutate: createSession, loading: creating } = useMutation<any, any>(
    'post',
    '/academics/sessions',
  );

  const sessions = useMemo(() => data || [], [data]);

  const onCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    if (!name || !code || !startDate || !endDate) {
      setNotice({ type: 'error', message: 'All fields are required' });
      return;
    }

    try {
      await createSession({ name, code, startDate, endDate });
      setNotice({ type: 'success', message: 'Academic session created' });
      setName('');
      setCode('');
      setStartDate('');
      setEndDate('');
      await refetch();
    } catch (err: any) {
      const message = Array.isArray(err?.message)
        ? err.message.join(', ')
        : err?.message || 'Failed to create session';
      setNotice({ type: 'error', message });
    }
  };

  const toggleLock = async (
    session: AcademicSession,
    field: 'isFinanceLocked' | 'isAttendanceLocked' | 'isExamLocked',
  ) => {
    setNotice(null);
    try {
      await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000/api'}/academics/sessions/${session.id}/locks`,
        {
          method: 'PUT',
          credentials: 'include', // CRITICAL: Send httpOnly cookie with request
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            [field]: !session[field],
          }),
        },
      );
      await refetch();
    } catch {
      setNotice({ type: 'error', message: 'Failed to update lock' });
    }
  };

  const activate = async (sessionId: string) => {
    setNotice(null);
    try {
      await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000/api'}/academics/sessions/${sessionId}/locks`,
        {
          method: 'PUT',
          credentials: 'include', // CRITICAL: Send httpOnly cookie with request
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ status: 'ACTIVE' }),
        },
      );
      setNotice({ type: 'success', message: 'Session activated' });
      await refetch();
    } catch {
      setNotice({ type: 'error', message: 'Failed to activate session' });
    }
  };

  return (
    <ProtectedRoute>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-neutral-900">
              Academic Session Control
            </h1>
            <p className="text-neutral-600 mt-1">
              Activate and lock operational modules per session
            </p>
          </div>
          <Link href="/academics">
            <Button variant="secondary">Back To Academics</Button>
          </Link>
        </div>

        {notice && (
          <div className="mb-4">
            <Alert
              type={notice.type}
              message={notice.message}
              autoClose={false}
              onClose={() => setNotice(null)}
            />
          </div>
        )}

        <Card className="mb-6">
          <CardHeader title="Create Session" />
          <CardBody>
            <form
              className="grid grid-cols-1 md:grid-cols-5 gap-3"
              onSubmit={onCreate}
            >
              <Input
                label="Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <Input
                label="Code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
              />
              <Input
                label="Start"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
              <Input
                label="End"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
              />
              <div className="flex items-end">
                <Button
                  type="submit"
                  isLoading={creating}
                  disabled={creating}
                  className="w-full"
                >
                  Create
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Session Locks"
            subtitle={`${sessions.length} sessions`}
          />
          <CardBody>
            {sessions.length === 0 ? (
              <p className="text-neutral-600">No sessions configured.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-neutral-200">
                      <th className="text-left px-2 py-2">Session</th>
                      <th className="text-left px-2 py-2">Status</th>
                      <th className="text-center px-2 py-2">Finance</th>
                      <th className="text-center px-2 py-2">Attendance</th>
                      <th className="text-center px-2 py-2">Exams</th>
                      <th className="text-center px-2 py-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sessions.map((session) => (
                      <tr
                        key={session.id}
                        className="border-b border-neutral-100"
                      >
                        <td className="px-2 py-2">
                          {session.name} ({session.code})
                        </td>
                        <td className="px-2 py-2">{session.status}</td>
                        <td className="px-2 py-2 text-center">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() =>
                              toggleLock(session, 'isFinanceLocked')
                            }
                          >
                            {session.isFinanceLocked ? 'Locked' : 'Open'}
                          </Button>
                        </td>
                        <td className="px-2 py-2 text-center">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() =>
                              toggleLock(session, 'isAttendanceLocked')
                            }
                          >
                            {session.isAttendanceLocked ? 'Locked' : 'Open'}
                          </Button>
                        </td>
                        <td className="px-2 py-2 text-center">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => toggleLock(session, 'isExamLocked')}
                          >
                            {session.isExamLocked ? 'Locked' : 'Open'}
                          </Button>
                        </td>
                        <td className="px-2 py-2 text-center">
                          <Button
                            size="sm"
                            onClick={() => activate(session.id)}
                            disabled={session.status === 'ACTIVE'}
                          >
                            Set Active
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </ProtectedRoute>
  );
}
