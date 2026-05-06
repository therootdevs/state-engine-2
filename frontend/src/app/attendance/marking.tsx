'use client';

import React, { useState, useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import {
  Check,
  X,
  Clock,
  AlertCircle,
  Save,
  RotateCcw,
  Zap,
  Users,
  Calendar,
} from 'lucide-react';
import { Card, CardBody } from '@/components/Card';
import Link from 'next/link';
import { useApi } from '@/hooks/useApi';
import apiClient from '@/lib/api';
import { Alert } from '@/components/Alert';

interface AttendanceRecord {
  studentId: string;
  registrationNo: string;
  name: string;
  rollNumber: number;
  status: 'present' | 'absent' | 'late' | null;
  remarks?: string;
}

interface ApiAttendanceRecord {
  studentId: string;
  registrationNo: string;
  name: string;
  rollNumber: number;
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'LEAVE' | null;
  remarks?: string;
}

interface Section {
  id: string;
  name: string;
  department: { id: string; name: string };
}

interface MarkingResponse {
  data: ApiAttendanceRecord[];
}

export default function AttendanceMarking() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isFacultyRoute = pathname.startsWith('/faculty');
  const isAdminRoute = pathname.startsWith('/admin');
  const historyPath = isFacultyRoute
    ? '/faculty/attendance/history'
    : isAdminRoute
      ? '/admin/attendance/history'
      : '/attendance/history';
  const [section, setSection] = useState<string>('');
  const [date, setDate] = useState<string>(
    new Date().toISOString().split('T')[0] || '',
  );
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [filter, setFilter] = useState<'all' | 'marked' | 'unmarked'>('all');
  const [changedRecords, setChangedRecords] = useState<Set<string>>(new Set());
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const { data: sectionsResponse, loading: sectionsLoading } = useApi<
    Section[]
  >('/academics/sections?take=500&skip=0');
  const sections = sectionsResponse || [];

  const { data: markingResponse, loading: markingLoading } =
    useApi<MarkingResponse>(
      section && date
        ? `/attendance/marking?sectionId=${section}&date=${date}`
        : null,
    );

  useEffect(() => {
    const sectionParam = searchParams.get('sectionId');
    const dateParam = searchParams.get('date');
    if (sectionParam) setSection(sectionParam);
    if (dateParam) setDate(dateParam);
  }, [searchParams]);

  useEffect(() => {
    if (!markingResponse?.data) {
      setAttendance([]);
      return;
    }

    const mapped: AttendanceRecord[] = markingResponse.data.map((rec) => {
      const mappedStatus: AttendanceRecord['status'] =
        rec.status === 'PRESENT'
          ? 'present'
          : rec.status === 'ABSENT'
            ? 'absent'
            : rec.status === 'LATE'
              ? 'late'
              : null;

      return {
        studentId: rec.studentId,
        registrationNo: rec.registrationNo,
        name: rec.name,
        rollNumber: rec.rollNumber,
        status: mappedStatus,
        remarks: rec.remarks,
      };
    });

    setAttendance(mapped);
    setChangedRecords(new Set());
  }, [markingResponse]);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (!section || !attendance.length) return;

      const currentIndex = parseInt(e.key) - 1; // 1-9 maps to indices 0-8
      if (currentIndex >= 0 && currentIndex < Math.min(9, attendance.length)) {
        const student = attendance[currentIndex];
        if (student && (e.ctrlKey || e.metaKey)) {
          // Ctrl+1-9: cycle through statuses
          toggleStatus(student.studentId, e.shiftKey);
        }
      }

      // P = present, A = absent, L = late for current focused row
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [attendance, section]);

  const toggleStatus = (studentId: string, reverse = false) => {
    const getNextStatus = (
      current: 'present' | 'absent' | 'late' | null,
    ): 'present' | 'absent' | 'late' | null => {
      const statuses: Array<'present' | 'absent' | 'late' | null> = reverse
        ? [null, 'late', 'absent', 'present']
        : ['present', 'absent', 'late', null];
      const currentIndex = statuses.indexOf(current);
      const nextIndex = (currentIndex + 1) % statuses.length;
      return statuses[nextIndex] ?? null;
    };

    setAttendance((prev) =>
      prev.map((rec) => {
        if (rec.studentId === studentId) {
          const newStatus = getNextStatus(rec.status);
          const newRec: AttendanceRecord = {
            studentId: rec.studentId,
            registrationNo: rec.registrationNo,
            name: rec.name,
            rollNumber: rec.rollNumber,
            status: newStatus,
            remarks: rec.remarks,
          };

          setChangedRecords((prev) => {
            const updated = new Set(prev);
            updated.add(studentId);
            return updated;
          });

          return newRec;
        }
        return rec;
      }),
    );
  };

  const markAll = (status: 'present' | 'absent' | 'late') => {
    setAttendance((prev) =>
      prev.map((rec) => {
        setChangedRecords((prev) => {
          const updated = new Set(prev);
          updated.add(rec.studentId);
          return updated;
        });
        return { ...rec, status };
      }),
    );
  };

  const resetAttendance = () => {
    if (confirm('Reset all attendance records? This cannot be undone.')) {
      setAttendance((prev) =>
        prev.map((rec) => {
          setChangedRecords((prev) => {
            const updated = new Set(prev);
            updated.add(rec.studentId);
            return updated;
          });
          return { ...rec, status: null };
        }),
      );
    }
  };

  const saveAttendance = async () => {
    try {
      setIsSaving(true);
      setFeedback(null);
      const recordsToSave = attendance.filter((rec) =>
        changedRecords.has(rec.studentId),
      );

      await apiClient.post('/attendance/mark', {
        sectionId: section,
        date,
        records: recordsToSave
          .filter((rec) => rec.status !== null)
          .map((rec) => ({
            studentId: rec.studentId,
            status:
              rec.status === 'present'
                ? 'PRESENT'
                : rec.status === 'absent'
                  ? 'ABSENT'
                  : 'LATE',
            remarks: rec.remarks || undefined,
          })),
      });

      setChangedRecords(new Set());
      setFeedback({
        type: 'success',
        message: 'Attendance saved successfully',
      });
    } catch (error) {
      console.error('Failed to save attendance:', error);
      setFeedback({ type: 'error', message: 'Failed to save attendance' });
    } finally {
      setIsSaving(false);
    }
  };

  const filteredAttendance = attendance.filter((rec) => {
    if (filter === 'marked') return rec.status !== null;
    if (filter === 'unmarked') return rec.status === null;
    return true;
  });

  const stats = {
    total: attendance.length,
    present: attendance.filter((r) => r.status === 'present').length,
    absent: attendance.filter((r) => r.status === 'absent').length,
    late: attendance.filter((r) => r.status === 'late').length,
    unmarked: attendance.filter((r) => r.status === null).length,
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Attendance Marking</h1>
        <p className="text-gray-600 mt-1">
          Mark attendance for your class in one screen
        </p>
      </div>

      {/* Selection Panel */}
      <Card className="mb-6">
        <CardBody>
          {feedback && (
            <div className="mb-4">
              <Alert
                type={feedback.type}
                message={feedback.message}
                autoClose={false}
                onClose={() => setFeedback(null)}
              />
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            {/* Section Selection */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <Users className="w-4 h-4 inline mr-2" />
                Select Section
              </label>
              <select
                value={section}
                onChange={(e) => setSection(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                disabled={sectionsLoading}
              >
                <option value="">-- Choose Section --</option>
                {sections.map((sec) => (
                  <option key={sec.id} value={sec.id}>
                    {sec.name} ({sec.department.name})
                  </option>
                ))}
              </select>
            </div>

            {/* Date Selection */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <Calendar className="w-4 h-4 inline mr-2" />
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Help Text */}
            <div className="bg-blue-50 p-3 rounded-lg text-sm text-blue-700">
              <Zap className="w-4 h-4 inline mr-2" />
              <strong>Keyboard:</strong> Ctrl+1-9 to toggle
            </div>
          </div>
        </CardBody>
      </Card>

      {section && (
        <>
          {/* Stats Bar */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
            <div className="bg-white rounded-lg p-4 border-l-4 border-blue-500">
              <p className="text-gray-600 text-sm">Total</p>
              <p className="text-2xl font-bold text-blue-600">{stats.total}</p>
            </div>
            <div className="bg-white rounded-lg p-4 border-l-4 border-green-500">
              <p className="text-gray-600 text-sm">Present</p>
              <p className="text-2xl font-bold text-green-600">
                {stats.present}
              </p>
            </div>
            <div className="bg-white rounded-lg p-4 border-l-4 border-red-500">
              <p className="text-gray-600 text-sm">Absent</p>
              <p className="text-2xl font-bold text-red-600">{stats.absent}</p>
            </div>
            <div className="bg-white rounded-lg p-4 border-l-4 border-yellow-500">
              <p className="text-gray-600 text-sm">Late</p>
              <p className="text-2xl font-bold text-yellow-600">{stats.late}</p>
            </div>
            <div className="bg-white rounded-lg p-4 border-l-4 border-gray-500">
              <p className="text-gray-600 text-sm">Unmarked</p>
              <p className="text-2xl font-bold text-gray-600">
                {stats.unmarked}
              </p>
            </div>
          </div>

          {/* Bulk Actions & Filters */}
          <div className="bg-white rounded-lg shadow-md p-4 mb-6">
            <div className="flex flex-wrap gap-3 items-center">
              <span className="text-sm font-medium text-gray-700">
                Bulk Mark:
              </span>

              <button
                onClick={() => markAll('present')}
                className="flex items-center gap-2 px-3 py-2 bg-green-100 text-green-700 hover:bg-green-200 rounded-lg font-medium transition"
              >
                <Check className="w-4 h-4" />
                All Present
              </button>

              <button
                onClick={() => markAll('absent')}
                className="flex items-center gap-2 px-3 py-2 bg-red-100 text-red-700 hover:bg-red-200 rounded-lg font-medium transition"
              >
                <X className="w-4 h-4" />
                All Absent
              </button>

              <button
                onClick={() => markAll('late')}
                className="flex items-center gap-2 px-3 py-2 bg-yellow-100 text-yellow-700 hover:bg-yellow-200 rounded-lg font-medium transition"
              >
                <Clock className="w-4 h-4" />
                All Late
              </button>

              <button
                onClick={resetAttendance}
                className="flex items-center gap-2 px-3 py-2 bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-lg font-medium transition ml-auto"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </button>

              <div className="border-l border-gray-300 pl-3 flex gap-2">
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value as any)}
                  className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All ({attendance.length})</option>
                  <option value="marked">
                    Marked ({attendance.length - stats.unmarked})
                  </option>
                  <option value="unmarked">Unmarked ({stats.unmarked})</option>
                </select>
              </div>
            </div>
          </div>

          {/* Attendance Table */}
          {markingLoading ? (
            <div className="space-y-3">
              {[...Array(10)].map((_, i) => (
                <div
                  key={i}
                  className="bg-white rounded-lg h-16 animate-pulse"
                ></div>
              ))}
            </div>
          ) : filteredAttendance.length > 0 ? (
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">
                      #
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">
                      Roll/Reg No
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">
                      Student Name
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-semibold text-gray-700">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">
                      Remarks
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredAttendance.map((student, idx) => (
                    <tr
                      key={student.studentId}
                      className="hover:bg-gray-50 transition"
                      data-student-id={student.studentId}
                    >
                      <td className="px-6 py-3 text-sm text-gray-600 font-medium">
                        {idx + 1}
                      </td>
                      <td className="px-6 py-3 text-sm text-gray-900">
                        <div className="font-semibold">
                          {student.rollNumber}
                        </div>
                        <div className="text-xs text-gray-500">
                          {student.registrationNo}
                        </div>
                      </td>
                      <td className="px-6 py-3 text-sm text-gray-900 font-medium">
                        {student.name}
                      </td>
                      <td className="px-6 py-3">
                        <div className="flex gap-2 justify-center">
                          <button
                            onClick={() => toggleStatus(student.studentId)}
                            className={`px-3 py-1 rounded-lg font-semibold text-sm transition ${
                              student.status === 'present'
                                ? 'bg-green-100 text-green-700'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                            title="Ctrl+P"
                          >
                            <Check className="w-4 h-4 inline" /> P
                          </button>

                          <button
                            onClick={() =>
                              toggleStatus(
                                student.studentId,
                                student.status === 'absent' && true,
                              )
                            }
                            className={`px-3 py-1 rounded-lg font-semibold text-sm transition ${
                              student.status === 'absent'
                                ? 'bg-red-100 text-red-700'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                            title="Ctrl+A"
                          >
                            <X className="w-4 h-4 inline" /> A
                          </button>

                          <button
                            onClick={() =>
                              toggleStatus(
                                student.studentId,
                                student.status === 'late' && true,
                              )
                            }
                            className={`px-3 py-1 rounded-lg font-semibold text-sm transition ${
                              student.status === 'late'
                                ? 'bg-yellow-100 text-yellow-700'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                            title="Ctrl+L"
                          >
                            <Clock className="w-4 h-4 inline" /> L
                          </button>

                          <button
                            onClick={() =>
                              toggleStatus(student.studentId, true)
                            }
                            className={`px-3 py-1 rounded-lg font-semibold text-sm transition ${
                              student.status === null
                                ? 'bg-gray-200 text-gray-700'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                            title="Ctrl+Space to clear"
                          >
                            Clear
                          </button>
                        </div>
                      </td>
                      <td className="px-6 py-3">
                        <input
                          type="text"
                          placeholder="Add remarks..."
                          value={student.remarks || ''}
                          onChange={(e) => {
                            setAttendance((prev) =>
                              prev.map((rec) =>
                                rec.studentId === student.studentId
                                  ? { ...rec, remarks: e.target.value }
                                  : rec,
                              ),
                            );
                            setChangedRecords((prev) => {
                              const updated = new Set(prev);
                              updated.add(student.studentId);
                              return updated;
                            });
                          }}
                          className="w-full px-2 py-1 text-sm border border-gray-200 rounded focus:ring-2 focus:ring-blue-400"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="bg-white rounded-lg p-8 text-center">
              <AlertCircle className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-600">
                No students found for selected section
              </p>
            </div>
          )}

          {/* Save Button */}
          <div className="mt-6 flex gap-4">
            <button
              onClick={saveAttendance}
              disabled={isSaving || changedRecords.size === 0}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="w-5 h-5" />
              {isSaving
                ? 'Saving...'
                : `Save Attendance (${changedRecords.size} changed)`}
            </button>

            <Link href={historyPath}>
              <button className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition">
                View History
              </button>
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
