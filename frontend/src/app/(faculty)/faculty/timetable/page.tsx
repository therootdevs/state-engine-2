'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useApi } from '@/hooks/useApi';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { useAuthStore } from '@/store/auth';
import { hasCapabilityAction } from '@/lib/rbac';

interface TimetableRow {
  id: string;
  academicYear?: string;
  semester?: number;
  sectionId: string;
  section?: {
    id: string;
    name?: string;
    sectionCode?: string;
    department?: { name?: string; code?: string };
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

export default function FacultyTimetablePage() {
  const capabilities = useAuthStore((state) => state.capabilities || []);
  const [selectedTimetableId, setSelectedTimetableId] = useState('');
  const [selectedSectionId, setSelectedSectionId] = useState('');
  const [dayOfWeek, setDayOfWeek] = useState(
    new Date().getDay() === 0 ? 1 : Math.min(new Date().getDay(), 5),
  );
  const canAttendanceOperate =
    hasCapabilityAction(capabilities, 'attendance', 'create') ||
    hasCapabilityAction(capabilities, 'attendance', 'update');

  const options = { staleTimeMs: 10000, refetchIntervalMs: 15000 };
  const { data: timetablePayload, loading } = useApi<
    { data?: TimetableRow[] } | TimetableRow[]
  >('/timetables?take=200&skip=0', options);

  const timetables = useMemo(
    () =>
      Array.isArray(timetablePayload)
        ? timetablePayload
        : Array.isArray(timetablePayload?.data)
          ? timetablePayload.data
          : [],
    [timetablePayload],
  );

  const selectedTimetable = useMemo(
    () => timetables.find((item) => item.id === selectedTimetableId) || null,
    [timetables, selectedTimetableId],
  );

  const resolvedTimetableId = selectedTimetableId || timetables[0]?.id || '';
  const resolvedSectionId =
    selectedSectionId ||
    selectedTimetable?.sectionId ||
    timetables[0]?.sectionId ||
    '';

  const { data: daySlotsPayload } = useApi<DaySlot[] | { data?: DaySlot[] }>(
    resolvedTimetableId
      ? `/timetables/${resolvedTimetableId}/day/${dayOfWeek}`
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

  const sortedSlots = [...daySlots].sort(
    (a, b) => a.lectureIndex - b.lectureIndex,
  );

  return (
    <div className="space-y-5">
      <Card>
        <h2 className="text-xl font-bold text-slate-900">Faculty Timetable</h2>
        <p className="mt-1 text-sm text-slate-600">
          Track daily classes and jump to attendance marking in one step.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Timetable
            </label>
            <select
              value={selectedTimetableId}
              onChange={(e) => {
                setSelectedTimetableId(e.target.value);
                const target = timetables.find(
                  (item) => item.id === e.target.value,
                );
                setSelectedSectionId(target?.sectionId || '');
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              {timetables.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.section?.sectionCode ||
                    item.section?.name ||
                    item.sectionId}{' '}
                  - Sem {item.semester || '-'}
                </option>
              ))}
            </select>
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

          <div className="flex items-end">
            <Link
              href={`/faculty/attendance/marking${resolvedSectionId ? `?sectionId=${resolvedSectionId}` : ''}`}
            >
              <Button
                variant="primary"
                disabled={!resolvedSectionId || !canAttendanceOperate}
              >
                Mark Attendance For This Section
              </Button>
            </Link>
          </div>
        </div>
      </Card>

      <Card>
        <h3 className="text-lg font-semibold text-slate-900">Day Schedule</h3>
        <p className="mt-1 text-sm text-slate-600">
          {selectedTimetable?.section?.name ||
            selectedTimetable?.sectionId ||
            'Section'}
          {selectedTimetable?.section?.department?.name
            ? ` • ${selectedTimetable.section.department.name}`
            : ''}
        </p>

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

