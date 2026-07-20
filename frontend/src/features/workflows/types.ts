'use client';

export type WorkflowType =
  | 'ENROLLMENT'
  | 'PAYMENT'
  | 'EXAM'
  | 'ATTENDANCE'
  | 'ADMISSION'
  | 'LEAVE_REQUEST'
  | 'CERTIFICATE_REQUEST'
  | 'FEE_WAIVER'
  | 'ATTENDANCE_CORRECTION'
  | 'DOCUMENT_VERIFICATION'
  | 'GRADE_CORRECTION'
  | 'TIMETABLE_CHANGE';

export type WorkflowState =
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'PROCESSING'
  | 'COMPLETED'
  | 'CANCELLED';

export interface WorkflowTransition {
  id: string;
  fromState?: WorkflowState | null;
  toState: WorkflowState;
  reason?: string | null;
  performedBy: string;
  timestamp: string;
}

export interface WorkflowInstance {
  id: string;
  type: WorkflowType;
  state: WorkflowState;
  entityType: string;
  entityId: string;
  data?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
  initiatedBy?: string;
  approvedBy?: string;
  createdAt: string;
  completedAt?: string | null;
  transitions?: WorkflowTransition[];
}

export interface WorkflowDefinition {
  id: string;
  type: WorkflowType;
  slaMinutes?: number | null;
  isActive: boolean;
  steps?: {
    approverRoles?: string[];
    requiredApprovals?: number;
    parallelApproval?: boolean;
    requiresApproval?: boolean;
  };
  createdAt: string;
}

export interface WorkflowApprovalTask {
  id: string;
  roleName: string;
  status: string;
  dueAt?: string | null;
  workflowInstanceId: string;
  workflowInstance?: WorkflowInstance;
}

export interface WorkflowDeadLetter {
  id: string;
  workflowInstanceId: string;
  reason: string;
  createdAt: string;
}

export interface WorkflowStats {
  totalWorkflows: number;
  pending: number;
  active: number;
  byType?: Record<string, number>;
  byState?: Record<string, number>;
}

export interface CreateWorkflowPayload {
  type: WorkflowType;
  entityType: string;
  entityId: string;
  data: Record<string, unknown>;
}

export interface UpsertWorkflowDefinitionPayload {
  type: WorkflowType;
  slaMinutes: number;
  steps: {
    approverRoles: string[];
    requiredApprovals: number;
    parallelApproval: boolean;
    requiresApproval: boolean;
  };
}

export const WORKFLOW_TYPES: WorkflowType[] = [
  'ENROLLMENT',
  'PAYMENT',
  'EXAM',
  'ATTENDANCE',
  'ADMISSION',
  'LEAVE_REQUEST',
  'CERTIFICATE_REQUEST',
  'FEE_WAIVER',
  'ATTENDANCE_CORRECTION',
  'DOCUMENT_VERIFICATION',
  'GRADE_CORRECTION',
  'TIMETABLE_CHANGE',
];

