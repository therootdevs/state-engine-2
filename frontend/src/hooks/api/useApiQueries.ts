/**
 * API Hooks for Student Management
 * Real-time data fetching with React Query
 */

'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '@/lib/api';

const unwrapData = <T = any>(payload: any): T => {
  if (payload && typeof payload === 'object' && 'data' in payload) {
    return payload.data as T;
  }
  return payload as T;
};

const getCurrentUserId = (): string | null => {
  if (typeof window === 'undefined') return null;

  const raw = localStorage.getItem('user');
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw);
    return parsed?.id || null;
  } catch {
    return null;
  }
};

// ============================================================================
// STUDENTS
// ============================================================================

export const useStudents = (companyId: string, options?: any) => {
  return useQuery({
    queryKey: ['students', companyId],
    queryFn: async () => {
      const { data } = await apiClient.get('/students', {
        params: { ...options },
      });
      return unwrapData<any[]>(data) || [];
    },
    enabled: !!companyId,
    staleTime: 1000 * 60 * 5,
  });
};

export const useStudent = (studentId: string) => {
  return useQuery({
    queryKey: ['student', studentId],
    queryFn: async () => {
      const { data } = await apiClient.get(`/students/${studentId}`);
      return unwrapData(data);
    },
    enabled: !!studentId,
  });
};

export const useCreateStudent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (studentData: any) => {
      const { data } = await apiClient.post('/students', studentData);
      return unwrapData(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
    },
  });
};

export const useUpdateStudent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ studentId, ...data }: any) => {
      const response = await apiClient.put(`/students/${studentId}`, data);
      return unwrapData(response.data);
    },
    onSuccess: (_, { studentId }) => {
      queryClient.invalidateQueries({ queryKey: ['student', studentId] });
      queryClient.invalidateQueries({ queryKey: ['students'] });
    },
  });
};

export const useEnrollStudent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ studentId, ...enrollmentData }: any) => {
      const { data } = await apiClient.post(
        `/students/${studentId}/enrollments`,
        enrollmentData,
      );
      return unwrapData(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
    },
  });
};

export const useStudentTranscript = (studentId: string) => {
  return useQuery({
    queryKey: ['transcript', studentId],
    queryFn: async () => {
      const { data } = await apiClient.get(`/students/${studentId}/profile`);
      return unwrapData(data);
    },
    enabled: !!studentId,
  });
};

// ============================================================================
// ACADEMICS - BRANCHES
// ============================================================================

export const useBranches = (companyId: string) => {
  return useQuery({
    queryKey: ['branches', companyId],
    queryFn: async () => {
      const { data } = await apiClient.get('/academics/branches', {
        params: {},
      });
      return unwrapData<any[]>(data) || [];
    },
    enabled: !!companyId,
    staleTime: 1000 * 60 * 15, // 15 min - rarely changes
  });
};

export const useBranch = (branchId: string) => {
  return useQuery({
    queryKey: ['branch', branchId],
    queryFn: async () => {
      const { data } = await apiClient.get(`/academics/branches/${branchId}`);
      return unwrapData(data);
    },
    enabled: !!branchId,
  });
};

export const useCreateBranch = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (branchData: any) => {
      const { data } = await apiClient.post('/academics/branches', branchData);
      return unwrapData(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['branches'] });
    },
  });
};

// ============================================================================
// ACADEMICS - SECTIONS
// ============================================================================

export const useSections = (branchId: string) => {
  return useQuery({
    queryKey: ['sections', branchId],
    queryFn: async () => {
      const { data } = await apiClient.get('/academics/sections');
      const sections = unwrapData<any[]>(data) || [];
      return branchId
        ? sections.filter((section: any) => section.branchId === branchId)
        : sections;
    },
    enabled: true,
  });
};

export const useSection = (sectionId: string) => {
  return useQuery({
    queryKey: ['section', sectionId],
    queryFn: async () => {
      const { data } = await apiClient.get(`/academics/sections/${sectionId}`);
      return unwrapData(data);
    },
    enabled: !!sectionId,
  });
};

// ============================================================================
// ATTENDANCE
// ============================================================================

