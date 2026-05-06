'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { Users, AlertCircle, Award, Calendar, DollarSign } from 'lucide-react';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { Alert } from '@/components/Alert';
import { useApi } from '@/hooks/useApi';
import Link from 'next/link';

export default function StudentProfile({ params }: { params: { id: string } }) {
  const [profile, setProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { data, loading } = useApi<any>(`/students/${params.id}/profile`);

  useEffect(() => {
    if (data) {
      setProfile(data);
    }
    setIsLoading(loading);
  }, [data, loading]);

  if (isLoading) {
    return (
      <div className="p-8 bg-gray-50 min-h-screen">
        <div className="animate-pulse space-y-4">
          <div className="bg-gray-200 h-64 rounded-lg"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-gray-200 h-32 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="p-8 bg-gray-50 min-h-screen">
        <Alert
          type="error"
          title="Student Not Found"
          message="Unable to load student profile. Please try again."
        />
      </div>
    );
  }

  const { student, attendance, finance, academics } = profile;
  const attendanceStatus =
    attendance.percentage >= 75
      ? 'text-green-600 bg-green-50'
      : attendance.percentage >= 60
        ? 'text-yellow-600 bg-yellow-50'
        : 'text-red-600 bg-red-50';

  const feeStatus =
    finance.outstanding === 0
      ? 'FULLY PAID'
      : finance.outstanding > 0
        ? `₹${finance.outstanding.toFixed(2)} DUE`
        : 'OVER PAID';

  return (
    <div className="space-y-8 p-8 bg-gray-50 min-h-screen">
      {/* Header with Student Info */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-6">
            {student.avatar ? (
              <Image
                src={student.avatar}
                alt={student.name}
                width={96}
                height={96}
                unoptimized
                className="w-24 h-24 rounded-full object-cover"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-blue-200 flex items-center justify-center">
                <Users className="w-12 h-12 text-blue-600" />
              </div>
            )}
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {student.name}
              </h1>
              <p className="text-gray-600">{student.email}</p>
              <div className="flex gap-4 mt-2 text-sm text-gray-600">
                <span>📚 {student.registrationNo}</span>
                <span>
                  📅 {new Date(student.admissionDate).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className={`p-4 rounded-lg ${attendanceStatus}`}>
              <p className="text-sm font-medium text-gray-600">Attendance</p>
              <p className="text-2xl font-bold mt-1">
                {attendance.percentage.toFixed(1)}%
              </p>
              <p className="text-xs mt-1">
                {attendance.presentDays}/{attendance.totalDays} days
              </p>
            </div>
            <div
              className={`p-4 rounded-lg ${
                finance.outstanding === 0
                  ? 'text-green-600 bg-green-50'
                  : 'text-red-600 bg-red-50'
              }`}
            >
              <p className="text-sm font-medium text-gray-600">Fee Status</p>
              <p className="text-2xl font-bold mt-1">{feeStatus}</p>
              <p className="text-xs mt-1">
                Outstanding: ₹{finance.outstanding.toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Alerts */}
      {attendance.percentage < 75 && (
        <Alert
          type="warning"
          title="Low Attendance Alert"
          message={`Your attendance is ${attendance.percentage.toFixed(1)}%, which is below the 75% minimum. You may face suspension.`}
        />
      )}

      {finance.outstanding > 0 && (
        <Alert
          type="error"
          title={`Outstanding Fee: ₹${finance.outstanding.toFixed(2)}`}
          message="Please clear your outstanding dues to avoid hold on admissions/certificates."
        />
      )}

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Attendance Card */}
        <Card>
          <CardHeader title="Attendance Overview" />
          <CardBody>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-600">
                    Present
                  </span>
                  <span className="text-lg font-bold text-green-600">
                    {attendance.presentDays}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-green-600 h-2 rounded-full"
                    style={{ width: `${attendance.percentage}%` }}
                  ></div>
                </div>
              </div>
              <div className="text-xs text-gray-500">
                <p>Total Days: {attendance.totalDays}</p>
                <p>Status: {attendance.status}</p>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Finance Card */}
        <Card>
          <CardHeader title="Financial Summary" />
          <CardBody>
            <div className="space-y-3">
              <div>
                <p className="text-xs text-gray-500 mb-1">Total Demanded</p>
                <p className="text-xl font-bold text-gray-900">
                  ₹{finance.totalDemanded.toFixed(2)}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Total Paid</p>
                <p className="text-xl font-bold text-green-600">
                  ₹{finance.totalPaid.toFixed(2)}
                </p>
              </div>
              <div
                className={`p-2 rounded ${finance.outstanding > 0 ? 'bg-red-50' : 'bg-green-50'}`}
              >
                <p className="text-xs text-gray-500 mb-1">Outstanding</p>
                <p
                  className={`text-lg font-bold ${finance.outstanding > 0 ? 'text-red-600' : 'text-green-600'}`}
                >
                  ₹{finance.outstanding.toFixed(2)}
                </p>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Academics Card */}
        <Card>
          <CardHeader title="Academic Performance" />
          <CardBody>
            <div className="space-y-3">
              <div>
                <p className="text-xs text-gray-500 mb-1">Recent Exams</p>
                <p className="text-2xl font-bold text-gray-900">
                  {academics.recentExams.length}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Average Score</p>
                <p className="text-2xl font-bold text-blue-600">
                  {academics.averageScore.toFixed(2)}
                </p>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Enrollments Card */}
        <Card>
          <CardHeader title="Current Enrollment" />
          <CardBody>
            <div className="space-y-2">
              {student.currentSections.map((enrollment: any) => (
                <div key={enrollment.id} className="p-2 bg-blue-50 rounded">
                  <p className="text-sm font-medium text-gray-900">
                    {enrollment.section.name}
                  </p>
                  <p className="text-xs text-gray-600">
                    {enrollment.section.department?.name}
                  </p>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Detailed Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Attendance Details */}
        <Card>
          <CardHeader title="Attendance Details" />
          <CardBody>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                <span className="text-sm font-medium text-gray-700">
                  Status
                </span>
                <span
                  className={`text-xs font-bold px-2 py-1 rounded ${
                    attendance.status === 'GOOD'
                      ? 'bg-green-100 text-green-700'
                      : attendance.status === 'WARNING'
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-red-100 text-red-700'
                  }`}
                >
                  {attendance.status}
                </span>
              </div>
              <div className="text-xs text-gray-600 space-y-1">
                <p>Present: {attendance.presentDays} days</p>
                <p>Total: {attendance.totalDays} days</p>
                <p>Percentage: {attendance.percentage.toFixed(2)}%</p>
              </div>
              <Link href={`/attendance?student=${params.id}`}>
                <button className="w-full mt-2 px-3 py-2 bg-blue-600 text-white text-sm rounded font-medium hover:bg-blue-700 transition">
                  View Attendance
                </button>
              </Link>
            </div>
          </CardBody>
        </Card>

        {/* Fee Details */}
        <Card>
          <CardHeader title="Fee Details" />
          <CardBody>
            <div className="space-y-3">
              <div className="p-3 bg-gray-50 rounded space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Total Demanded:</span>
                  <span className="font-bold">
                    ₹{finance.totalDemanded.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Total Paid:</span>
                  <span className="font-bold text-green-600">
                    ₹{finance.totalPaid.toFixed(2)}
                  </span>
                </div>
                <div className="border-t pt-2 flex justify-between text-sm font-bold">
                  <span>Outstanding:</span>
                  <span
                    className={
                      finance.outstanding > 0
                        ? 'text-red-600'
                        : 'text-green-600'
                    }
                  >
                    ₹{finance.outstanding.toFixed(2)}
                  </span>
                </div>
              </div>
              <p className="text-xs text-gray-600">
                Demands: {finance.demandCount} | Payments:{' '}
                {finance.paymentCount}
              </p>
              <Link href={`/finance?student=${params.id}`}>
                <button className="w-full px-3 py-2 bg-green-600 text-white text-sm rounded font-medium hover:bg-green-700 transition">
                  View Ledger
                </button>
              </Link>
            </div>
          </CardBody>
        </Card>

        {/* Recent Exams */}
        <Card>
          <CardHeader title="Recent Exam Results" />
          <CardBody>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {academics.recentExams.length > 0 ? (
                academics.recentExams.map((exam: any) => (
                  <div key={exam.id} className="p-2 bg-gray-50 rounded">
                    <p className="text-sm font-medium text-gray-900">
                      {exam.exam.name}
                    </p>
                    <div className="flex justify-between items-center mt-1">
                      <span className="text-xs text-gray-600">
                        {exam.marksObtained}/{exam.exam.totalMarks}
                      </span>
                      <span
                        className={`text-xs font-bold px-2 py-0.5 rounded ${
                          exam.isPassed
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {exam.isPassed ? 'PASS' : 'FAIL'}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-600 text-center py-4">
                  No exam results yet
                </p>
              )}
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Action Buttons */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Link href={`/teachers/attendance?student=${params.id}`}>
            <button className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition flex items-center gap-2 justify-center">
              <Calendar className="w-4 h-4" />
              Mark Attendance
            </button>
          </Link>
          <Link href={`/finance?recordPayment=${params.id}`}>
            <button className="w-full px-4 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition flex items-center gap-2 justify-center">
              <DollarSign className="w-4 h-4" />
              Record Payment
            </button>
          </Link>
          <button className="w-full px-4 py-3 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition flex items-center gap-2 justify-center">
            <AlertCircle className="w-4 h-4" />
            Send Alert
          </button>
          <button className="w-full px-4 py-3 bg-gray-600 text-white rounded-lg font-medium hover:bg-gray-700 transition flex items-center gap-2 justify-center">
            <Award className="w-4 h-4" />
            Generate Report
          </button>
        </div>
      </div>
    </div>
  );
}
