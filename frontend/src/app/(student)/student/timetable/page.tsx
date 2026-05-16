'use client';

import React, { useMemo, useState } from 'react';
import { Card } from '@/components/Card';
import { Alert } from '@/components/Alert';
import { useApi } from '@/hooks/useApi';
import { useAuthStore } from '@/store/auth';
import { hasCapabilityAction } from '@/lib/rbac';

interface StudentMe {
  id: string;
  enrollments?: Array<{
    sectionId?: string;
    section?: {
      id: string;
      name?: string;
      sectionCode?: string;
      department?: { name?: string };
    };
  }>;
}

interface TimetableRow {
  id: string;
  sectionId: string;
  academicYear?: string;
  semester?: number;
  section?: {
    id: string;
    name?: string;
    sectionCode?: string;
    department?: { name?: string };
  };
}

interface DaySlot {
  id: string;
  lectureIndex: number;
  subject?: { name?: string; code?: string };
  room?: string;
  faculty?: string;
}

const dayOptions = [
  { label: 'Monday', value: 0 },
  { label: 'Tuesday', value: 1 },
  { label: 'Wednesday', value: 2 },
  { label: 'Thursday', value: 3 },
  { label: 'Friday', value: 4 },
  { label: 'Saturday', value: 5 },
];

export default function StudentTimetablePage() {
  const capabilities = useAuthStore((state) => state.capabilities || []);
  const canAttendanceView = hasCapabilityAction(
    capabilities,
    'attendance',
    'view',
  );
  const [dayOfWeek, setDayOfWeek] = useState(
    new Date().getDay() === 0 ? 1 : Math.min(new Date().getDay(), 5),
  );

  const options = { staleTimeMs: 10000, refetchIntervalMs: 15000 };
  const { data: me } = useApi<StudentMe>('/students/me', options);
  const { data: timetablePayload, loading } = useApi<
    { data?: TimetableRow[] } | TimetableRow[]
  >(canAttendanceView ? '/timetables?take=200&skip=0' : null, options);

  const timetables = Array.isArray(timetablePayload)
    ? timetablePayload
    : Array.isArray(timetablePayload?.data)
      ? timetablePayload.data
      : [];

  const enrolledSectionIds = new Set(
    (me?.enrollments || [])
      .map((item) => item.sectionId || item.section?.id)
      .filter(Boolean) as string[],
  );

  const studentTimetables = timetables.filter((item) =>
    enrolledSectionIds.has(item.sectionId),
  );
  const activeTimetable = studentTimetables[0] || null;

  const { data: daySlotsPayload } = useApi<DaySlot[] | { data?: DaySlot[] }>(
    canAttendanceView && activeTimetable
      ? `/timetables/${activeTimetable.id}/day/${dayOfWeek}`
      : null,
    options,
  );

  const daySlots = useMemo(
    () =>
      Array.isArray(daySlotsPayload)
        ? daySlotsPayload
        : Array.isArray(daySlotsPayload?.data)
          ? daySlotsPayload.data
          : [],
    [daySlotsPayload],
  );

  const sortedSlots = useMemo(
    () => [...daySlots].sort((a, b) => a.lectureIndex - b.lectureIndex),
    [daySlots],
  );

  return (
    <div className="space-y-5">
      {!canAttendanceView ? (
        <Alert
          type="error"
          message="Timetable access is restricted by your role permissions."
          autoClose={false}
        />
      ) : null}

      <Card>
        <h2 className="text-xl font-bold text-slate-900">My Timetable</h2>
        <p className="mt-1 text-sm text-slate-600">
          View your class schedule by day and section.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Section
            </p>
            <p className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
              {activeTimetable?.section?.name ||
                activeTimetable?.sectionId ||
                'No section mapped'}
            </p>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Day
            </label>
            <select
              value={dayOfWeek}
              onChange={(e) => setDayOfWeek(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              {dayOptions.map((day) => (
                <option key={day.value} value={day.value}>
                  {day.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Academic Period
            </p>
            <p className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
              {activeTimetable
                ? `${activeTimetable.academicYear || '-'} • Sem ${activeTimetable.semester || '-'}`
                : '-'}
            </p>
          </div>
        </div>
      </Card>

      <Card>
        <h3 className="text-lg font-semibold text-slate-900">Day Schedule</h3>
        <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Lecture</th>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3">Faculty</th>
                <th className="px-4 py-3">Room</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {(loading ? [] : sortedSlots).map((slot) => (
                <tr key={slot.id}>
                  <td className="px-4 py-3 text-slate-700">
                    Lecture {slot.lectureIndex + 1}
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {slot.subject?.name || '-'}
                    <span className="ml-1 text-xs text-slate-500">
                      {slot.subject?.code ? `(${slot.subject.code})` : ''}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {slot.faculty || '-'}
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {slot.room || '-'}
                  </td>
                </tr>
              ))}
              {!loading && sortedSlots.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-5 text-slate-500">
                    No slots scheduled for selected day.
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

