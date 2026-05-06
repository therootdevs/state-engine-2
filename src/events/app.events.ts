/**
 * Global Event Definitions for Real-time ERP System
 * Events are emitted across modules and broadcast via WebSockets
 */

// ============================================================================
// STUDENT EVENTS
// ============================================================================

export class StudentEnrolledEvent {
  constructor(
    public readonly studentId: string,
    public readonly sectionId: string,
    public readonly enrollmentId: string,
    public readonly enrollmentData: any,
    public readonly timestamp: Date = new Date(),
    public readonly updatedBy: string,
  ) {}
}

export class StudentUpdatedEvent {
  constructor(
    public readonly studentId: string,
    public readonly changes: Record<string, any>,
    public readonly updatedAt: Date = new Date(),
    public readonly updatedBy: string,
  ) {}
}

export class StudentBatchProcessedEvent {
  constructor(
    public readonly count: number,
    public readonly operation: string, // 'ENROLL', 'UPDATE', 'DELETE'
    public readonly status: 'SUCCESS' | 'PARTIAL' | 'FAILED',
    public readonly timestamp: Date = new Date(),
    public readonly errors?: any[],
  ) {}
}

// ============================================================================
// ATTENDANCE EVENTS
// ============================================================================

export class AttendanceRecordedEvent {
  constructor(
    public readonly sessionId: string,
    public readonly studentId: string,
    public readonly status: 'PRESENT' | 'ABSENT' | 'LATE' | 'LEAVE',
    public readonly sectionId: string,
    public readonly recordedBy: string,
    public readonly timestamp: Date = new Date(),
  ) {}
}

export class AttendanceSessionChangedEvent {
  constructor(
    public readonly sessionId: string,
    public readonly status: 'PENDING' | 'ACTIVE' | 'LOCKED' | 'COMPLETED',
    public readonly sectionId: string,
    public readonly timestamp: Date = new Date(),
  ) {}
}

export class AttendanceReportReadyEvent {
  constructor(
    public readonly reportId: string,
    public readonly sectionId: string,
    public readonly url: string,
    public readonly scheduledFor?: Date,
  ) {}
}

// ============================================================================
// FINANCE EVENTS
// ============================================================================

export class PaymentReceivedEvent {
  constructor(
    public readonly paymentId: string,
    public readonly studentId: string,
    public readonly amount: number,
    public readonly balanceAfter: number,
    public readonly paymentMethod: string,
    public readonly timestamp: Date = new Date(),
  ) {}
}

export class FeeDemandCreatedEvent {
  constructor(
    public readonly demandId: string,
    public readonly studentId: string,
    public readonly amount: number,
    public readonly dueDate: Date,
    public readonly monthYear: string,
    public readonly status: 'PENDING' | 'PARTIALLY_PAID' | 'PAID',
  ) {}
}

export class BalanceUpdatedEvent {
  constructor(
    public readonly studentId: string,
    public readonly oldBalance: number,
    public readonly newBalance: number,
    public readonly reason: string, // 'PAYMENT', 'FEE_DEMAND', 'REFUND', 'ADJUSTMENT'
    public readonly timestamp: Date = new Date(),
  ) {}
}

export class FeePaymentApprovedEvent {
  constructor(
    public readonly paymentId: string,
    public readonly studentId: string,
    public readonly approvedBy: string,
    public readonly approvedAt: Date = new Date(),
  ) {}
}

// ============================================================================
// EXAM EVENTS
// ============================================================================

export class ExamScheduledEvent {
  constructor(
    public readonly examId: string,
    public readonly sectionId: string,
    public readonly subject: string,
    public readonly scheduledDate: Date,
    public readonly createdBy: string,
  ) {}
}

export class ExamResultRecordedEvent {
  constructor(
    public readonly resultId: string,
    public readonly examId: string,
    public readonly studentId: string,
    public readonly marks: number,
    public readonly totalMarks: number,
    public readonly recordedBy: string,
    public readonly timestamp: Date = new Date(),
  ) {}
}

export class ExamCompletedEvent {
  constructor(
    public readonly examId: string,
    public readonly sectionId: string,
    public readonly completedAt: Date = new Date(),
  ) {}
}

// ============================================================================
// TIMETABLE EVENTS
// ============================================================================

export class TimetableCreatedEvent {
  constructor(
    public readonly timetableId: string,
    public readonly sectionId: string,
    public readonly validFrom: Date,
    public readonly validTo: Date,
    public readonly createdBy: string,
  ) {}
}

export class TimetableUpdatedEvent {
  constructor(
    public readonly timetableId: string,
    public readonly sectionId: string,
    public readonly changes: Record<string, any>,
    public readonly updatedBy: string,
    public readonly timestamp: Date = new Date(),
  ) {}
}

// ============================================================================
// WORKFLOW EVENTS
// ============================================================================

export class WorkflowStateChangedEvent {
  constructor(
    public readonly workflowId: string,
    public readonly workflowType:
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
      | 'TIMETABLE_CHANGE',
    public readonly previousState: string,
    public readonly newState: string,
    public readonly entityId: string,
    public readonly changedBy: string,
    public readonly timestamp: Date = new Date(),
  ) {}
}

export class WorkflowAwaitingApprovalEvent {
  constructor(
    public readonly workflowId: string,
    public readonly workflowType: string,
    public readonly approvers: string[], // User IDs
    public readonly deadline?: Date,
  ) {}
}

export class WorkflowCompletedEvent {
  constructor(
    public readonly workflowId: string,
    public readonly workflowType: string,
    public readonly result: 'APPROVED' | 'REJECTED' | 'COMPLETED',
    public readonly entityId: string,
    public readonly completedBy: string,
    public readonly completedAt: Date = new Date(),
  ) {}
}

// ============================================================================
// NOTIFICATION EVENTS
// ============================================================================

export class NotificationEvent {
  constructor(
    public readonly userId: string,
    public readonly type:
      | 'ENROLLMENT'
      | 'PAYMENT'
      | 'ATTENDANCE'
      | 'EXAM'
      | 'WORKFLOW'
      | 'SYSTEM',
    public readonly title: string,
    public readonly message: string,
    public readonly data?: any,
    public readonly priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL',
  ) {}
}

// ============================================================================
// DASHBOARD METRIC EVENTS
// ============================================================================

export class MetricsUpdatedEvent {
  constructor(
    public readonly metricType: 'STUDENTS' | 'REVENUE' | 'ATTENDANCE' | 'EXAMS',
    public readonly metrics: Record<string, any>,
    public readonly timestamp: Date = new Date(),
  ) {}
}

export class AlertTriggeredEvent {
  constructor(
    public readonly alertType:
      | 'LOW_ATTENDANCE'
      | 'PENDING_FEES'
      | 'EXAM_SCHEDULE'
      | 'SYSTEM_ERROR'
      | 'WORKFLOW_PENDING',
    public readonly severity: 'INFO' | 'WARNING' | 'ERROR' | 'CRITICAL',
    public readonly message: string,
    public readonly affectedEntities?: string[],
    public readonly timestamp: Date = new Date(),
  ) {}
}
