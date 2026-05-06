import { AttendanceStatus } from '@prisma/client';
export declare class CreateAttendanceSessionDto {
    sectionId?: string;
    subjectId?: string;
    sessionDate: string;
    sessionType: string;
    totalStudents: number;
}
export declare class MarkAttendanceDto {
    studentId: string;
    status: AttendanceStatus;
    remark?: string;
}
export declare class MarkBulkAttendanceDto {
    records: MarkAttendanceDto[];
}
export declare class GetAttendanceReportDto {
    studentId?: string;
    fromDate?: string;
    toDate?: string;
}
export declare class AttendanceResponseDto {
    id: string;
    sessionId: string;
    studentId: string;
    status: AttendanceStatus;
    remark?: string;
    recordedAt: Date;
}
export declare class CreateAttendancePolicyDto {
    name: string;
    minPercentage: number;
    lateThresholdMinutes: number;
    gracePerMonth: number;
}
export declare class CreateAttendanceCorrectionRequestDto {
    attendanceRecordId: string;
    studentId: string;
    requestedStatus: AttendanceStatus;
    reason: string;
}
export declare class ReviewAttendanceCorrectionRequestDto {
    status: 'APPROVED' | 'REJECTED';
    reviewRemark?: string;
}
