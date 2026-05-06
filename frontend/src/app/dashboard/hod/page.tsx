'use client';

import React, { useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  Users,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  BookOpen,
} from 'lucide-react';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { Alert } from '@/components/Alert';
import { useRealtimeStore } from '@/store/realtime';
import { useNotificationStore } from '@/store/notifications';
import { useAuth } from '@/hooks/useAuth';
import {
  useStudents,
  useSections,
  usePendingApprovals,
  useBatchAttendanceReport,
  useApproveWorkflow,
  useRejectWorkflow,
} from '@/hooks/api/useApiQueries';

export default function HODDashboard() {
  const router = useRouter();
  const { user } = useAuth();
  const { isConnected } = useRealtimeStore();
  const { notifications, unreadCount } = useNotificationStore();

  // Get department data (assuming user has departmentId)
  const deptId = user?.departmentId;
  const { data: sections } = useSections(user?.branchId || '');
  const { data: students } = useStudents(user?.companyId || '');
  const { data: pendingApprovals } = usePendingApprovals('HOD');
  const { mutateAsync: approveWorkflow, isPending: approving } =
    useApproveWorkflow();
  const { mutateAsync: rejectWorkflow, isPending: rejecting } =
    useRejectWorkflow();
  const [workingWorkflowId, setWorkingWorkflowId] = React.useState<
    string | null
  >(null);
  const { data: attendanceReport } = useBatchAttendanceReport(
    sections?.[0]?.id || '',
  );

  // Filter students by department
  const deptStudents = useMemo(
    () => students?.filter((s: any) => s.departmentId === deptId) || [],
    [students, deptId],
  );

  // Metrics state
  const [metrics, setMetrics] = React.useState({
    totalStudents: 0,
    sections: 0,
    avgAttendance: 0,
    pendingApprovals: 0,
  });

  useEffect(() => {
    setMetrics({
      totalStudents: deptStudents.length,
      sections: sections?.length || 0,
      avgAttendance: attendanceReport?.averageAttendance || 0,
      pendingApprovals: pendingApprovals?.length || 0,
    });
  }, [deptStudents, sections, attendanceReport, pendingApprovals]);

  const metricCards = [
    {
      label: 'Department Students',
      value: metrics.totalStudents,
      icon: <Users className="w-6 h-6" />,
      color: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Sections',
      value: metrics.sections,
      icon: <BookOpen className="w-6 h-6" />,
      color: 'bg-purple-50 text-purple-600',
    },
    {
      label: 'Avg Attendance',
      value: `${metrics.avgAttendance}%`,
      icon: <TrendingUp className="w-6 h-6" />,
      color: 'bg-green-50 text-green-600',
    },
    {
      label: 'Pending Approvals',
      value: metrics.pendingApprovals,
      icon: <Clock className="w-6 h-6" />,
      color: 'bg-orange-50 text-orange-600',
    },
  ];

  const handleApprove = async (workflowId: string) => {
    setWorkingWorkflowId(workflowId);
    try {
      await approveWorkflow({ workflowId });
    } finally {
      setWorkingWorkflowId(null);
    }
  };

  const handleReject = async (workflowId: string) => {
    setWorkingWorkflowId(workflowId);
    try {
      await rejectWorkflow({ workflowId });
    } finally {
      setWorkingWorkflowId(null);
    }
  };

  return (
    <div className="space-y-8 p-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-4xl font-bold text-gray-900">HOD Dashboard</h1>
          <p className="text-gray-600 mt-2">
            Welcome, {user?.name} - {user?.departmentName}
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
          {unreadCount > 0 && (
            <div className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
              {unreadCount} new
            </div>
          )}
        </div>
      </div>

      {/* Alerts */}
      {metrics.pendingApprovals > 0 && (
        <Alert
          type="warning"
          title={`${metrics.pendingApprovals} Pending Approvals`}
          message="You have workflows awaiting your approval"
        />
      )}

      {metrics.avgAttendance < 75 && (
        <Alert
          type="error"
          title="Low Attendance Alert"
          message={`Department attendance is ${metrics.avgAttendance}%. Please review attendance records.`}
        />
      )}

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metricCards.map((card, index) => (
          <Card key={index}>
            <CardBody>
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-gray-600 text-sm font-medium">
                    {card.label}
                  </p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">
                    {card.value}
                  </p>
                </div>
                <div className={`p-3 rounded-lg ${card.color}`}>
                  {card.icon}
                </div>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pending Approvals */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader
              title="Pending Approvals"
              subtitle={`${metrics.pendingApprovals} workflows awaiting your action`}
            />
            <CardBody>
              {pendingApprovals && pendingApprovals.length > 0 ? (
                <div className="space-y-4">
                  {pendingApprovals.map((workflow: any) => (
                    <div
                      key={workflow.id}
                      className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition"
                    >
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900">
                          {workflow.type === 'ENROLLMENT' &&
                            '👥 Student Enrollment'}
                          {workflow.type === 'PAYMENT' && '💰 Fee Payment'}
                          {workflow.type === 'EXAM' && '📝 Exam Schedule'}
                          {workflow.type === 'ATTENDANCE' && '✓ Attendance'}
                        </p>
                        <p className="text-sm text-gray-600">
                          {new Date(workflow.createdAt).toLocaleDateString()}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          ID: {workflow.id.substring(0, 8)}...
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleApprove(workflow.id)}
                          disabled={
                            approving ||
                            rejecting ||
                            workingWorkflowId === workflow.id
                          }
                          className="px-3 py-1 bg-green-100 text-green-700 rounded text-sm font-medium hover:bg-green-200 transition flex items-center gap-1 disabled:opacity-50"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Approve
                        </button>
                        <button
                          onClick={() => handleReject(workflow.id)}
                          disabled={
                            approving ||
                            rejecting ||
                            workingWorkflowId === workflow.id
                          }
                          className="px-3 py-1 bg-red-100 text-red-700 rounded text-sm font-medium hover:bg-red-200 transition flex items-center gap-1 disabled:opacity-50"
                        >
                          <XCircle className="w-4 h-4" />
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-600 text-center py-8">
                  No pending approvals
                </p>
              )}
            </CardBody>
          </Card>
        </div>

        {/* Quick Actions */}
        <div>
          <Card>
            <CardHeader title="Department Actions" />
            <CardBody>
              <div className="space-y-3">
                <button
                  onClick={() => router.push('/timetables')}
                  className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition text-sm"
                >
                  📅 Create Timetable
                </button>
                <button
                  onClick={() => router.push('/attendance')}
                  className="w-full px-4 py-3 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition text-sm"
                >
                  ✓ Mark Attendance
                </button>
                <button
                  onClick={() => router.push('/dashboard')}
                  className="w-full px-4 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition text-sm"
                >
                  📊 View Reports
                </button>
                <button
                  onClick={() => router.push('/students')}
                  className="w-full px-4 py-3 bg-orange-600 text-white rounded-lg font-medium hover:bg-orange-700 transition text-sm"
                >
                  👥 Manage Students
                </button>
                <button
                  onClick={() => router.push('/exams')}
                  className="w-full px-4 py-3 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition text-sm"
                >
                  📝 Schedule Exams
                </button>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>

      {/* My Sections */}
      <Card>
        <CardHeader
          title="My Sections"
          subtitle={`${sections?.length || 0} sections under your management`}
        />
        <CardBody>
          {sections && sections.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {sections.map((section: any) => (
                <div
                  key={section.id}
                  className="p-4 border border-gray-200 rounded-lg hover:border-blue-200 hover:bg-blue-50 transition cursor-pointer"
                >
                  <h3 className="font-semibold text-gray-900">
                    {section.name}
                  </h3>
                  <div className="mt-3 space-y-2 text-sm text-gray-600">
                    <p>📚 Class: {section.classLevel || 'N/A'}</p>
                    <p>
                      👥 Students:{' '}
                      {
                        deptStudents.filter(
                          (s: any) => s.studentClass === section.name,
                        ).length
                      }
                    </p>
                    <p>🏢 Room: {section.roomNumber || 'TBA'}</p>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <button
                      onClick={() => router.push('/students')}
                      className="flex-1 px-3 py-1 bg-blue-50 text-blue-600 rounded text-xs font-medium hover:bg-blue-100 transition"
                    >
                      View
                    </button>
                    <button
                      onClick={() => router.push('/academics/sections')}
                      className="flex-1 px-3 py-1 bg-purple-50 text-purple-600 rounded text-xs font-medium hover:bg-purple-100 transition"
                    >
                      Edit
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-600 text-center py-8">
              No sections assigned
            </p>
          )}
        </CardBody>
      </Card>

      {/* Recent Activity */}
      <Card>
        <CardHeader title="Department Activity" />
        <CardBody>
          {notifications.length > 0 ? (
            <div className="space-y-4">
              {notifications.slice(0, 10).map((notification) => (
                <div
                  key={notification.id}
                  className="flex items-start gap-4 pb-4 border-b border-gray-200 last:border-0"
                >
                  <div className="flex-shrink-0 mt-1">
                    {notification.type === 'ENROLLMENT' && (
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-1.5" />
                    )}
                    {notification.type === 'ATTENDANCE' && (
                      <div className="w-2 h-2 bg-purple-500 rounded-full mt-1.5" />
                    )}
                    {notification.type === 'WORKFLOW' && (
                      <div className="w-2 h-2 bg-orange-500 rounded-full mt-1.5" />
                    )}
                    {notification.type === 'EXAM' && (
                      <div className="w-2 h-2 bg-red-500 rounded-full mt-1.5" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900">
                      {notification.title}
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      {notification.message}
                    </p>
                    <p className="text-xs text-gray-500 mt-2">
                      {new Date(notification.createdAt).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-600 text-center py-8">No recent activity</p>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
