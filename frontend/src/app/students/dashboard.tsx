'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Users,
  UserCheck,
  UserX,
  TrendingUp,
  Calendar,
  AlertCircle,
  ArrowRight,
  Download,
  Plus,
} from 'lucide-react';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { Alert } from '@/components/Alert';
import type { Student } from '@/types/student';
import Link from 'next/link';
import { useApi } from '@/hooks/useApi';
import { useRouter } from 'next/navigation';

interface StatCard {
  label: string;
  value: number;
  icon: React.ReactNode;
  color: string;
  trend?: number;
}

export default function StudentsDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState<any>(null);
  const [recentStudents, setRecentStudents] = useState<Student[]>([]);
  const { data: studentsResponse, loading: isLoading } = useApi<{
    data: Student[];
  }>('/students?take=200&skip=0');
  const allStudents = useMemo(
    () => studentsResponse?.data || [],
    [studentsResponse],
  );

  useEffect(() => {
    const activeStudents = allStudents.filter(
      (s: any) => s.isActive !== false,
    ).length;
    const inactiveStudents = allStudents.length - activeStudents;

    const byDepartment: Record<string, number> = {};
    allStudents.forEach((s: any) => {
      const dept = s.department?.name || s.departmentId || 'General';
      byDepartment[dept] = (byDepartment[dept] || 0) + 1;
    });

    setStats({
      totalStudents: allStudents.length,
      activeStudents,
      inactiveStudents,
      departmentDistribution: byDepartment,
    });

    const recent = [...allStudents]
      .sort(
        (a: any, b: any) =>
          +new Date(b.admissionDate || b.createdAt || 0) -
          +new Date(a.admissionDate || a.createdAt || 0),
      )
      .slice(0, 5);
    setRecentStudents(recent);
  }, [allStudents]);

  const statCards: StatCard[] = [
    {
      label: 'Total Students',
      value: stats?.totalStudents || 0,
      icon: <Users className="w-8 h-8" />,
      color: 'bg-blue-500',
      trend: 5,
    },
    {
      label: 'Active Students',
      value: stats?.activeStudents || 0,
      icon: <UserCheck className="w-8 h-8" />,
      color: 'bg-green-500',
    },
    {
      label: 'Inactive Students',
      value: stats?.inactiveStudents || 0,
      icon: <UserX className="w-8 h-8" />,
      color: 'bg-red-500',
    },
    {
      label: 'New This Month',
      value: 12,
      icon: <TrendingUp className="w-8 h-8" />,
      color: 'bg-purple-500',
      trend: 8,
    },
  ];

  const exportStudents = () => {
    const headers = [
      'Name',
      'RegistrationNo',
      'Email',
      'Class',
      'AdmissionDate',
      'Status',
    ];
    const rows = allStudents.map((student: any) => [
      `${student.user?.firstName || ''} ${student.user?.lastName || ''}`.trim(),
      student.registrationNo || '',
      student.user?.email || '',
      student.studentClass || '',
      student.admissionDate
        ? new Date(student.admissionDate).toISOString().slice(0, 10)
        : '',
      student.isActive === false ? 'INACTIVE' : 'ACTIVE',
    ]);

    const escape = (value: string) =>
      `"${String(value || '').replace(/"/g, '""')}"`;
    const csv = [headers, ...rows]
      .map((row) => row.map((col) => escape(String(col))).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `students-dashboard-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Students Dashboard
          </h1>
          <p className="text-gray-600 mt-1">
            Overview and management of student records
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={exportStudents}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition"
          >
            <Download className="w-4 h-4" />
            Export Report
          </button>
          <button
            onClick={() => router.push('/students/new')}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
          >
            <Plus className="w-4 h-4" />
            Add Student
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat, idx) => (
          <Card key={idx} className="hover:shadow-lg transition">
            <CardBody>
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-gray-600 text-sm font-medium">
                    {stat.label}
                  </p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">
                    {stat.value}
                  </p>
                  {stat.trend && (
                    <div className="flex items-center gap-1 text-green-600 text-sm mt-2">
                      <TrendingUp className="w-4 h-4" />
                      <span>↑ {stat.trend}% from last month</span>
                    </div>
                  )}
                </div>
                <div className={`${stat.color} text-white p-3 rounded-lg`}>
                  {stat.icon}
                </div>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Students */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader
              title="Recently Added Students"
              subtitle="Last 5 enrollments"
              action={
                <Link href="/students">
                  <button className="flex items-center gap-1 text-blue-600 hover:text-blue-700 font-medium text-sm">
                    View All <ArrowRight className="w-4 h-4" />
                  </button>
                </Link>
              }
            />
            <CardBody>
              {isLoading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div
                      key={i}
                      className="h-16 bg-gray-100 rounded-lg animate-pulse"
                    ></div>
                  ))}
                </div>
              ) : recentStudents.length > 0 ? (
                <div className="space-y-3">
                  {recentStudents.map((student) => (
                    <div
                      key={student.id}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
                    >
                      <div className="flex items-center gap-3 flex-1">
                        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold">
                          {student.user.firstName.charAt(0)}
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900">
                            {student.user.firstName} {student.user.lastName}
                          </p>
                          <p className="text-xs text-gray-600">
                            {student.registrationNo}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-medium text-gray-900">
                          {student.studentClass}
                        </p>
                        <p className="text-xs text-gray-600">
                          {new Date(student.admissionDate).toLocaleDateString()}
                        </p>
                      </div>
                      <Link href={`/student-profile/${student.id}`}>
                        <button className="ml-4 text-blue-600 hover:text-blue-700">
                          <ArrowRight className="w-5 h-5" />
                        </button>
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <Alert
                  type="info"
                  title="No Students"
                  message="No students have been added yet."
                />
              )}
            </CardBody>
          </Card>
        </div>

        {/* Quick Actions */}
        <div>
          <Card>
            <CardHeader title="Quick Actions" />
            <CardBody>
              <div className="space-y-3">
                <Link href="/students/new">
                  <button className="w-full px-4 py-3 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg font-medium transition flex items-center gap-2 justify-center">
                    <Plus className="w-4 h-4" />
                    New Student
                  </button>
                </Link>

                <Link href="/students?filter=inactive">
                  <button className="w-full px-4 py-3 bg-orange-50 text-orange-600 hover:bg-orange-100 rounded-lg font-medium transition flex items-center gap-2 justify-center">
                    <AlertCircle className="w-4 h-4" />
                    View Inactive
                  </button>
                </Link>

                <Link href="/students/attendance">
                  <button className="w-full px-4 py-3 bg-green-50 text-green-600 hover:bg-green-100 rounded-lg font-medium transition flex items-center gap-2 justify-center">
                    <Calendar className="w-4 h-4" />
                    Bulk Attendance
                  </button>
                </Link>

                <button
                  onClick={exportStudents}
                  className="w-full px-4 py-3 bg-purple-50 text-purple-600 hover:bg-purple-100 rounded-lg font-medium transition flex items-center gap-2 justify-center"
                >
                  <Download className="w-4 h-4" />
                  Export Students
                </button>
              </div>
            </CardBody>
          </Card>

          {/* Key Metrics */}
          <Card className="mt-6">
            <CardHeader title="Key Metrics" />
            <CardBody>
              <div className="space-y-3">
                {stats &&
                  stats.departmentDistribution &&
                  Object.entries(stats.departmentDistribution).map(
                    ([dept, count]: any) => (
                      <div key={dept}>
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-sm text-gray-600">
                            Dept {dept}
                          </span>
                          <span className="font-semibold text-gray-900">
                            {count}
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full"
                            style={{
                              width: `${((count || 0) / (stats?.totalStudents || 1)) * 100}%`,
                            }}
                          ></div>
                        </div>
                      </div>
                    ),
                  )}
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
