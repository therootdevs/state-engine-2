'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { Input, Select } from '@/components/Input';
import { Button } from '@/components/Button';
import { Alert, ToastManager } from '@/components/Alert';
import apiClient from '@/lib/api';

interface Department {
  id: string;
  name: string;
  code: string;
}

interface Section {
  id: string;
  name: string;
  sectionCode: string;
  departmentId: string;
  department?: {
    id: string;
    name: string;
    code: string;
  };
}

interface Subject {
  id: string;
  name: string;
  code: string;
}

interface TimetableSlot {
  dayOfWeek: number;
  lectureIndex: number;
  subjectId?: string;
  faculty?: string;
  room?: string;
}

interface Timetable {
  id: string;
  sectionId: string;
  academicYear: string;
  semester: number;
  validFrom: string;
  validTo: string;
  slots?: TimetableSlot[];
  section?: {
    id: string;
    name: string;
    sectionCode?: string;
    department?: {
      name: string;
      code: string;
    };
  };
}

interface SlotAssignment {
  subjectId: string;
  faculty: string;
  room: string;
}

const DAYS = [
  { label: 'Monday', value: 0 },
  { label: 'Tuesday', value: 1 },
  { label: 'Wednesday', value: 2 },
  { label: 'Thursday', value: 3 },
  { label: 'Friday', value: 4 },
];

const LECTURE_SLOTS = [
  { lectureIndex: 0, label: 'Lecture 1', time: '08:00 - 09:00' },
  { lectureIndex: 1, label: 'Lecture 2', time: '09:00 - 10:00' },
  { lectureIndex: 2, label: 'Lecture 3', time: '10:30 - 11:30' },
  { lectureIndex: 3, label: 'Lecture 4', time: '11:30 - 12:30' },
  { lectureIndex: 4, label: 'Lecture 5', time: '14:00 - 15:00' },
  { lectureIndex: 5, label: 'Lecture 6', time: '15:00 - 16:00' },
];

const SHORT_BREAK = '10:00 - 10:30';
const LONG_BREAK = '12:30 - 14:00';

const slotKey = (day: number, lectureIndex: number) => `${day}-${lectureIndex}`;
const emptyAssignment = (): SlotAssignment => ({
  subjectId: '',
  faculty: '',
  room: '',
});

