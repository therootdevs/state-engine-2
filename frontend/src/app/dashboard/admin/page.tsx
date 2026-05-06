'use client';

import React, { useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  Users,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  Activity,
} from 'lucide-react';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { Alert } from '@/components/Alert';
import { useRealtimeStore } from '@/store/realtime';
import { useNotificationStore } from '@/store/notifications';
import { useSocket } from '@/hooks/useSocket';
import { useAuth } from '@/hooks/useAuth';
import { useApi } from '@/hooks/useApi';
import {
  useStudents,
  usePendingApprovals,
  useApproveWorkflow,
  useRejectWorkflow,
} from '@/hooks/api/useApiQueries';

interface MetricCard {
  label: string;
  value: string | number;
  change?: number;
  trend?: 'up' | 'down' | 'stable';
  icon: React.ReactNode;
  color: string;
}

export default function AdminDashboard() {
  const router = useRouter();
  const { user } = useAuth();
  const { isConnected } = useRealtimeStore();
  const { socket } = useSocket();
  const { notifications, unreadCount } = useNotificationStore();
  const { data: students } = useStudents(user?.companyId || '');
  const { data: pendingApprovals } = usePendingApprovals('ADMIN');
  const month = useMemo(() => {
    const now = new Date();
    const monthNum = String(now.getMonth() + 1).padStart(2, '0');
    return `${now.getFullYear()}-${monthNum}`;
  }, []);
  const { data: feeDemands } = useApi<any[]>(
    '/finance/fee-demands?take=500&skip=0',
  );
  const { data: approvedPayments } = useApi<any[]>(
    '/finance/payments?approvalStatus=APPROVED&take=500&skip=0',
  );
  const { data: attendanceSummaryPayload } = useApi<any>(
    `/attendance/heatmap/summary?month=${month}`,
  );
  const { mutateAsync: approveWorkflow, isPending: approving } =
    useApproveWorkflow();
  const { mutateAsync: rejectWorkflow, isPending: rejecting } =
    useRejectWorkflow();
  const [workingWorkflowId, setWorkingWorkflowId] = React.useState<
    string | null
  >(null);

  // Metrics state
  const [metrics, setMetrics] = React.useState<{
    totalStudents: number;
    totalRevenue: number;
    averageAttendance: number;
    activeExams: number;
  }>({
    totalStudents: 0,
    totalRevenue: 0,
    averageAttendance: 0,
    activeExams: 0,
  });

  // Update metrics when data changes
  useEffect(() => {
    if (students) {
      setMetrics((prev) => ({
        ...prev,
        totalStudents: students.length || 0,
      }));
    }
  }, [students]);

  useEffect(() => {
    if (approvedPayments) {
      const totalRevenue = approvedPayments.reduce(
        (sum: number, payment: any) =>
          sum + Number(payment.amountPaid || payment.amount || 0),
        0,
      );
      setMetrics((prev) => ({
        ...prev,
        totalRevenue,
      }));
    }
  }, [approvedPayments]);

  useEffect(() => {
    if (!attendanceSummaryPayload) return;

    const summaryRows = Array.isArray(attendanceSummaryPayload)
      ? attendanceSummaryPayload
      : Array.isArray(attendanceSummaryPayload?.data)
        ? attendanceSummaryPayload.data
        : [];

    const averageAttendance = summaryRows.length
      ? Math.round(
          summaryRows.reduce(
            (sum: number, row: any) =>
              sum +
              Number(row.averageAttendance || row.attendancePercentage || 0),
            0,
          ) / summaryRows.length,
        )
      : 0;

    setMetrics((prev) => ({
      ...prev,
      averageAttendance,
    }));
  }, [attendanceSummaryPayload]);

  useEffect(() => {
    if (!feeDemands) return;

    const activeExams = feeDemands.filter((demand: any) => {
      const status = String(demand.status || '').toUpperCase();
      return status === 'OVERDUE' || status === 'PARTIAL';
    }).length;

    setMetrics((prev) => ({
      ...prev,
      activeExams,
    }));
  }, [feeDemands]);

  // Listen for metrics updates via WebSocket
  useEffect(() => {
    if (socket) {
      socket.on('metrics:updated', (data) => {
        if (process.env.NODE_ENV !== 'production') {
          console.log('📊 Metrics update received:', data.metricType);
        }
        // Refresh corresponding metric
      });
    }

    return () => {
      if (socket) socket.off('metrics:updated');
    };
  }, [socket]);

  const metricCards: MetricCard[] = [
    {
      label: 'Total Students',
      value: metrics.totalStudents.toLocaleString(),
      icon: <Users className="w-6 h-6" />,
      color: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Revenue',
      value: `₹${(metrics.totalRevenue / 100000).toFixed(1)}L`,
      icon: <TrendingUp className="w-6 h-6" />,
      color: 'bg-green-50 text-green-600',
    },
    {
      label: 'Attendance Rate',
      value: `${metrics.averageAttendance}%`,
      icon: <Activity className="w-6 h-6" />,
      color: 'bg-purple-50 text-purple-600',
    },
    {
      label: 'Critical Dues',
      value: metrics.activeExams,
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
          <h1 className="text-4xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-2">Welcome back, {user?.name}</p>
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
      {notifications.filter((n) => !n.read).length > 0 && (
        <Alert
          type="warning"
          title={`${notifications.filter((n) => !n.read).length} Pending Actions`}
          message="You have unread notifications and pending approvals"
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
                  {card.change !== undefined && (
                    <p
                      className={`text-sm mt-2 ${
                        card.trend === 'up' ? 'text-green-600' : 'text-red-600'
                      }`}
                    >
                      {card.trend === 'up' ? '+' : ''}
                      {card.change}% from last month
                    </p>
                  )}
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
              subtitle={`${pendingApprovals?.length || 0} workflows awaiting approval`}
            />
            <CardBody>
              {pendingApprovals && pendingApprovals.length > 0 ? (
                <div className="space-y-4">
                  {pendingApprovals.slice(0, 5).map((workflow: any) => (
                    <div
                      key={workflow.id}
                      className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition"
                    >
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900">
                          {workflow.type} Request
                        </p>
                        <p className="text-sm text-gray-600">
                          {new Date(workflow.createdAt).toLocaleDateString()}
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
                          className="px-3 py-1 bg-green-100 text-green-700 rounded text-sm font-medium hover:bg-green-200 transition disabled:opacity-50"
                        >
                          <CheckCircle className="w-4 h-4 inline mr-1" />
                          Approve
                        </button>
                        <button
                          onClick={() => handleReject(workflow.id)}
                          disabled={
                            approving ||
                            rejecting ||
                            workingWorkflowId === workflow.id
                          }
                          className="px-3 py-1 bg-red-100 text-red-700 rounded text-sm font-medium hover:bg-red-200 transition disabled:opacity-50"
                        >
                          <XCircle className="w-4 h-4 inline mr-1" />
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
            <CardHeader title="Quick Actions" />
            <CardBody>
              <div className="space-y-3">
                <button
                  onClick={() => router.push('/students/new')}
                  className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition text-left"
                >
                  ➕ Add Student
                </button>
                <button
                  onClick={() => router.push('/timetables')}
                  className="w-full px-4 py-3 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition text-left"
                >
                  📅 Create Timetable
                </button>
                <button
                  onClick={() => router.push('/dashboard')}
                  className="w-full px-4 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition text-left"
                >
                  📊 View Reports
                </button>
                <button
                  onClick={() => router.push('/finance')}
                  className="w-full px-4 py-3 bg-orange-600 text-white rounded-lg font-medium hover:bg-orange-700 transition text-left"
                >
                  💰 Finance Overview
                </button>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader title="Recent Activity" />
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
                    {notification.type === 'PAYMENT' && (
                      <div className="w-2 h-2 bg-green-500 rounded-full mt-1.5" />
                    )}
                    {notification.type === 'ATTENDANCE' && (
                      <div className="w-2 h-2 bg-purple-500 rounded-full mt-1.5" />
                    )}
                    {notification.type === 'WORKFLOW' && (
                      <div className="w-2 h-2 bg-orange-500 rounded-full mt-1.5" />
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
                  {!notification.read && (
                    <div className="flex-shrink-0 w-2 h-2 bg-blue-600 rounded-full mt-2" />
                  )}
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
