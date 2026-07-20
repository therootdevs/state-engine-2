export declare class StudentEnrolledEvent {
  readonly studentId: string;
  readonly sectionId: string;
  readonly enrollmentId: string;
  readonly enrollmentData: any;
  readonly timestamp: Date;
  readonly updatedBy: string;
  constructor(
    studentId: string,
    sectionId: string,
    enrollmentId: string,
    enrollmentData: any,
    timestamp: Date | undefined,
    updatedBy: string,
  );
}
export declare class StudentUpdatedEvent {
  readonly studentId: string;
  readonly changes: Record<string, any>;
  readonly updatedAt: Date;
  readonly updatedBy: string;
  constructor(
    studentId: string,
    changes: Record<string, any>,
    updatedAt: Date | undefined,
    updatedBy: string,
  );
}
export declare class StudentBatchProcessedEvent {
  readonly count: number;
  readonly operation: string;
  readonly status: 'SUCCESS' | 'PARTIAL' | 'FAILED';
  readonly timestamp: Date;
  readonly errors?: any[] | undefined;
  constructor(
    count: number,
    operation: string,
    status: 'SUCCESS' | 'PARTIAL' | 'FAILED',
    timestamp?: Date,
    errors?: any[] | undefined,
  );
}
export declare class AttendanceRecordedEvent {
  readonly sessionId: string;
  readonly studentId: string;
  readonly status: 'PRESENT' | 'ABSENT' | 'LATE' | 'LEAVE';
  readonly sectionId: string;
  readonly recordedBy: string;
  readonly timestamp: Date;
  constructor(
    sessionId: string,
    studentId: string,
    status: 'PRESENT' | 'ABSENT' | 'LATE' | 'LEAVE',
    sectionId: string,
    recordedBy: string,
    timestamp?: Date,
  );
}
export declare class AttendanceSessionChangedEvent {
  readonly sessionId: string;
  readonly status: 'PENDING' | 'ACTIVE' | 'LOCKED' | 'COMPLETED';
  readonly sectionId: string;
  readonly timestamp: Date;
  constructor(
    sessionId: string,
    status: 'PENDING' | 'ACTIVE' | 'LOCKED' | 'COMPLETED',
    sectionId: string,
    timestamp?: Date,
  );
}
export declare class AttendanceReportReadyEvent {
  readonly reportId: string;
  readonly sectionId: string;
  readonly url: string;
  readonly scheduledFor?: Date | undefined;
  constructor(
    reportId: string,
    sectionId: string,
    url: string,
    scheduledFor?: Date | undefined,
  );
}
export declare class PaymentReceivedEvent {
  readonly paymentId: string;
  readonly studentId: string;
  readonly amount: number;
  readonly balanceAfter: number;
  readonly paymentMethod: string;
  readonly timestamp: Date;
  constructor(
    paymentId: string,
    studentId: string,
    amount: number,
    balanceAfter: number,
    paymentMethod: string,
    timestamp?: Date,
  );
}
export declare class FeeDemandCreatedEvent {
  readonly demandId: string;
  readonly studentId: string;
  readonly amount: number;
  readonly dueDate: Date;
  readonly monthYear: string;
  readonly status: 'PENDING' | 'PARTIALLY_PAID' | 'PAID';
  constructor(
    demandId: string,
    studentId: string,
    amount: number,
    dueDate: Date,
    monthYear: string,
    status: 'PENDING' | 'PARTIALLY_PAID' | 'PAID',
  );
}
export declare class BalanceUpdatedEvent {
  readonly studentId: string;
  readonly oldBalance: number;
  readonly newBalance: number;
  readonly reason: string;
  readonly timestamp: Date;
  constructor(
    studentId: string,
    oldBalance: number,
    newBalance: number,
    reason: string,
    timestamp?: Date,
  );
}
export declare class FeePaymentApprovedEvent {
  readonly paymentId: string;
  readonly studentId: string;
  readonly approvedBy: string;
  readonly approvedAt: Date;
  constructor(
    paymentId: string,
    studentId: string,
    approvedBy: string,
    approvedAt?: Date,
  );
}
export declare class ExamScheduledEvent {
  readonly examId: string;
  readonly sectionId: string;
  readonly subject: string;
  readonly scheduledDate: Date;
  readonly createdBy: string;
  constructor(
    examId: string,
    sectionId: string,
    subject: string,
    scheduledDate: Date,
    createdBy: string,
  );
}
export declare class ExamResultRecordedEvent {
  readonly resultId: string;
  readonly examId: string;
  readonly studentId: string;
  readonly marks: number;
  readonly totalMarks: number;
  readonly recordedBy: string;
  readonly timestamp: Date;
  constructor(
    resultId: string,
    examId: string,
    studentId: string,
    marks: number,
    totalMarks: number,
    recordedBy: string,
    timestamp?: Date,
  );
}
export declare class ExamCompletedEvent {
  readonly examId: string;
  readonly sectionId: string;
  readonly completedAt: Date;
  constructor(examId: string, sectionId: string, completedAt?: Date);
}
export declare class TimetableCreatedEvent {
  readonly timetableId: string;
  readonly sectionId: string;
  readonly validFrom: Date;
  readonly validTo: Date;
  readonly createdBy: string;
  constructor(
    timetableId: string,
    sectionId: string,
    validFrom: Date,
    validTo: Date,
    createdBy: string,
  );
}
export declare class TimetableUpdatedEvent {
  readonly timetableId: string;
  readonly sectionId: string;
  readonly changes: Record<string, any>;
  readonly updatedBy: string;
  readonly timestamp: Date;
  constructor(
    timetableId: string,
    sectionId: string,
    changes: Record<string, any>,
    updatedBy: string,
    timestamp?: Date,
  );
}
export declare class WorkflowStateChangedEvent {
  readonly workflowId: string;
  readonly workflowType: 'ENROLLMENT' | 'PAYMENT' | 'EXAM' | 'ATTENDANCE';
  readonly previousState: string;
  readonly newState: string;
  readonly entityId: string;
  readonly changedBy: string;
  readonly timestamp: Date;
  constructor(
    workflowId: string,
    workflowType: 'ENROLLMENT' | 'PAYMENT' | 'EXAM' | 'ATTENDANCE',
    previousState: string,
    newState: string,
    entityId: string,
    changedBy: string,
    timestamp?: Date,
  );
}
export declare class WorkflowAwaitingApprovalEvent {
  readonly workflowId: string;
  readonly workflowType: string;
  readonly approvers: string[];
  readonly deadline?: Date | undefined;
  constructor(
    workflowId: string,
    workflowType: string,
    approvers: string[],
    deadline?: Date | undefined,
  );
}
export declare class WorkflowCompletedEvent {
  readonly workflowId: string;
  readonly workflowType: string;
  readonly result: 'APPROVED' | 'REJECTED' | 'COMPLETED';
  readonly entityId: string;
  readonly completedBy: string;
  readonly completedAt: Date;
  constructor(
    workflowId: string,
    workflowType: string,
    result: 'APPROVED' | 'REJECTED' | 'COMPLETED',
    entityId: string,
    completedBy: string,
    completedAt?: Date,
  );
}
export declare class NotificationEvent {
  readonly userId: string;
  readonly type:
    | 'ENROLLMENT'
    | 'PAYMENT'
    | 'ATTENDANCE'
    | 'EXAM'
    | 'WORKFLOW'
    | 'SYSTEM';
  readonly title: string;
  readonly message: string;
  readonly data?: any | undefined;
  readonly priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' | undefined;
  constructor(
    userId: string,
    type:
      | 'ENROLLMENT'
      | 'PAYMENT'
      | 'ATTENDANCE'
      | 'EXAM'
      | 'WORKFLOW'
      | 'SYSTEM',
    title: string,
    message: string,
    data?: any | undefined,
    priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' | undefined,
  );
}
export declare class MetricsUpdatedEvent {
  readonly metricType: 'STUDENTS' | 'REVENUE' | 'ATTENDANCE' | 'EXAMS';
  readonly metrics: Record<string, any>;
  readonly timestamp: Date;
  constructor(
    metricType: 'STUDENTS' | 'REVENUE' | 'ATTENDANCE' | 'EXAMS',
    metrics: Record<string, any>,
    timestamp?: Date,
  );
}
export declare class AlertTriggeredEvent {
  readonly alertType:
    | 'LOW_ATTENDANCE'
    | 'PENDING_FEES'
    | 'EXAM_SCHEDULE'
    | 'SYSTEM_ERROR'
    | 'WORKFLOW_PENDING';
  readonly severity: 'INFO' | 'WARNING' | 'ERROR' | 'CRITICAL';
  readonly message: string;
  readonly affectedEntities?: string[] | undefined;
  readonly timestamp: Date;
  constructor(
    alertType:
      | 'LOW_ATTENDANCE'
      | 'PENDING_FEES'
      | 'EXAM_SCHEDULE'
      | 'SYSTEM_ERROR'
      | 'WORKFLOW_PENDING',
    severity: 'INFO' | 'WARNING' | 'ERROR' | 'CRITICAL',
    message: string,
    affectedEntities?: string[] | undefined,
    timestamp?: Date,
  );
}
