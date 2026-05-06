'use client';

import { useEffect, useMemo, useState } from 'react';
import apiClient from '@/lib/api';

interface ApiEnvelope<T> {
  statusCode: number;
  message: string;
  data: T;
}

interface StudentProfile {
  id: string;
  user?: {
    firstName?: string;
    lastName?: string;
    avatar?: string | null;
  };
  enrollments?: Array<{
    section?: {
      sectionSubjects?: Array<unknown>;
    };
  }>;
}

interface AttendanceOverview {
  attendancePercentage?: number;
  summary?: {
    attendancePercentage?: string | number;
  };
}

interface FeeDemand {
  id: string;
  amount: number;
  status: string;
}

interface FeeDemandPayload {
  data?: FeeDemand[];
  summary?: {
    pendingAmount?: number;
    totalAmount?: number;
    status?: string;
  };
}

interface NotificationItem {
  id: string;
  title: string;
  message?: string;
  type?: string;
  createdAt: string;
}

interface NotificationPayload {
  unreadCount: number;
  recentActivity: NotificationItem[];
}

export interface StudentDashboardData {
  studentName: string;
  avatar: string | null;
  attendancePercentage: number;
  attendanceTone: 'success' | 'warning' | 'danger';
  pendingAmount: number;
  totalAmount: number;
  feeStatus: 'PAID' | 'PARTIAL' | 'OVERDUE';
  subjectsEnrolled: number;
  unreadNotifications: number;
  recentActivity: NotificationItem[];
}

export function useStudentData() {
  const [data, setData] = useState<StudentDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        setLoading(true);
        setError(null);

        const [studentRes, attendanceRes, feeRes, notificationRes] =
          await Promise.all([
            apiClient.get<ApiEnvelope<StudentProfile>>('/students/me'),
            apiClient.get<ApiEnvelope<AttendanceOverview>>(
              '/attendance?studentId=me',
            ),
            apiClient.get<ApiEnvelope<FeeDemandPayload>>(
              '/finance/fee-demands?studentId=me',
            ),
            apiClient.get<ApiEnvelope<NotificationPayload>>('/notifications'),
          ]);

        const student = studentRes.data.data;
        const attendance = attendanceRes.data.data;
        const feePayload = feeRes.data.data as FeeDemandPayload | FeeDemand[];
        const notifications = notificationRes.data.data;

        const rawAttendance = Number(
          attendance.attendancePercentage ??
            attendance.summary?.attendancePercentage ??
            0,
        );

        const attendancePercentage = Number.isFinite(rawAttendance)
          ? rawAttendance
          : 0;

        let attendanceTone: 'success' | 'warning' | 'danger' = 'success';
        if (attendancePercentage < 60) {
          attendanceTone = 'danger';
        } else if (attendancePercentage <= 75) {
          attendanceTone = 'warning';
        }

        const subjectCount = new Set(
          (student.enrollments || []).flatMap((enrollment) =>
            (enrollment.section?.sectionSubjects || []).map(
              (subject: any) => subject?.subject?.id || subject?.id,
            ),
          ),
        ).size;

        const feeDemands = Array.isArray(feePayload)
          ? feePayload
          : Array.isArray(feePayload?.data)
            ? feePayload.data
            : [];

        const totalAmount = feeDemands.reduce(
          (sum, item) => sum + Number(item.amount || 0),
          0,
        );
        const pendingAmount = feeDemands
          .filter((item) =>
            ['PENDING', 'PARTIAL', 'OVERDUE'].includes(
              String(item.status).toUpperCase(),
            ),
          )
          .reduce((sum, item) => sum + Number(item.amount || 0), 0);

        const hasOverdue = feeDemands.some(
          (item) => String(item.status).toUpperCase() === 'OVERDUE',
        );
        const feeStatusRaw = String(
          Array.isArray(feePayload)
            ? pendingAmount <= 0
              ? 'PAID'
              : hasOverdue
                ? 'OVERDUE'
                : 'PARTIAL'
            : feePayload?.summary?.status ||
                (pendingAmount <= 0
                  ? 'PAID'
                  : hasOverdue
                    ? 'OVERDUE'
                    : 'PARTIAL'),
        ).toUpperCase();
        const feeStatus: 'PAID' | 'PARTIAL' | 'OVERDUE' =
          feeStatusRaw === 'PAID'
            ? 'PAID'
            : feeStatusRaw === 'OVERDUE'
              ? 'OVERDUE'
              : 'PARTIAL';

        const studentName =
          `${student.user?.firstName || ''} ${student.user?.lastName || ''}`.trim() ||
          'Student';

        if (!active) return;

        setData({
          studentName,
          avatar: student.user?.avatar || null,
          attendancePercentage,
          attendanceTone,
          pendingAmount,
          totalAmount,
          feeStatus,
          subjectsEnrolled: subjectCount,
          unreadNotifications: Number(notifications.unreadCount || 0),
          recentActivity: (notifications.recentActivity || []).slice(0, 5),
        });
      } catch (err: any) {
        if (!active) return;
        setError(err?.message || 'Unable to load dashboard data');
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      active = false;
    };
  }, []);

  const isEmpty = useMemo(
    () => !loading && !error && !data,
    [loading, error, data],
  );

  return {
    data,
    loading,
    error,
    isEmpty,
  };
}
