'use client';

import React, { useState, useEffect } from 'react';
import { Calendar, Users } from 'lucide-react';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { useApi } from '@/hooks/useApi';

interface AttendanceHeatmapDay {
  date: string;
  presentCount: number;
  absentCount: number;
  lateCount: number;
  totalStudents: number;
  attendancePercentage: number;
}

interface StudentAttendanceRow {
  studentId: string;
  name: string;
  rollNumber: number;
  registrationNo: string;
  attendancePercentage: number;
  presentCount: number;
  absentCount: number;
  lateCount: number;
  status: 'good' | 'warning' | 'critical';
  attendance: Array<'P' | 'A' | 'L' | '-'>;
}

export default function AttendanceHeatmap() {
  const [section, setSection] = useState<string>('');
  const [month, setMonth] = useState<string>(
    new Date().toISOString().substring(0, 7),
  );
  const [heatmapData, setHeatmapData] = useState<AttendanceHeatmapDay[]>([]);
  const [studentData, setStudentData] = useState<StudentAttendanceRow[]>([]);
  const { data: sectionsResponse, loading: sectionsLoading } = useApi<any[]>(
    '/academics/sections?take=500&skip=0',
  );
  const sections = sectionsResponse || [];

  const { data: heatmapResponse, loading: isLoading } = useApi<{
    heatmapDays: AttendanceHeatmapDay[];
    studentAttendance: StudentAttendanceRow[];
  }>(
    section && month
      ? `/attendance/heatmap?sectionId=${section}&month=${month}`
      : null,
  );

  useEffect(() => {
    if (!heatmapResponse) {
      setHeatmapData([]);
      setStudentData([]);
      return;
    }

    setHeatmapData(heatmapResponse.heatmapDays || []);
    setStudentData(heatmapResponse.studentAttendance || []);
  }, [heatmapResponse]);

  const getDateColor = (percentage: number): string => {
    if (percentage >= 90) return 'bg-green-500';
    if (percentage >= 75) return 'bg-green-300';
    if (percentage >= 60) return 'bg-yellow-300';
    if (percentage >= 40) return 'bg-orange-400';
    return 'bg-red-500';
  };

  const getStudentStatusColor = (status: string): string => {
    switch (status) {
      case 'good':
        return 'border-l-4 border-green-500 bg-green-50';
      case 'warning':
        return 'border-l-4 border-yellow-500 bg-yellow-50';
      case 'critical':
        return 'border-l-4 border-red-500 bg-red-50';
      default:
        return 'border-l-4 border-gray-300 bg-white';
    }
  };

  const getAttendanceIcon = (
    char: 'P' | 'A' | 'L' | '-',
  ): { text: string; bg: string; text_color: string } => {
    switch (char) {
      case 'P':
        return { text: 'P', bg: 'bg-green-100', text_color: 'text-green-700' };
      case 'A':
        return { text: 'A', bg: 'bg-red-100', text_color: 'text-red-700' };
      case 'L':
        return {
          text: 'L',
          bg: 'bg-yellow-100',
          text_color: 'text-yellow-700',
        };
      case '-':
        return { text: '-', bg: 'bg-gray-100', text_color: 'text-gray-500' };
    }
  };

  const criticalStudents = studentData.filter((s) => s.status === 'critical');
  const warningStudents = studentData.filter((s) => s.status === 'warning');

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Attendance Heatmap</h1>
        <p className="text-gray-600 mt-1">
          View attendance patterns and trends
        </p>
      </div>

      {/* Controls */}
      <Card className="mb-6">
        <CardBody>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <Users className="w-4 h-4 inline mr-2" />
                Section
              </label>
              <select
                value={section}
                onChange={(e) => setSection(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                disabled={sectionsLoading}
              >
                <option value="">Select Section</option>
                {sections.map((sec) => (
                  <option key={sec.id} value={sec.id}>
                    {sec.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <Calendar className="w-4 h-4 inline mr-2" />
                Month
              </label>
              <input
                type="month"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Legend
              </label>
              <div className="flex gap-2">
                <div className="flex items-center gap-1">
                  <div className="w-4 h-4 bg-green-500 rounded"></div>
                  <span className="text-xs text-gray-600">90%+</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-4 h-4 bg-yellow-300 rounded"></div>
                  <span className="text-xs text-gray-600">60-75%</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-4 h-4 bg-red-500 rounded"></div>
                  <span className="text-xs text-gray-600">&lt;40%</span>
                </div>
              </div>
            </div>
          </div>
        </CardBody>
      </Card>

      {section && !isLoading && (
        <>
          {/* Monthly Heatmap */}
          <Card className="mb-6">
            <CardHeader
              title="Daily Attendance Overview"
              subtitle="Hover for details"
            />
            <CardBody>
              <div className="grid grid-cols-7 gap-2">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(
                  (day) => (
                    <div
                      key={day}
                      className="text-center text-xs font-semibold text-gray-600 pb-2"
                    >
                      {day}
                    </div>
                  ),
                )}

                {heatmapData.map((day) => (
                  <div
                    key={day.date}
                    className={`${getDateColor(day.attendancePercentage)} h-16 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:shadow-lg transition text-white font-semibold text-sm group relative`}
                  >
                    <span>{new Date(day.date).getDate()}</span>

                    {/* Tooltip */}
                    <div className="hidden group-hover:block absolute bottom-full mb-2 bg-gray-900 text-white text-xs rounded px-2 py-1 whitespace-nowrap z-10">
                      <div>
                        <strong>{day.attendancePercentage}%</strong> attendance
                      </div>
                      <div>✓ {day.presentCount} present</div>
                      <div>✕ {day.absentCount} absent</div>
                      <div>⏱ {day.lateCount} late</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>

          {/* Alerts Panel */}
          {(criticalStudents.length > 0 || warningStudents.length > 0) && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              {criticalStudents.length > 0 && (
                <Card className="border-l-4 border-red-500">
                  <CardHeader
                    title="🚨 Critical Alert"
                    subtitle={`${criticalStudents.length} students below 60% attendance`}
                  />
                  <CardBody>
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {criticalStudents.map((student) => (
                        <div
                          key={student.studentId}
                          className="p-3 bg-red-50 rounded border border-red-200"
                        >
                          <div className="flex justify-between items-center">
                            <div>
                              <p className="font-semibold text-gray-900">
                                {student.name}
                              </p>
                              <p className="text-xs text-gray-600">
                                {student.registrationNo}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-lg font-bold text-red-600">
                                {student.attendancePercentage}%
                              </p>
                              <p className="text-xs text-gray-600">
                                {student.presentCount}P, {student.absentCount}A
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardBody>
                </Card>
              )}

              {warningStudents.length > 0 && (
                <Card className="border-l-4 border-yellow-500">
                  <CardHeader
                    title="⚠️ Warning"
                    subtitle={`${warningStudents.length} students 60-75% attendance`}
                  />
                  <CardBody>
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {warningStudents.map((student) => (
                        <div
                          key={student.studentId}
                          className="p-3 bg-yellow-50 rounded border border-yellow-200"
                        >
                          <div className="flex justify-between items-center">
                            <div>
                              <p className="font-semibold text-gray-900">
                                {student.name}
                              </p>
                              <p className="text-xs text-gray-600">
                                {student.registrationNo}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-lg font-bold text-yellow-600">
                                {student.attendancePercentage}%
                              </p>
                              <p className="text-xs text-gray-600">
                                {student.presentCount}P, {student.absentCount}A
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardBody>
                </Card>
              )}
            </div>
          )}

          {/* Student Attendance Grid */}
          <Card>
            <CardHeader
              title="Student Attendance Record"
              subtitle={`${studentData.length} students`}
            />
            <CardBody>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {studentData.map((student) => (
                  <div
                    key={student.studentId}
                    className={`p-4 rounded-lg ${getStudentStatusColor(student.status)}`}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <p className="font-semibold text-gray-900">
                          {student.name}
                        </p>
                        <p className="text-xs text-gray-600">
                          {student.rollNumber} • {student.registrationNo}
                        </p>
                      </div>
                      <div className="text-right">
                        <p
                          className={`text-lg font-bold ${
                            student.status === 'critical'
                              ? 'text-red-600'
                              : student.status === 'warning'
                                ? 'text-yellow-600'
                                : 'text-green-600'
                          }`}
                        >
                          {student.attendancePercentage}%
                        </p>
                        <p className="text-xs text-gray-600">
                          {student.presentCount}P • {student.absentCount}A •{' '}
                          {student.lateCount}L
                        </p>
                      </div>
                    </div>

                    {/* Attendance Days */}
                    <div className="flex gap-1 flex-wrap">
                      {student.attendance.map((day, idx) => {
                        const icon = getAttendanceIcon(day);
                        return (
                          <div
                            key={idx}
                            className={`${icon.bg} ${icon.text_color} w-6 h-6 rounded flex items-center justify-center text-xs font-semibold`}
                            title={`Day ${idx + 1}: ${day}`}
                          >
                            {icon.text}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>
        </>
      )}
    </div>
  );
}
