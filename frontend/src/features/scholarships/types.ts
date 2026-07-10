'use client';

export type ScholarshipApplicationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type ScholarshipPriority = 'HIGH' | 'MEDIUM' | 'LOW' | 'NONE' | string;

export interface ScholarshipPortal {
  id: string;
  name: string;
  portalUrl?: string | null;
  portalType?: string | null;
  state?: string | null;
}

export interface Scholarship {
  id: string;
  name: string;
  description?: string | null;
  eligibleCategory?: string | null;
  maxFamilyIncome?: number | null;
  minimumPercentage?: number | null;
  eligibleGender?: string | null;
  eligibleState?: string | null;
  eligibleStudyYear?: string | null;
  requiresDomicile?: boolean;
  requiresCasteCertificate?: boolean;
  requiresIncomeCertificate?: boolean;
  requiresAadhaar?: boolean;
  priority?: number;
  portal?: ScholarshipPortal | null;
}

export interface EligibleScholarshipResult {
  scholarship: Scholarship;
  eligible: boolean;
  score: number;
  recommendation: string;
  priority: ScholarshipPriority;
  color?: string;
  message?: string;
  reasons: string[];
  missingRequirements: string[];
}

export interface ScholarshipApplication {
  id: string;
  studentId: string;
  scholarshipId: string;
  status: ScholarshipApplicationStatus;
  remarks?: string | null;
  appliedAt: string;
  reviewedAt?: string | null;
  scholarship?: Scholarship | null;
  student?: {
    id: string;
    registrationNo?: string | null;
    fatherName?: string | null;
    category?: string | null;
    annualFamilyIncome?: number | null;
    hasAadhaarCard?: boolean;
    hasCasteCertificate?: boolean;
    hasDomicileCertificate?: boolean;
    hasIncomeCertificate?: boolean;
    user?: {
      firstName?: string | null;
      lastName?: string | null;
      email?: string | null;
    } | null;
  } | null;
}

export interface StudentProfileSummary {
  id: string;
  registrationNo?: string | null;
  user?: {
    firstName?: string | null;
    lastName?: string | null;
    email?: string | null;
  } | null;
}

export interface ScholarshipSummary {
  eligible: number;
  applied: number;
  approved: number;
  rejected: number;
  pending: number;
  total: number;
}

