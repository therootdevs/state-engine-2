'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Calendar,
  BookOpen,
  TrendingUp,
  AlertCircle,
  Clock,
  CheckCircle,
  FileText,
  Home,
} from 'lucide-react';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { Alert } from '@/components/Alert';
import { useRealtimeStore } from '@/store/realtime';
import { useNotificationStore } from '@/store/notifications';
import { useSocket } from '@/hooks/useSocket';
import { useAuth } from '@/hooks/useAuth';
import {
  useStudent,
  useStudentTranscript,
  useAttendanceReport,
  useStudentFees,
  useStudentResults,
  useTimetable,
} from '@/hooks/api/useApiQueries';

export default function StudentDashboard() {
  const router = useRouter();
  const { user } = useAuth();
  const { isConnected } = useRealtimeStore();
  const { notifications } = useNotificationStore();

  // Fetch student data
  const { data: student } = useStudent(user?.studentId || '');
  const { data: transcript } = useStudentTranscript(user?.studentId || '');
  const { data: attendance } = useAttendanceReport(user?.studentId || '');
  const { data: fees } = useStudentFees(user?.studentId || '');
  const { data: results } = useStudentResults(user?.studentId || '');
  const { data: timetable } = useTimetable(student?.sectionId || '');

  // Subscribe to personal updates
  const { subscribe } = useSocket();
  useEffect(() => {
    if (isConnected && user?.studentId) {
      subscribe('student', user.studentId);
    }
  }, [isConnected, user, subscribe]);

  // Calculate metrics
  const [metrics, setMetrics] = React.useState({
    gpa: 0,
    attendance: 0,
    feesPending: 0,
    testsGiven: 0,
  });

  useEffect(() => {
    setMetrics({
      gpa: transcript?.gpa || 0,
      attendance: attendance?.percentage || 0,
      feesPending:
        fees?.reduce((sum: number, f: any) => sum + f.amount, 0) || 0,
      testsGiven: results?.length || 0,
    });
  }, [transcript, attendance, fees, results]);

  const todaySchedule =
    timetable?.slots?.filter(
      (slot: any) =>
        new Date(slot.date).toDateString() === new Date().toDateString(),
    ) || [];

  const unreadNotifications = notifications.filter((n) => !n.read);

  return (
    <div className="space-y-8 p-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-4xl font-bold text-gray-900">My Dashboard</h1>
          <p className="text-gray-600 mt-2">
            Welcome back, {user?.name} • {student?.registrationNo}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div
            className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
              isConnected
                ? 'bg-green-50 text-green-700'
                : 'bg-red-50 text-red-700'
            }`}
          >
            <div
              className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}
            />
            {isConnected ? 'Connected' : 'Offline'}
          </div>
        </div>
      </div>

      {/* Alerts */}
      {metrics.feesPending > 0 && (
        <Alert
          type="warning"
          title={`Fees Pending: ₹${metrics.feesPending}`}
          message="Please pay your pending fees to avoid suspension"
        />
      )}

      {metrics.attendance < 75 && (
        <Alert
          type="error"
          title={`Low Attendance: ${metrics.attendance}%`}
          message="Your attendance is below 75%. You may be marked absent from promotion."
        />
      )}

      {unreadNotifications.length > 0 && (
        <Alert
          type="info"
          title={`${unreadNotifications.length} New Messages`}
          message="You have unread notifications from your teachers"
        />
      )}

      {/* Academic Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardBody>
            <div className="flex justify-between items-start">
              <div>
                <p className="text-gray-600 text-sm font-medium">GPA</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  {metrics.gpa.toFixed(2)}
                </p>
                <p className="text-xs text-gray-500 mt-2">Out of 10.0</p>
              </div>
              <div className="p-3 rounded-lg bg-blue-50 text-blue-600">
                <TrendingUp className="w-6 h-6" />
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <div className="flex justify-between items-start">
              <div>
                <p className="text-gray-600 text-sm font-medium">Attendance</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  {metrics.attendance}%
                </p>
                <p
                  className={`text-xs mt-2 ${
                    metrics.attendance >= 75 ? 'text-green-600' : 'text-red-600'
                  }`}
                >
                  {metrics.attendance >= 75 ? '✓ On track' : '⚠ Below minimum'}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-purple-50 text-purple-600">
                <CheckCircle className="w-6 h-6" />
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <div className="flex justify-between items-start">
              <div>
                <p className="text-gray-600 text-sm font-medium">
                  Fees Pending
                </p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  ₹{metrics.feesPending}
                </p>
                <p className="text-xs text-gray-500 mt-2">To be paid</p>
              </div>
              <div className="p-3 rounded-lg bg-orange-50 text-orange-600">
                <AlertCircle className="w-6 h-6" />
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <div className="flex justify-between items-start">
              <div>
                <p className="text-gray-600 text-sm font-medium">Tests Given</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  {metrics.testsGiven}
                </p>
                <p className="text-xs text-gray-500 mt-2">Among total tests</p>
              </div>
              <div className="p-3 rounded-lg bg-green-50 text-green-600">
                <FileText className="w-6 h-6" />
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Schedule */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader
              title="Today's Schedule"
              subtitle={new Date().toLocaleDateString('en-IN', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
              })}
            />
            <CardBody>
              {todaySchedule && todaySchedule.length > 0 ? (
                <div className="space-y-4">
                  {todaySchedule.map((slot: any, idx: number) => (
                    <div
                      key={idx}
                      className="flex items-center gap-4 p-4 border border-blue-200 rounded-lg bg-blue-50"
                    >
                      <div className="flex-shrink-0">
                        <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">
                          {new Date(slot.startTime)
                            .getHours()
                            .toString()
                            .padStart(2, '0')}
                        </div>
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900">
                          {slot.subject || 'Class'}
                        </p>
                        <p className="text-sm text-gray-600 mt-1">
                          {slot.startTime} - {slot.endTime} • Room{' '}
                          {slot.roomNumber || 'TBA'}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          Teacher: {slot.teacher || 'TBA'}
                        </p>
                      </div>
                      <div className="flex-shrink-0">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                          LIVE
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Home className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600">
                    No classes scheduled for today
                  </p>
                </div>
              )}
            </CardBody>
          </Card>
        </div>

        {/* Quick Links */}
        <div>
          <Card>
            <CardHeader title="Quick Links" />
            <CardBody>
              <div className="space-y-3">
                <button
                  onClick={() => router.push('/timetables')}
                  className="w-full px-4 py-3 bg-blue-50 text-blue-600 rounded-lg font-medium hover:bg-blue-100 transition text-sm text-left flex items-center gap-2"
                >
                  <Calendar className="w-4 h-4" />
                  View Timetable
                </button>
                <button
                  onClick={() => router.push('/academics')}
                  className="w-full px-4 py-3 bg-purple-50 text-purple-600 rounded-lg font-medium hover:bg-purple-100 transition text-sm text-left flex items-center gap-2"
                >
                  <BookOpen className="w-4 h-4" />
                  My Courses
                </button>
                <button
                  onClick={() => router.push('/exams')}
                  className="w-full px-4 py-3 bg-green-50 text-green-600 rounded-lg font-medium hover:bg-green-100 transition text-sm text-left flex items-center gap-2"
                >
                  <TrendingUp className="w-4 h-4" />
                  View Results
                </button>
                <button
                  onClick={() => router.push('/finance')}
                  className="w-full px-4 py-3 bg-orange-50 text-orange-600 rounded-lg font-medium hover:bg-orange-100 transition text-sm text-left flex items-center gap-2"
                >
                  <FileText className="w-4 h-4" />
                  Pay Fees
                </button>
                <button
                  onClick={() => router.push('/attendance')}
                  className="w-full px-4 py-3 bg-red-50 text-red-600 rounded-lg font-medium hover:bg-red-100 transition text-sm text-left flex items-center gap-2"
                >
                  <AlertCircle className="w-4 h-4" />
                  Leave Application
                </button>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>

      {/* Recent Results */}
      {results && results.length > 0 && (
        <Card>
          <CardHeader
            title="Recent Results"
            subtitle="Your latest exam scores"
          />
          <CardBody>
            <div className="space-y-4">
              {results.slice(0, 5).map((result: any) => (
                <div
                  key={result.id}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-lg"
                >
                  <div>
                    <p className="font-semibold text-gray-900">
                      {result.examName || result.subject}
                    </p>
                    <p className="text-sm text-gray-600">
                      {new Date(
                        result.examDate || result.createdAt,
                      ).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-2xl font-bold text-gray-900">
                        {result.marks}/{result.totalMarks}
                      </p>
                      <p className="text-xs text-gray-500">
                        {((result.marks / result.totalMarks) * 100).toFixed(1)}%
                      </p>
                    </div>
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-white ${
                        (result.marks / result.totalMarks) * 100 >= 75
                          ? 'bg-green-500'
                          : (result.marks / result.totalMarks) * 100 >= 60
                            ? 'bg-yellow-500'
                            : 'bg-red-500'
                      }`}
                    >
                      {((result.marks / result.totalMarks) * 100).toFixed(0)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      )}

      {/* Messages & Announcements */}
      <Card>
        <CardHeader title="Messages & Announcements" />
        <CardBody>
          {notifications.length > 0 ? (
            <div className="space-y-4">
              {notifications.slice(0, 10).map((notification) => (
                <div
                  key={notification.id}
                  className={`flex items-start gap-4 p-4 rounded-lg border ${
                    notification.read
                      ? 'bg-gray-50 border-gray-200'
                      : 'bg-blue-50 border-blue-200'
                  }`}
                >
                  <div className="flex-shrink-0">
                    {notification.priority === 'HIGH' && (
                      <AlertCircle className="w-5 h-5 text-red-500 mt-1" />
                    )}
                    {notification.priority === 'MEDIUM' && (
                      <Clock className="w-5 h-5 text-orange-500 mt-1" />
                    )}
                    {notification.priority === 'LOW' && (
                      <CheckCircle className="w-5 h-5 text-green-500 mt-1" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p
                      className={`font-semibold ${
                        notification.read ? 'text-gray-600' : 'text-gray-900'
                      }`}
                    >
                      {notification.title}
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      {notification.message}
                    </p>
                    <p className="text-xs text-gray-500 mt-2">
                      {new Date(notification.createdAt).toLocaleString()}
                    </p>
                  </div>
                  {!notification.read && (
                    <div className="w-2 h-2 bg-blue-600 rounded-full flex-shrink-0 mt-2" />
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-600 text-center py-8">
              No messages or announcements
            </p>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