export const useTimetable = (sectionId: string) => {
  return useQuery({
    queryKey: ['timetable', sectionId],
    queryFn: async () => {
      const { data } = await apiClient.get(`/timetables/section/${sectionId}`);
      return unwrapData(data);
    },
    enabled: !!sectionId,
  });
};

export const useAttendanceSessions = (filters?: any) => {
  return useQuery({
    queryKey: ['attendance-sessions', filters],
    queryFn: async () => {
      const { data } = await apiClient.get('/attendance/sessions', {
        params: filters,
      });
      return unwrapData<any[]>(data) || [];
    },
    staleTime: 1000 * 60, // 1 min - sessions change frequently
  });
};

export const useCreateAttendanceSession = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (sessionData: any) => {
      const { data } = await apiClient.post(
        '/attendance/sessions',
        sessionData,
      );
      return unwrapData(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance-sessions'] });
    },
  });
};

export const useRecordAttendance = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ sessionId, records }: any) => {
      const { data } = await apiClient.post(
        `/attendance/sessions/${sessionId}/mark-bulk`,
        { records },
      );
      return unwrapData(data);
    },
    onSuccess: (_, { sessionId }) => {
      queryClient.invalidateQueries({
        queryKey: ['attendance-sessions', sessionId],
      });
    },
  });
};

export const useAttendanceReport = (studentId: string) => {
  return useQuery({
    queryKey: ['attendance-report', studentId],
    queryFn: async () => {
      const { data } = await apiClient.get(
        `/attendance/students/${studentId}/report`,
      );
      return unwrapData(data);
    },
    enabled: !!studentId,
  });
};

export const useBatchAttendanceReport = (sectionId: string) => {
  return useQuery({
    queryKey: ['batch-attendance-report', sectionId],
    queryFn: async () => {
      const { data } = await apiClient.get('/attendance/history', {
        params: { sectionId },
      });
      return unwrapData(data);
    },
    enabled: !!sectionId,
  });
};

// ============================================================================
// FINANCE
// ============================================================================

export const useStudentFees = (studentId: string) => {
  return useQuery({
    queryKey: ['student-fees', studentId],
    queryFn: async () => {
      const { data } = await apiClient.get(
        `/finance/fee-demands/student/${studentId}`,
      );
      return unwrapData<any[]>(data) || [];
    },
    enabled: !!studentId,
  });
};

export const useRecordPayment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (paymentData: any) => {
      const { data } = await apiClient.post(
        '/finance/fee-payments',
        paymentData,
      );
      return unwrapData(data);
    },
    onSuccess: (_, { studentId }) => {
      queryClient.invalidateQueries({
        queryKey: ['student-ledger', studentId],
      });
      queryClient.invalidateQueries({ queryKey: ['student-fees', studentId] });
    },
  });
};

export const useStudentLedger = (studentId: string) => {
  return useQuery({
    queryKey: ['student-ledger', studentId],
    queryFn: async () => {
      const { data } = await apiClient.get('/finance/ledger', {
        params: { studentId },
      });
      return unwrapData(data);
    },
    enabled: !!studentId,
  });
};

export const useFinanceReports = (reportType: string, filters?: any) => {
  return useQuery({
    queryKey: ['finance-reports', reportType, filters],
    queryFn: async () => {
      if (reportType === 'defaulters') {
        const { data } = await apiClient.get('/finance/defaulters/report', {
          params: filters,
        });
        return unwrapData(data);
      }

      const { data } = await apiClient.get('/finance/ledger/summary', {
        params: filters,
      });
      return unwrapData(data);
    },
  });
};

// ============================================================================
// EXAMS
// ============================================================================

export const useExamSchedule = (sectionId: string) => {
  return useQuery({
    queryKey: ['exam-schedule', sectionId],
    queryFn: async () => {
      const { data } = await apiClient.get('/exams');
      const exams = unwrapData<any[]>(data) || [];
      return sectionId
        ? exams.filter((exam: any) => exam.sectionId === sectionId)
        : exams;
    },
    enabled: true,
  });
};

export const useCreateExam = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (examData: any) => {
      const { data } = await apiClient.post('/exams', examData);
      return unwrapData(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exam-schedule'] });
    },
  });
};

