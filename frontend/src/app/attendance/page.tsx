'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useApi, useMutation } from '@/hooks/useApi';
import { Card, CardBody } from '@/components/Card';
import { Button } from '@/components/Button';
import { Input, Select } from '@/components/Input';
import { Badge } from '@/components/Badge';
import { Alert } from '@/components/Alert';
import { Student } from '@/types';
import {
  CheckCircle,
  XCircle,
  Clock,
  Save,
  AlertCircle,
  ChevronRight,
  Filter,
  Users,
  Calendar,
  BarChart3,
  TrendingUp,
} from 'lucide-react';

interface AttendanceRecord {
  studentId: string;
  status: 'present' | 'absent' | 'leave';
}

interface SectionItem {
  id: string;
  name: string;
  academicYear?: string;
  departmentId?: string;
  department?: {
    id: string;
    name: string;
  };
}

interface RosterStudent {
  id: string;
  registrationNo: string;
  name: string;
  rollNumber: number;
}

interface AttendanceStats {
  present: number;
  absent: number;
  leave: number;
  total: number;
}

export default function AttendancePage() {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedAcademicYear, setSelectedAcademicYear] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [section, setSection] = useState('');
  const [attendance, setAttendance] = useState<
    Record<string, AttendanceRecord>
  >({});
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [view, setView] = useState<'mark' | 'reports' | 'history'>('mark');

  // Fetch sections
  const { data: sections } = useApi<SectionItem[]>(
    '/academics/sections?take=500&skip=0',
  );

  const availableAcademicYears = useMemo(() => {
    const values = new Set<string>();
    (sections || []).forEach((s) => {
      if (s.academicYear) values.add(s.academicYear);
    });
    return Array.from(values).sort();
  }, [sections]);

  const departmentOptions = useMemo(() => {
    const map = new Map<string, string>();
    (sections || []).forEach((s) => {
      if (s.department?.id) map.set(s.department.id, s.department.name);
    });
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [sections]);

  const filteredSections = useMemo(() => {
    return (sections || []).filter((s) => {
      if (selectedAcademicYear && s.academicYear !== selectedAcademicYear)
        return false;
      if (selectedDepartment && s.departmentId !== selectedDepartment)
        return false;
      return true;
    });
  }, [sections, selectedAcademicYear, selectedDepartment]);

  // Fetch students for selected section from enhanced student list endpoint.
  const { data: studentsResponse, loading: studentsLoading } = useApi<
    RosterStudent[]
  >(
    section
      ? `/students/enhanced/list?section=${section}&take=200&skip=0`
      : null,
  );

  const students = (studentsResponse || []).map((s) => ({
    id: s.id,
    registrationNo: s.registrationNo,
    user: {
      firstName: s.name.split(' ').slice(0, -1).join(' ') || s.name,
      lastName: s.name.split(' ').slice(-1).join(' '),
    },
  })) as Student[];

  // Fetch attendance history
  const { data: attendanceHistory, loading: historyLoading } =
    useApi<any[]>('/attendance');

  const { mutate: submitAttendance, loading: submitting } = useMutation(
    'post',
    '/attendance/mark',
  );

  // Initialize attendance records when students load
  React.useEffect(() => {
    if (studentsResponse) {
      const newAttendance: Record<string, AttendanceRecord> = {};
      studentsResponse.forEach((student) => {
        newAttendance[student.id] = {
          studentId: student.id,
          status: 'present',
        };
      });
      setAttendance(newAttendance);
    }
  }, [studentsResponse]);

  const toggleStatus = (studentId: string) => {
    setAttendance((prev) => {
      const current = prev[studentId];
      const statuses: ('present' | 'absent' | 'leave')[] = [
        'present',
        'absent',
        'leave',
      ];
      const currentIndex = statuses.indexOf(current?.status ?? 'present');
      const nextStatus =
        statuses[(currentIndex + 1) % statuses.length] ?? 'present';

      return {
        ...prev,
        [studentId]: { studentId, status: nextStatus },
      };
    });
  };

  const markAllStatus = (status: 'present' | 'absent' | 'leave') => {
    if (!students) return;
    const newAttendance: Record<string, AttendanceRecord> = {};
    students.forEach((student) => {
      newAttendance[student.id] = { studentId: student.id, status };
    });
    setAttendance(newAttendance);
  };

  const stats: AttendanceStats = useMemo(() => {
    const values = Object.values(attendance);
    return {
      present: values.filter((a) => a.status === 'present').length,
      absent: values.filter((a) => a.status === 'absent').length,
      leave: values.filter((a) => a.status === 'leave').length,
      total: values.length,
    };
  }, [attendance]);

  const handleSubmit = async () => {
    if (!date || !section || Object.keys(attendance).length === 0) {
      setSubmitError('Please select a date and section');
      return;
    }

    try {
      setSubmitError(null);
      await submitAttendance({
        date,
        sectionId: section,
        records: Object.values(attendance).map((record) => ({
          studentId: record.studentId,
          status:
            record.status === 'present'
              ? 'PRESENT'
              : record.status === 'absent'
                ? 'ABSENT'
                : 'LEAVE',
        })),
      });

      setSubmitSuccess(true);
      setTimeout(() => setSubmitSuccess(false), 3000);

      // Reset for next day
      setDate(new Date().toISOString().split('T')[0]);
      setAttendance({});
    } catch (err: any) {
      const message = Array.isArray(err?.message)
        ? err.message.join(', ')
        : err?.message || 'Failed to submit attendance';
      setSubmitError(message);
      console.error(err);
    }
  };

  const getStatusColor = (status: 'present' | 'absent' | 'leave') => {
    switch (status) {
      case 'present':
        return 'bg-green-100 hover:bg-green-200 border-green-300 text-green-900';
      case 'absent':
        return 'bg-red-100 hover:bg-red-200 border-red-300 text-red-900';
      case 'leave':
        return 'bg-yellow-100 hover:bg-yellow-200 border-yellow-300 text-yellow-900';
    }
  };

  const getStatusIcon = (status: 'present' | 'absent' | 'leave') => {
    switch (status) {
      case 'present':
        return <CheckCircle className="w-5 h-5" />;
      case 'absent':
        return <XCircle className="w-5 h-5" />;
      case 'leave':
        return <Clock className="w-5 h-5" />;
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-neutral-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-neutral-900">
              Attendance Management
            </h1>
            <p className="text-neutral-600 mt-2">
              Track and manage student attendance
            </p>
            <div className="mt-4">
              <Link href="/attendance/governance">
                <Button variant="secondary">Attendance Governance</Button>
              </Link>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="mb-6 flex gap-2 border-b border-neutral-200">
            <button
              onClick={() => setView('mark')}
              className={`px-6 py-3 font-medium border-b-2 transition-colors ${
                view === 'mark'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-neutral-600 hover:text-neutral-900'
              }`}
            >
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Mark Attendance
              </div>
            </button>
            <button
              onClick={() => setView('reports')}
              className={`px-6 py-3 font-medium border-b-2 transition-colors ${
                view === 'reports'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-neutral-600 hover:text-neutral-900'
              }`}
            >
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4" />
                Reports
              </div>
            </button>
            <button
              onClick={() => setView('history')}
              className={`px-6 py-3 font-medium border-b-2 transition-colors ${
                view === 'history'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-neutral-600 hover:text-neutral-900'
              }`}
            >
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                History
              </div>
            </button>
          </div>

          {/* Success Alert */}
          {submitSuccess && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <p className="text-green-800 font-medium">
                Attendance submitted successfully!
              </p>
            </div>
          )}

          {submitError && (
            <div className="mb-6">
              <Alert
                type="error"
                message={submitError}
                autoClose={false}
                onClose={() => setSubmitError(null)}
              />
            </div>
          )}

          {/* Mark Attendance View */}
          {view === 'mark' && (
            <>
              <Card className="mb-6 sticky top-0 z-10 shadow-md">
                <CardBody>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                    <div>
                      <label className="block text-sm font-medium text-neutral-900 mb-2">
                        Academic Year
                      </label>
                      <Select
                        value={selectedAcademicYear}
                        onChange={(e) => {
                          setSelectedAcademicYear(e.target.value);
                          setSection('');
                          setAttendance({});
                        }}
                        options={[
                          { value: '', label: 'All Academic Years' },
                          ...availableAcademicYears.map((year) => ({
                            value: year,
                            label: year,
                          })),
                        ]}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-neutral-900 mb-2">
                        Department
                      </label>
                      <Select
                        value={selectedDepartment}
                        onChange={(e) => {
                          setSelectedDepartment(e.target.value);
                          setSection('');
                          setAttendance({});
                        }}
                        options={[
                          { value: '', label: 'All Departments' },
                          ...departmentOptions.map((d) => ({
                            value: d.id,
                            label: d.name,
                          })),
                        ]}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-neutral-900 mb-2">
                        Date
                      </label>
                      <Input
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-neutral-900 mb-2">
                        Section *
                      </label>
                      <Select
                        value={section}
                        onChange={(e) => {
                          setSection(e.target.value);
                          setAttendance({});
                        }}
                        options={[
                          { value: '', label: 'Select Section' },
                          ...(filteredSections.map((s) => ({
                            value: s.id,
                            label: `${s.name} - ${s.department?.name || ''}`,
                          })) || []),
                        ]}
                      />
                    </div>

                    {/* Stats Summary */}
                    {Object.keys(attendance).length > 0 && (
                      <div className="flex gap-2">
                        <div className="flex items-center gap-1 bg-green-50 px-3 py-2 rounded-lg border border-green-200">
                          <CheckCircle className="w-4 h-4 text-green-600" />
                          <span className="text-sm font-semibold text-green-900">
                            {stats.present}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 bg-red-50 px-3 py-2 rounded-lg border border-red-200">
                          <XCircle className="w-4 h-4 text-red-600" />
                          <span className="text-sm font-semibold text-red-900">
                            {stats.absent}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 bg-yellow-50 px-3 py-2 rounded-lg border border-yellow-200">
                          <Clock className="w-4 h-4 text-yellow-600" />
                          <span className="text-sm font-semibold text-yellow-900">
                            {stats.leave}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Add Space */}
                    <div />

                    {/* Bulk Actions */}
                    {Object.keys(attendance).length > 0 && (
                      <div className="flex gap-2 justify-end">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => markAllStatus('present')}
                        >
                          <CheckCircle className="w-4 h-4 mr-1" />
                          All Present
                        </Button>
                        <Button
                          size="sm"
                          onClick={handleSubmit}
                          isLoading={submitting}
                        >
                          <Save className="w-4 h-4 mr-2" />
                          Save
                        </Button>
                      </div>
                    )}
                  </div>
                </CardBody>
              </Card>

              {/* Empty State */}
              {!section ? (
                <Card>
                  <CardBody>
                    <div className="text-center py-16">
                      <Filter className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
                      <p className="text-xl font-semibold text-neutral-900 mb-2">
                        Select a Section
                      </p>
                      <p className="text-neutral-600 mb-6">
                        Choose a section to mark attendance
                      </p>
                    </div>
                  </CardBody>
                </Card>
              ) : studentsLoading ? (
                <Card>
                  <CardBody>
                    <div className="space-y-3">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <div
                          key={i}
                          className="h-16 bg-neutral-200 rounded-lg animate-pulse"
                        />
                      ))}
                    </div>
                  </CardBody>
                </Card>
              ) : students && students.length > 0 ? (
                <div className="space-y-3">
                  {/* Attendance Buttons Grid */}
                  {students.map((student) => {
                    const record = attendance[student.id] || {
                      studentId: student.id,
                      status: 'present',
                    };
                    const colorClass = getStatusColor(record.status);

                    return (
                      <button
                        key={student.id}
                        onClick={() => toggleStatus(student.id)}
                        className={`w-full p-4 rounded-lg border-2 transition-all text-left flex items-center justify-between group ${colorClass}`}
                      >
                        <div className="flex items-center gap-3 flex-1">
                          <div className="w-12 h-12 rounded-full bg-white/50 flex items-center justify-center flex-shrink-0">
                            {getStatusIcon(record.status)}
                          </div>
                          <div>
                            <p className="font-semibold">
                              {student.user?.firstName ||
                                (student as any).firstName ||
                                'Student'}{' '}
                              {student.user?.lastName ||
                                (student as any).lastName ||
                                ''}
                            </p>
                            <p className="text-sm opacity-75">
                              {student.registrationNo ||
                                (student as any).registerNumber ||
                                '-'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge
                            variant={
                              record.status === 'present'
                                ? 'success'
                                : record.status === 'absent'
                                  ? 'danger'
                                  : 'warning'
                            }
                          >
                            {record.status.toUpperCase()}
                          </Badge>
                          <ChevronRight className="w-5 h-5 opacity-50 group-hover:opacity-100 transition" />
                        </div>
                      </button>
                    );
                  })}

                  {/* Submit Footer */}
                  <div className="sticky bottom-0 mt-8 p-4 bg-white border-t border-neutral-200 rounded-lg flex items-center justify-between gap-4">
                    <div className="text-sm text-neutral-600">
                      {stats.total} students • {stats.present} present •{' '}
                      {stats.absent} absent • {stats.leave} leave
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="secondary"
                        onClick={() => {
                          setAttendance({});
                          setDate(new Date().toISOString().split('T')[0]);
                        }}
                      >
                        Reset
                      </Button>
                      <Button
                        onClick={handleSubmit}
                        isLoading={submitting}
                        className="px-6"
                      >
                        <Save className="w-4 h-4 mr-2" />
                        Submit Attendance
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <Card>
                  <CardBody>
                    <div className="text-center py-16">
                      <AlertCircle className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
                      <p className="text-xl font-semibold text-neutral-900 mb-2">
                        No Students Found
                      </p>
                      <p className="text-neutral-600">
                        This section has no active students
                      </p>
                    </div>
                  </CardBody>
                </Card>
              )}
            </>
          )}

          {/* Reports View */}
          {view === 'reports' && (
            <div className="space-y-6">
              {/* Attendance Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                  <CardBody>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-blue-600 mb-2">
                        {stats.present}
                      </div>
                      <p className="text-sm text-neutral-600 flex items-center justify-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        Present Today
                      </p>
                    </div>
                  </CardBody>
                </Card>
                <Card>
                  <CardBody>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-red-600 mb-2">
                        {stats.absent}
                      </div>
                      <p className="text-sm text-neutral-600 flex items-center justify-center gap-2">
                        <XCircle className="w-4 h-4 text-red-600" />
                        Absent Today
                      </p>
                    </div>
                  </CardBody>
                </Card>
                <Card>
                  <CardBody>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-yellow-600 mb-2">
                        {stats.leave}
                      </div>
                      <p className="text-sm text-neutral-600 flex items-center justify-center gap-2">
                        <Clock className="w-4 h-4 text-yellow-600" />
                        On Leave Today
                      </p>
                    </div>
                  </CardBody>
                </Card>
                <Card>
                  <CardBody>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-neutral-600 mb-2">
                        {stats.total}
                      </div>
                      <p className="text-sm text-neutral-600 flex items-center justify-center gap-2">
                        <Users className="w-4 h-4 text-neutral-600" />
                        Total Students
                      </p>
                    </div>
                  </CardBody>
                </Card>
              </div>

              {/* Section Reports */}
              <Card>
                <div className="border-b border-neutral-200 px-6 py-4">
                  <h2 className="text-lg font-semibold text-neutral-900">
                    Section-wise Attendance
                  </h2>
                </div>
                <CardBody>
                  {sections && sections.length > 0 ? (
                    <div className="space-y-3">
                      {sections.map((sec) => {
                        const sectionAttendance =
                          attendanceHistory?.filter(
                            (a) => a.sectionId === sec.id,
                          ) || [];
                        const totalRecords = sectionAttendance.length;
                        const totalPresent = sectionAttendance.reduce(
                          (sum, a) => sum + (a.present || 0),
                          0,
                        );

                        return (
                          <div
                            key={sec.id}
                            className="p-4 bg-neutral-50 rounded-lg hover:bg-neutral-100 transition"
                          >
                            <div className="flex items-center justify-between mb-2">
                              <div>
                                <p className="font-semibold text-neutral-900">
                                  {sec.name}
                                </p>
                                <p className="text-sm text-neutral-600">
                                  {sec.department?.name}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="font-semibold text-blue-600">
                                  {totalRecords > 0
                                    ? (
                                        (totalPresent / (totalRecords * 30)) *
                                        100
                                      ).toFixed(1)
                                    : 0}
                                  %
                                </p>
                                <p className="text-xs text-neutral-600">
                                  Avg. Attendance
                                </p>
                              </div>
                            </div>
                            <div className="w-full bg-neutral-200 rounded-full h-2">
                              <div
                                className="bg-blue-600 h-2 rounded-full transition-all"
                                style={{
                                  width: `${totalRecords > 0 ? (totalPresent / (totalRecords * 30)) * 100 : 0}%`,
                                }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-neutral-600">No sections found</p>
                    </div>
                  )}
                </CardBody>
              </Card>
            </div>
          )}

          {/* History View */}
          {view === 'history' && (
            <Card>
              <div className="border-b border-neutral-200 px-6 py-4">
                <h2 className="text-lg font-semibold text-neutral-900">
                  Attendance History
                </h2>
              </div>
              <CardBody>
                {historyLoading ? (
                  <div className="space-y-3">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div
                        key={i}
                        className="h-16 bg-neutral-200 rounded-lg animate-pulse"
                      />
                    ))}
                  </div>
                ) : attendanceHistory && attendanceHistory.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-neutral-50">
                        <tr className="border-b border-neutral-200">
                          <th className="px-4 py-3 text-left font-semibold text-neutral-900">
                            Date
                          </th>
                          <th className="px-4 py-3 text-left font-semibold text-neutral-900">
                            Section
                          </th>
                          <th className="px-4 py-3 text-center font-semibold text-neutral-900">
                            Present
                          </th>
                          <th className="px-4 py-3 text-center font-semibold text-neutral-900">
                            Absent
                          </th>
                          <th className="px-4 py-3 text-center font-semibold text-neutral-900">
                            Leave
                          </th>
                          <th className="px-4 py-3 text-center font-semibold text-neutral-900">
                            Total
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {attendanceHistory.map((record, idx) => (
                          <tr
                            key={idx}
                            className="border-b border-neutral-200 hover:bg-neutral-50"
                          >
                            <td className="px-4 py-3 text-neutral-900">
                              {new Date(record.date).toLocaleDateString()}
                            </td>
                            <td className="px-4 py-3 text-neutral-900">
                              {record.section?.name}
                            </td>
                            <td className="px-4 py-3 text-center">
                              <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-50 text-green-700 rounded-full text-xm font-medium">
                                <CheckCircle className="w-3 h-3" />
                                {record.present || 0}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-center">
                              <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-50 text-red-700 rounded-full text-xs font-medium">
                                <XCircle className="w-3 h-3" />
                                {record.absent || 0}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-center">
                              <span className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-50 text-yellow-700 rounded-full text-xs font-medium">
                                <Clock className="w-3 h-3" />
                                {record.leave || 0}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-center font-semibold text-neutral-900">
                              {(record.present || 0) +
                                (record.absent || 0) +
                                (record.leave || 0)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Clock className="w-12 h-12 text-neutral-300 mx-auto mb-2" />
                    <p className="text-neutral-600">
                      No attendance history found
                    </p>
                  </div>
                )}
              </CardBody>
            </Card>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
