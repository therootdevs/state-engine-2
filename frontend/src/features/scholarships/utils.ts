'use client';

import { ScholarshipApplication } from './types';

export function formatDate(value?: string | null) {
  if (!value) return '-';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value));
}

export function formatCurrency(value?: number | null) {
  if (value === null || value === undefined) return '-';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
}

export function getStudentName(application: ScholarshipApplication) {
  const user = application.student?.user;
  return `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'Student';
}

export function getOcrVerificationLabel(application: ScholarshipApplication) {
  const student = application.student;
  if (!student) return 'Not available';

  const checks = [
    student.hasAadhaarCard,
    student.hasCasteCertificate,
    student.hasDomicileCertificate,
    student.hasIncomeCertificate,
  ];
  const verified = checks.filter(Boolean).length;

  if (verified === checks.length) return 'All key documents verified';
  if (verified > 0)
    return `${verified} of ${checks.length} key documents verified`;
  return 'No key documents verified';
}