export const useStudentResults = (studentId: string) => {
  return useQuery({
    queryKey: ['student-results', studentId],
    queryFn: async () => {
      const { data } = await apiClient.get(
        `/exams/results/student/${studentId}`,
      );
      return unwrapData<any[]>(data) || [];
    },
    enabled: !!studentId,
  });
};

export const useRecordExamResult = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (resultData: any) => {
      const { data } = await apiClient.post('/exams/results', resultData);
      return unwrapData(data);
    },
    onSuccess: (_, resultData) => {
      queryClient.invalidateQueries({
        queryKey: ['student-results', resultData.studentId],
      });
    },
  });
};

export const useExamPerformanceReport = (filters?: any) => {
  return useQuery({
    queryKey: ['exam-performance-report', filters],
    queryFn: async () => {
      const { data } = await apiClient.get('/exams', { params: filters });
      return unwrapData<any[]>(data) || [];
    },
  });
};

// ============================================================================
// TIMETABLE
// ============================================================================

export const useCreateTimetable = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (timetableData: any) => {
      const { data } = await apiClient.post('/timetables', timetableData);
      return unwrapData(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['timetable'] });
    },
  });
};

export const useUpdateTimetable = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ timetableId, ...data }: any) => {
      const response = await apiClient.put(`/timetables/${timetableId}`, data);
      return unwrapData(response.data);
    },
    onSuccess: (_, { timetableId }) => {
      queryClient.invalidateQueries({ queryKey: ['timetable', timetableId] });
    },
  });
};

// ============================================================================
// WORKFLOWS
// ============================================================================

export const useWorkflows = (type?: string) => {
  return useQuery({
    queryKey: ['workflows', type],
    queryFn: async () => {
      const userId = getCurrentUserId();
      if (!userId) return [];

      const { data } = await apiClient.get(`/notifications/user/${userId}`, {
        params: { take: 50 },
      });

      const notifications = unwrapData<any[]>(data) || [];
      return type
        ? notifications.filter(
            (notification: any) =>
              String(notification.type || '').toUpperCase() ===
              type.toUpperCase(),
          )
        : notifications;
    },
  });
};

export const usePendingApprovals = (role?: string) => {
  return useQuery({
    queryKey: ['pending-approvals', role],
    queryFn: async () => {
      const workflows = await (async () => {
        const userId = getCurrentUserId();
        if (!userId) return [];

        const { data } = await apiClient.get(`/notifications/user/${userId}`, {
          params: { take: 25 },
        });

        return unwrapData<any[]>(data) || [];
      })();

      return workflows
        .filter((item: any) => !item.isRead)
        .map((item: any) => ({
          id: item.id,
          type: item.type || 'NOTIFICATION',
          createdAt: item.createdAt,
          role,
        }));
    },
  });
};

export const useApproveWorkflow = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ workflowId, ...approvalData }: any) => {
      const { data } = await apiClient.put(
        `/notifications/${workflowId}/mark-read`,
        approvalData,
      );
      return unwrapData(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workflows'] });
      queryClient.invalidateQueries({ queryKey: ['pending-approvals'] });
    },
  });
};

export const useRejectWorkflow = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ workflowId, ...rejectionData }: any) => {
      const { data } = await apiClient.delete(`/notifications/${workflowId}`, {
        data: rejectionData,
      });
      return unwrapData(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workflows'] });
      queryClient.invalidateQueries({ queryKey: ['pending-approvals'] });
    },
  });
};

// ============================================================================
// NOTIFICATIONS
// ============================================================================

export const useNotifications = () => {
  return useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const userId = getCurrentUserId();
      if (!userId) return [];

      const { data } = await apiClient.get(`/notifications/user/${userId}`);
      return unwrapData<any[]>(data) || [];
    },
    staleTime: 1000 * 30, // 30 sec - notifications update via WebSocket
  });
};

export const useMarkNotificationAsRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (notificationId: string) => {
      const { data } = await apiClient.put(
        `/notifications/${notificationId}/mark-read`,
      );
      return unwrapData(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
};