export default function TimetablesPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [timetables, setTimetables] = useState<Timetable[]>([]);

  const [departmentId, setDepartmentId] = useState('');
  const [sectionId, setSectionId] = useState('');
  const [academicYear, setAcademicYear] = useState('2026');
  const [semester, setSemester] = useState('1');
  const [validFrom, setValidFrom] = useState('');
  const [validTo, setValidTo] = useState('');
  const [assignments, setAssignments] = useState<
    Record<string, SlotAssignment>
  >({});

  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  const loadMasterData = async () => {
    setLoading(true);
    setError('');

    try {
      const [departmentsRes, sectionsRes, timetablesRes] = await Promise.all([
        apiClient.get('/academics/departments?take=500&skip=0'),
        apiClient.get('/academics/sections?take=500&skip=0'),
        apiClient.get('/timetables?take=100&skip=0'),
      ]);

      const departmentsPayload = departmentsRes.data?.data;
      const sectionsPayload = sectionsRes.data?.data;
      const timetablesPayload = timetablesRes.data?.data;

      const departmentList = Array.isArray(departmentsPayload)
        ? departmentsPayload
        : Array.isArray(departmentsPayload?.data)
          ? departmentsPayload.data
          : [];

      const sectionList = Array.isArray(sectionsPayload)
        ? sectionsPayload
        : Array.isArray(sectionsPayload?.data)
          ? sectionsPayload.data
          : [];

      const timetableList = Array.isArray(timetablesPayload)
        ? timetablesPayload
        : Array.isArray(timetablesPayload?.data)
          ? timetablesPayload.data
          : [];

      setDepartments(departmentList);
      setSections(sectionList);
      setTimetables(timetableList);
    } catch (err: any) {
      setError(err?.message || 'Failed to load timetable data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMasterData();
  }, []);

  useEffect(() => {
    setSectionId('');
    setSubjects([]);
    setAssignments({});
  }, [departmentId]);

  useEffect(() => {
    const loadSectionSubjects = async () => {
      if (!sectionId) {
        setSubjects([]);
        setAssignments({});
        return;
      }

      try {
        const response = await apiClient.get(
          `/academics/sections/${sectionId}/subjects`,
        );
        const payload = response.data?.data;
        const list = Array.isArray(payload)
          ? payload
          : Array.isArray(payload?.data)
            ? payload.data
            : [];
        setSubjects(list);
        setAssignments({});
      } catch (err: any) {
        setSubjects([]);
        setError(
          err?.message || 'Failed to load subjects for selected section',
        );
      }
    };

    loadSectionSubjects();
  }, [sectionId]);

  const sectionOptions = useMemo(
    () => [
      { value: '', label: 'Select Section' },
      ...sections
        .filter((s) => !departmentId || s.departmentId === departmentId)
        .map((s) => ({
          value: s.id,
          label: `${s.name}${s.sectionCode ? ` (${s.sectionCode})` : ''}`,
        })),
    ],
    [sections, departmentId],
  );

  const departmentOptions = useMemo(
    () => [
      { value: '', label: 'Select Department' },
      ...departments.map((d) => ({
        value: d.id,
        label: `${d.name} (${d.code})`,
      })),
    ],
    [departments],
  );

  const subjectOptions = useMemo(
    () => [
      { value: '', label: 'Select Subject' },
      ...subjects.map((s) => ({ value: s.id, label: `${s.code} - ${s.name}` })),
    ],
    [subjects],
  );

  const setSlotSubject = (
    dayOfWeek: number,
    lectureIndex: number,
    subjectId: string,
  ) => {
    const key = slotKey(dayOfWeek, lectureIndex);
    setAssignments((prev) => ({
      ...prev,
      [key]: {
        ...(prev[key] || emptyAssignment()),
        subjectId,
      },
    }));
  };

  const setSlotField = (
    dayOfWeek: number,
    lectureIndex: number,
    field: 'faculty' | 'room',
    value: string,
  ) => {
    const key = slotKey(dayOfWeek, lectureIndex);
    setAssignments((prev) => ({
      ...prev,
      [key]: {
        ...(prev[key] || emptyAssignment()),
        [field]: value,
      },
    }));
  };

  const totalLectureCells = DAYS.length * LECTURE_SLOTS.length;
  const filledSlotsCount = Object.values(assignments).filter(
    (a) => !!a?.subjectId,
  ).length;

  const handleCreate = async () => {
    if (!departmentId || !sectionId || !validFrom || !validTo) {
      setError('Please select department, section and validity dates.');
      return;
    }

    if (subjects.length === 0) {
      setError(
        'No subjects assigned to this section. Assign section subjects first.',
      );
      return;
    }

    if (filledSlotsCount !== totalLectureCells) {
      setError(
        `Please assign all ${totalLectureCells} lecture slots (Mon-Fri, 6 lectures each).`,
      );
      return;
    }

    setError('');
    setCreating(true);

    try {
      const createResponse = await apiClient.post('/timetables', {
        sectionId,
        academicYear,
        semester: Number(semester),
        validFrom,
        validTo,
      });

      const created = createResponse.data?.data;
      const timetableId = created?.id;

      if (!timetableId) {
        throw new Error('Timetable created but no timetable id returned');
      }

      const weeklySlots = DAYS.flatMap((day) =>
        LECTURE_SLOTS.map((slot) => ({
          dayOfWeek: day.value,
          lectureIndex: slot.lectureIndex,
          subjectId:
            assignments[slotKey(day.value, slot.lectureIndex)]?.subjectId,
          faculty:
            assignments[
              slotKey(day.value, slot.lectureIndex)
            ]?.faculty?.trim() || undefined,
          room:
            assignments[slotKey(day.value, slot.lectureIndex)]?.room?.trim() ||
            undefined,
        })),
      );

      await apiClient.post(`/timetables/${timetableId}/schedule-week`, {
        slots: weeklySlots,
      });

      ToastManager.notify({
        type: 'success',
        title: 'Timetable Created',
        message:
          'Weekly timetable created successfully with Monday-Friday schedule.',
      });

      await loadMasterData();
      setAssignments({});
    } catch (err: any) {
      setError(err?.message || 'Failed to create timetable');
    } finally {
      setCreating(false);
    }
  };

  return (
    <ProtectedRoute>
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900">Timetables</h1>
          <p className="text-neutral-600 mt-1">
            Create a clear Monday-Friday timetable with fixed 8:00 to 16:00
            structure.
          </p>
        </div>

        {error && (
          <Alert
            type="error"
            title="Timetable Error"
            message={error}
            onClose={() => setError('')}
          />
        )}

        <Card>
          <CardHeader
            title="Create Timetable"
            subtitle="Year, Department, Section and Subject scheduler (Mon-Fri, 6 lectures/day)"
          />
          <CardBody>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
              <Input
                label="Academic Year"
                placeholder="2026-27"
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
              />
              <Input
                label="Semester"
                type="number"
                min="1"
                max="8"
                placeholder="Semester"
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
              />
              <Select
                label="Department"
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
                options={departmentOptions}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
              <Select
                label="Section"
                value={sectionId}
                onChange={(e) => setSectionId(e.target.value)}
                options={sectionOptions}
              />
              <Input
                label="Valid From"
                type="date"
                value={validFrom}
                onChange={(e) => setValidFrom(e.target.value)}
              />
              <Input
                label="Valid To"
                type="date"
                value={validTo}
                onChange={(e) => setValidTo(e.target.value)}
              />
            </div>

            <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 mb-5">
              <p className="text-sm font-semibold text-blue-900">
                Daily Structure (08:00 to 16:00)
              </p>
              <p className="text-xs text-blue-800 mt-1">
                6 lecture slots of 1 hour each, with short break ({SHORT_BREAK})
                and long break ({LONG_BREAK}).
              </p>
              <p className="text-xs text-blue-800 mt-1">
                Progress: {filledSlotsCount}/{totalLectureCells} lecture slots
                assigned.
              </p>
              <p className="text-xs text-blue-800 mt-1">
                For each slot: choose Subject, then optionally set Faculty and
                Room. Clashes are validated on save.
              </p>
            </div>

            <div className="overflow-x-auto rounded-xl border border-neutral-200">
              <table className="w-full min-w-[1220px] text-sm bg-white">
                <thead className="bg-neutral-50 border-b border-neutral-200">
                  <tr>
                    <th className="px-3 py-3 text-left font-semibold text-neutral-900 w-44">
                      Time Slot
                    </th>
                    {DAYS.map((day) => (
                      <th
                        key={day.value}
                        className="px-3 py-3 text-left font-semibold text-neutral-900 min-w-[150px]"
                      >
                        {day.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {LECTURE_SLOTS.map((slot, rowIndex) => {
                    const row = (
                      <tr
                        key={slot.lectureIndex}
                        className="border-b border-neutral-100 align-top"
                      >
                        <td className="px-3 py-3">
                          <p className="font-semibold text-neutral-900">
                            {slot.label}
                          </p>
                          <p className="text-xs text-neutral-600">
                            {slot.time}
                          </p>
                        </td>
                        {DAYS.map((day) => (
                          <td
                            key={`${day.value}-${slot.lectureIndex}`}
                            className="px-3 py-2"
                          >
                            <div className="space-y-2">
                              <Select
                                value={
                                  assignments[
                                    slotKey(day.value, slot.lectureIndex)
                                  ]?.subjectId || ''
                                }
                                onChange={(e) =>
                                  setSlotSubject(
                                    day.value,
                                    slot.lectureIndex,
                                    e.target.value,
                                  )
                                }
                                options={subjectOptions}
                                disabled={!sectionId || subjects.length === 0}
                              />
                              <input
                                type="text"
                                value={
                                  assignments[
                                    slotKey(day.value, slot.lectureIndex)
                                  ]?.faculty || ''
                                }
                                onChange={(e) =>
                                  setSlotField(
                                    day.value,
                                    slot.lectureIndex,
                                    'faculty',
                                    e.target.value,
                                  )
                                }
                                placeholder="Faculty (optional)"
                                disabled={!sectionId || subjects.length === 0}
                                className="w-full px-3 py-1.5 text-xs border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                              />
                              <input
                                type="text"
                                value={
                                  assignments[
                                    slotKey(day.value, slot.lectureIndex)
                                  ]?.room || ''
                                }
                                onChange={(e) =>
                                  setSlotField(
                                    day.value,
                                    slot.lectureIndex,
                                    'room',
                                    e.target.value,
                                  )
                                }
                                placeholder="Room (optional)"
                                disabled={!sectionId || subjects.length === 0}
                                className="w-full px-3 py-1.5 text-xs border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                              />
                            </div>
                          </td>
                        ))}
                      </tr>
                    );

                    if (rowIndex === 1) {
                      return (
                        <React.Fragment key={`slot-break-${slot.lectureIndex}`}>
                          {row}
                          <tr className="bg-orange-50 border-b border-orange-100">
                            <td
                              className="px-3 py-2 text-sm font-semibold text-orange-800"
                              colSpan={6}
                            >
                              Short Break ({SHORT_BREAK})
                            </td>
                          </tr>
                        </React.Fragment>
                      );
                    }

                    if (rowIndex === 3) {
                      return (
                        <React.Fragment key={`slot-break-${slot.lectureIndex}`}>
                          {row}
                          <tr className="bg-amber-50 border-b border-amber-100">
                            <td
                              className="px-3 py-2 text-sm font-semibold text-amber-800"
                              colSpan={6}
                            >
                              Long Break ({LONG_BREAK})
                            </td>
                          </tr>
                        </React.Fragment>
                      );
                    }

                    return row;
                  })}
                </tbody>
              </table>
            </div>

            <div className="mt-5 flex justify-end">
              <Button
                onClick={handleCreate}
                isLoading={creating}
                disabled={
                  !sectionId || !validFrom || !validTo || subjects.length === 0
                }
                className="bg-[var(--erp-active-orange)] hover:bg-orange-600 focus:ring-orange-500 text-white"
              >
                Create Proper Timetable
              </Button>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Timetable List"
            subtitle={`${timetables.length} records`}
          />
          <CardBody>
            {loading ? (
              <p className="text-neutral-600">Loading...</p>
            ) : timetables.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-neutral-50 border-b border-neutral-200">
                    <tr>
                      <th className="px-4 py-2 text-left">Section</th>
                      <th className="px-4 py-2 text-left">Department</th>
                      <th className="px-4 py-2 text-left">Academic Year</th>
                      <th className="px-4 py-2 text-left">Semester</th>
                      <th className="px-4 py-2 text-left">Slots</th>
                      <th className="px-4 py-2 text-left">Valid From</th>
                      <th className="px-4 py-2 text-left">Valid To</th>
                    </tr>
                  </thead>
                  <tbody>
                    {timetables.map((t) => (
                      <tr key={t.id} className="border-b border-neutral-200">
                        <td className="px-4 py-2">
                          {t.section?.name ||
                            sections.find((s) => s.id === t.sectionId)?.name ||
                            '-'}
                        </td>
                        <td className="px-4 py-2">
                          {t.section?.department?.code || '-'}
                        </td>
                        <td className="px-4 py-2">{t.academicYear}</td>
                        <td className="px-4 py-2">{t.semester}</td>
                        <td className="px-4 py-2">{t.slots?.length || 0}</td>
                        <td className="px-4 py-2">
                          {new Date(t.validFrom).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-2">
                          {new Date(t.validTo).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-neutral-600">No timetables yet.</p>
            )}
          </CardBody>
        </Card>
      </div>
    </ProtectedRoute>
  );
}
