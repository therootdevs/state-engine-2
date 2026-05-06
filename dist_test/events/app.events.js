"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AlertTriggeredEvent = exports.MetricsUpdatedEvent = exports.NotificationEvent = exports.WorkflowCompletedEvent = exports.WorkflowAwaitingApprovalEvent = exports.WorkflowStateChangedEvent = exports.TimetableUpdatedEvent = exports.TimetableCreatedEvent = exports.ExamCompletedEvent = exports.ExamResultRecordedEvent = exports.ExamScheduledEvent = exports.FeePaymentApprovedEvent = exports.BalanceUpdatedEvent = exports.FeeDemandCreatedEvent = exports.PaymentReceivedEvent = exports.AttendanceReportReadyEvent = exports.AttendanceSessionChangedEvent = exports.AttendanceRecordedEvent = exports.StudentBatchProcessedEvent = exports.StudentUpdatedEvent = exports.StudentEnrolledEvent = void 0;
class StudentEnrolledEvent {
    constructor(studentId, sectionId, enrollmentId, enrollmentData, timestamp = new Date(), updatedBy) {
        this.studentId = studentId;
        this.sectionId = sectionId;
        this.enrollmentId = enrollmentId;
        this.enrollmentData = enrollmentData;
        this.timestamp = timestamp;
        this.updatedBy = updatedBy;
    }
}
exports.StudentEnrolledEvent = StudentEnrolledEvent;
class StudentUpdatedEvent {
    constructor(studentId, changes, updatedAt = new Date(), updatedBy) {
        this.studentId = studentId;
        this.changes = changes;
        this.updatedAt = updatedAt;
        this.updatedBy = updatedBy;
    }
}
exports.StudentUpdatedEvent = StudentUpdatedEvent;
class StudentBatchProcessedEvent {
    constructor(count, operation, status, timestamp = new Date(), errors) {
        this.count = count;
        this.operation = operation;
        this.status = status;
        this.timestamp = timestamp;
        this.errors = errors;
    }
}
exports.StudentBatchProcessedEvent = StudentBatchProcessedEvent;
class AttendanceRecordedEvent {
    constructor(sessionId, studentId, status, sectionId, recordedBy, timestamp = new Date()) {
        this.sessionId = sessionId;
        this.studentId = studentId;
        this.status = status;
        this.sectionId = sectionId;
        this.recordedBy = recordedBy;
        this.timestamp = timestamp;
    }
}
exports.AttendanceRecordedEvent = AttendanceRecordedEvent;
class AttendanceSessionChangedEvent {
    constructor(sessionId, status, sectionId, timestamp = new Date()) {
        this.sessionId = sessionId;
        this.status = status;
        this.sectionId = sectionId;
        this.timestamp = timestamp;
    }
}
exports.AttendanceSessionChangedEvent = AttendanceSessionChangedEvent;
class AttendanceReportReadyEvent {
    constructor(reportId, sectionId, url, scheduledFor) {
        this.reportId = reportId;
        this.sectionId = sectionId;
        this.url = url;
        this.scheduledFor = scheduledFor;
    }
}
exports.AttendanceReportReadyEvent = AttendanceReportReadyEvent;
class PaymentReceivedEvent {
    constructor(paymentId, studentId, amount, balanceAfter, paymentMethod, timestamp = new Date()) {
        this.paymentId = paymentId;
        this.studentId = studentId;
        this.amount = amount;
        this.balanceAfter = balanceAfter;
        this.paymentMethod = paymentMethod;
        this.timestamp = timestamp;
    }
}
exports.PaymentReceivedEvent = PaymentReceivedEvent;
class FeeDemandCreatedEvent {
    constructor(demandId, studentId, amount, dueDate, monthYear, status) {
        this.demandId = demandId;
        this.studentId = studentId;
        this.amount = amount;
        this.dueDate = dueDate;
        this.monthYear = monthYear;
        this.status = status;
    }
}
exports.FeeDemandCreatedEvent = FeeDemandCreatedEvent;
class BalanceUpdatedEvent {
    constructor(studentId, oldBalance, newBalance, reason, timestamp = new Date()) {
        this.studentId = studentId;
        this.oldBalance = oldBalance;
        this.newBalance = newBalance;
        this.reason = reason;
        this.timestamp = timestamp;
    }
}
exports.BalanceUpdatedEvent = BalanceUpdatedEvent;
class FeePaymentApprovedEvent {
    constructor(paymentId, studentId, approvedBy, approvedAt = new Date()) {
        this.paymentId = paymentId;
        this.studentId = studentId;
        this.approvedBy = approvedBy;
        this.approvedAt = approvedAt;
    }
}
exports.FeePaymentApprovedEvent = FeePaymentApprovedEvent;
class ExamScheduledEvent {
    constructor(examId, sectionId, subject, scheduledDate, createdBy) {
        this.examId = examId;
        this.sectionId = sectionId;
        this.subject = subject;
        this.scheduledDate = scheduledDate;
        this.createdBy = createdBy;
    }
}
exports.ExamScheduledEvent = ExamScheduledEvent;
class ExamResultRecordedEvent {
    constructor(resultId, examId, studentId, marks, totalMarks, recordedBy, timestamp = new Date()) {
        this.resultId = resultId;
        this.examId = examId;
        this.studentId = studentId;
        this.marks = marks;
        this.totalMarks = totalMarks;
        this.recordedBy = recordedBy;
        this.timestamp = timestamp;
    }
}
exports.ExamResultRecordedEvent = ExamResultRecordedEvent;
class ExamCompletedEvent {
    constructor(examId, sectionId, completedAt = new Date()) {
        this.examId = examId;
        this.sectionId = sectionId;
        this.completedAt = completedAt;
    }
}
exports.ExamCompletedEvent = ExamCompletedEvent;
class TimetableCreatedEvent {
    constructor(timetableId, sectionId, validFrom, validTo, createdBy) {
        this.timetableId = timetableId;
        this.sectionId = sectionId;
        this.validFrom = validFrom;
        this.validTo = validTo;
        this.createdBy = createdBy;
    }
}
exports.TimetableCreatedEvent = TimetableCreatedEvent;
class TimetableUpdatedEvent {
    constructor(timetableId, sectionId, changes, updatedBy, timestamp = new Date()) {
        this.timetableId = timetableId;
        this.sectionId = sectionId;
        this.changes = changes;
        this.updatedBy = updatedBy;
        this.timestamp = timestamp;
    }
}
exports.TimetableUpdatedEvent = TimetableUpdatedEvent;
class WorkflowStateChangedEvent {
    constructor(workflowId, workflowType, previousState, newState, entityId, changedBy, timestamp = new Date()) {
        this.workflowId = workflowId;
        this.workflowType = workflowType;
        this.previousState = previousState;
        this.newState = newState;
        this.entityId = entityId;
        this.changedBy = changedBy;
        this.timestamp = timestamp;
    }
}
exports.WorkflowStateChangedEvent = WorkflowStateChangedEvent;
class WorkflowAwaitingApprovalEvent {
    constructor(workflowId, workflowType, approvers, deadline) {
        this.workflowId = workflowId;
        this.workflowType = workflowType;
        this.approvers = approvers;
        this.deadline = deadline;
    }
}
exports.WorkflowAwaitingApprovalEvent = WorkflowAwaitingApprovalEvent;
class WorkflowCompletedEvent {
    constructor(workflowId, workflowType, result, entityId, completedBy, completedAt = new Date()) {
        this.workflowId = workflowId;
        this.workflowType = workflowType;
        this.result = result;
        this.entityId = entityId;
        this.completedBy = completedBy;
        this.completedAt = completedAt;
    }
}
exports.WorkflowCompletedEvent = WorkflowCompletedEvent;
class NotificationEvent {
    constructor(userId, type, title, message, data, priority) {
        this.userId = userId;
        this.type = type;
        this.title = title;
        this.message = message;
        this.data = data;
        this.priority = priority;
    }
}
exports.NotificationEvent = NotificationEvent;
class MetricsUpdatedEvent {
    constructor(metricType, metrics, timestamp = new Date()) {
        this.metricType = metricType;
        this.metrics = metrics;
        this.timestamp = timestamp;
    }
}
exports.MetricsUpdatedEvent = MetricsUpdatedEvent;
class AlertTriggeredEvent {
    constructor(alertType, severity, message, affectedEntities, timestamp = new Date()) {
        this.alertType = alertType;
        this.severity = severity;
        this.message = message;
        this.affectedEntities = affectedEntities;
        this.timestamp = timestamp;
    }
}
exports.AlertTriggeredEvent = AlertTriggeredEvent;
//# sourceMappingURL=app.events.js.map