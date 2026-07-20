'use client';

import apiClient from '@/lib/api';
import {
  EligibleScholarshipResult,
  ScholarshipApplication,
  ScholarshipApplicationStatus,
  StudentProfileSummary,
} from './types';

function unwrapData<T>(payload: unknown): T {
  if (payload && typeof payload === 'object' && 'data' in payload) {
    return (payload as { data: T }).data;
  }

  return payload as T;
}

export async function getStudentProfile() {
  const response = await apiClient.get('/students/me');
  return unwrapData<StudentProfileSummary>(response.data);
}

export async function getEligibleScholarships(studentId: string) {
  const response = await apiClient.get(`/scholarships/eligible/${studentId}`);
  return unwrapData<EligibleScholarshipResult[]>(response.data) || [];
}

export async function getStudentScholarshipApplications(studentId: string) {
  const response = await apiClient.get(
    `/scholarship-applications/student/${studentId}`,
  );
  return unwrapData<ScholarshipApplication[]>(response.data) || [];
}

export async function applyForScholarship(payload: {
  studentId: string;
  scholarshipId: string;
}) {
  const response = await apiClient.post(
    '/scholarship-applications/apply',
    payload,
  );
  return unwrapData<ScholarshipApplication>(response.data);
}

export async function getScholarshipApplications() {
  const response = await apiClient.get('/scholarship-applications');
  return unwrapData<ScholarshipApplication[]>(response.data) || [];
}

export async function reviewScholarshipApplication(payload: {
  applicationId: string;
  status: Exclude<ScholarshipApplicationStatus, 'PENDING'>;
  remarks?: string;
}) {
  const response = await apiClient.patch(
    `/scholarship-applications/${payload.applicationId}/review`,
    {
      status: payload.status,
      remarks: payload.remarks,
    },
  );
  return unwrapData<ScholarshipApplication>(response.data);
}
