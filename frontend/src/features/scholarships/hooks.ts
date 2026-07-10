'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  applyForScholarship,
  getEligibleScholarships,
  getScholarshipApplications,
  getStudentProfile,
  getStudentScholarshipApplications,
  reviewScholarshipApplication,
} from './api';

export const scholarshipKeys = {
  student: ['scholarships', 'student-profile'] as const,
  eligible: (studentId: string) =>
    ['scholarships', 'eligible', studentId] as const,
  studentApplications: (studentId: string) =>
    ['scholarships', 'student-applications', studentId] as const,
  allApplications: ['scholarships', 'applications'] as const,
};

export function useStudentScholarships() {
  const profileQuery = useQuery({
    queryKey: scholarshipKeys.student,
    queryFn: getStudentProfile,
    staleTime: 1000 * 60 * 5,
  });

  const studentId = profileQuery.data?.id || '';

  const eligibleQuery = useQuery({
    queryKey: scholarshipKeys.eligible(studentId),
    queryFn: () => getEligibleScholarships(studentId),
    enabled: !!studentId,
    staleTime: 1000 * 30,
  });

  const applicationsQuery = useQuery({
    queryKey: scholarshipKeys.studentApplications(studentId),
    queryFn: () => getStudentScholarshipApplications(studentId),
    enabled: !!studentId,
    staleTime: 1000 * 30,
  });

  return {
    profileQuery,
    eligibleQuery,
    applicationsQuery,
    studentId,
  };
}

export function useApplyForScholarship(studentId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (scholarshipId: string) =>
      applyForScholarship({ studentId, scholarshipId }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: scholarshipKeys.eligible(studentId),
      });
      queryClient.invalidateQueries({
        queryKey: scholarshipKeys.studentApplications(studentId),
      });
      queryClient.invalidateQueries({
        queryKey: scholarshipKeys.allApplications,
      });
    },
  });
}

export function useScholarshipApplications() {
  return useQuery({
    queryKey: scholarshipKeys.allApplications,
    queryFn: getScholarshipApplications,
    staleTime: 1000 * 30,
  });
}

export function useReviewScholarshipApplication() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: reviewScholarshipApplication,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: scholarshipKeys.allApplications,
      });
      queryClient.invalidateQueries({
        queryKey: ['scholarships'],
      });
    },
  });
}

