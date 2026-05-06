'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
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

interface Timetable {
  id: string;
  sectionId: string;
  academicYear: string;
  semester: number;
  validFrom: string;
  validTo: string;
  slots?: any[];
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

export default function AdminTimetablesPage() {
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

      setDepartments(
        Array.isArray(departmentsPayload)
          ? departmentsPayload
          : Array.isArray(departmentsPayload?.data)
            ? departmentsPayload.data
            : [],
      );

      setSections(
        Array.isArray(sectionsPayload)
          ? sectionsPayload
          : Array.isArray(sectionsPayload?.data)
            ? sectionsPayload.data
            : [],
      );

      setTimetables(
        Array.isArray(timetablesPayload)
          ? timetablesPayload
          : Array.isArray(timetablesPayload?.data)
            ? timetablesPayload.data
            : [],
      );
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
        setSubjects(
          Array.isArray(payload)
            ? payload
            : Array.isArray(payload?.data)
              ? payload.data
              : [],
        );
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
        .filter(
          (section) => !departmentId || section.departmentId === departmentId,
        )
        .map((section) => ({
          value: section.id,
          label: `${section.name}${section.sectionCode ? ` (${section.sectionCode})` : ''}`,
        })),
    ],
    [sections, departmentId],
  );

  const departmentOptions = useMemo(
    () => [
      { value: '', label: 'Select Department' },
      ...departments.map((department) => ({
        value: department.id,
        label: `${department.name} (${department.code})`,
      })),
    ],
    [departments],
  );

  const subjectOptions = useMemo(
    () => [
      { value: '', label: 'Select Subject' },
      ...subjects.map((subject) => ({
        value: subject.id,
        label: `${subject.code} - ${subject.name}`,
      })),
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
    (assignment) => !!assignment?.subjectId,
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

      const timetableId = createResponse.data?.data?.id;
      if (!timetableId)
        throw new Error('Timetable created but no timetable id returned');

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
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/academics"
          className="inline-flex items-center gap-1 text-sky-600 hover:text-sky-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Academics
        </Link>
        <h1 className="mt-3 text-3xl font-bold text-slate-900">Timetables</h1>
        <p className="mt-1 text-sm text-slate-600">
          Create a clear Monday-Friday timetable with fixed 8:00 to 16:00
          structure.
        </p>
      </div>

      {error ? (
        <Alert
          type="error"
          title="Timetable Error"
          message={error}
          onClose={() => setError('')}
        />
      ) : null}

      <Card>
        <CardHeader
          title="Create Timetable"
          subtitle="Year, Department, Section and Subject scheduler (Mon-Fri, 6 lectures/day)"
        />
        <CardBody>
          <div className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-3">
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

          <div className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-3">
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

          <div className="mb-5 rounded-xl border border-sky-200 bg-sky-50 p-4">
            <p className="text-sm font-semibold text-sky-900">
              Daily Structure (08:00 to 16:00)
            </p>
            <p className="mt-1 text-xs text-sky-800">
              6 lecture slots of 1 hour each, with short break ({SHORT_BREAK})
              and long break ({LONG_BREAK}).
            </p>
            <p className="mt-1 text-xs text-sky-800">
              Progress: {filledSlotsCount}/{totalLectureCells} lecture slots
              assigned.
            </p>
            <p className="mt-1 text-xs text-sky-800">
              For each slot: choose Subject, then optionally set Faculty and
              Room.
            </p>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full min-w-[1220px] bg-white text-sm">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  <th className="w-44 px-3 py-3 text-left font-semibold text-slate-900">
                    Time Slot
                  </th>
                  {DAYS.map((day) => (
                    <th
                      key={day.value}
                      className="min-w-[150px] px-3 py-3 text-left font-semibold text-slate-900"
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
                      className="align-top border-b border-slate-100"
                    >
                      <td className="px-3 py-3">
                        <p className="font-semibold text-slate-900">
                          {slot.label}
                        </p>
                        <p className="text-xs text-slate-600">{slot.time}</p>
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
                              className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-sky-500/20"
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
                              className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-sky-500/20"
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
                        <tr className="border-b border-orange-100 bg-orange-50">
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
                        <tr className="border-b border-amber-100 bg-amber-50">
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
            >
              Create Timetable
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
            <p className="text-slate-600">Loading...</p>
          ) : timetables.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-slate-200 bg-slate-50">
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
                  {timetables.map((timetable) => (
                    <tr
                      key={timetable.id}
                      className="border-b border-slate-200"
                    >
                      <td className="px-4 py-2">
                        {timetable.section?.name ||
                          sections.find(
                            (section) => section.id === timetable.sectionId,
                          )?.name ||
                          '-'}
                      </td>
                      <td className="px-4 py-2">
                        {timetable.section?.department?.code || '-'}
                      </td>
                      <td className="px-4 py-2">{timetable.academicYear}</td>
                      <td className="px-4 py-2">{timetable.semester}</td>
                      <td className="px-4 py-2">
                        {timetable.slots?.length || 0}
                      </td>
                      <td className="px-4 py-2">
                        {new Date(timetable.validFrom).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-2">
                        {new Date(timetable.validTo).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-slate-600">No timetables yet.</p>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
