'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { useApi } from '@/hooks/useApi';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';

interface Section {
  id: string;
  name: string;
  sectionCode?: string;
}

interface HistorySession {
  id: string;
  date?: string;
  sectionId?: string;
  subjectId?: string;
  attendanceRecords?: Array<{ id: string }>;
}

export default function AttendanceHistoryPage() {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith('/admin');
  const isFacultyRoute = pathname.startsWith('/faculty');

  const backPath = isFacultyRoute
    ? '/faculty/attendance'
    : isAdminRoute
      ? '/admin/attendance'
      : '/attendance';
  const markingPathBase = isFacultyRoute
    ? '/faculty/attendance/marking'
    : isAdminRoute
      ? '/admin/attendance/marking'
      : '/attendance/marking';

  const [sectionId, setSectionId] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const { data: sections } = useApi<Section[]>(
    '/academics/sections?take=200&skip=0',
  );

  const endpoint = useMemo(() => {
    if (!sectionId) return null;
    const query = new URLSearchParams({ sectionId });
    if (fromDate) query.set('startDate', fromDate);
    if (toDate) query.set('endDate', toDate);
    return `/attendance/history?${query.toString()}`;
  }, [sectionId, fromDate, toDate]);

  const { data: payload, loading } = useApi<
    { data?: HistorySession[] } | HistorySession[]
  >(endpoint, {
    staleTimeMs: 10000,
    refetchIntervalMs: 15000,
  });

  const rows = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.data)
      ? payload.data
      : [];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Attendance History
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Session-wise history for selected section and date range.
          </p>
        </div>
        <Link href={backPath}>
          <Button variant="secondary">
            <ArrowLeft className="mr-1 h-4 w-4" />
            Back
          </Button>
        </Link>
      </div>

      <Card>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Section
            </label>
            <select
              value={sectionId}
              onChange={(e) => setSectionId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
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
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              From
            </label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              To
            </label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex items-end">
            <Link
              href={`${markingPathBase}${sectionId ? `?sectionId=${sectionId}` : ''}`}
            >
              <Button variant="secondary" disabled={!sectionId}>
                Open Marking
              </Button>
            </Link>
          </div>
        </div>
      </Card>

      <Card>
        <h2 className="text-lg font-semibold text-slate-900">Sessions</h2>
        <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Session ID</th>
                <th className="px-4 py-3">Records</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {(loading ? [] : rows).map((row) => (
                <tr key={row.id}>
                  <td className="px-4 py-3 text-slate-700">
                    {row.date ? new Date(row.date).toLocaleString() : '-'}
                  </td>
                  <td className="px-4 py-3 text-slate-700">{row.id}</td>
                  <td className="px-4 py-3 text-slate-700">
                    {row.attendanceRecords?.length || 0}
                  </td>
                </tr>
              ))}
              {!loading && rows.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-4 py-5 text-slate-500">
                    No attendance sessions found.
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
