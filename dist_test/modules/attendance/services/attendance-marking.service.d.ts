import { PrismaService } from '@/common/database/prisma.service';
export interface MarkAttendanceDto {
    sectionId: string;
    date: string;
    records: Array<{
        studentId: string;
        status: 'PRESENT' | 'ABSENT' | 'LATE' | 'LEAVE';
        remarks?: string;
    }>;
}
export interface AttendanceRecordDto {
    studentId: string;
    registrationNo: string;
    name: string;
    rollNumber: number;
    status: 'PRESENT' | 'ABSENT' | 'LATE' | 'LEAVE' | null;
    remarks?: string;
}
export declare class AttendanceMarkingService {
    private prisma;
    constructor(prisma: PrismaService);
    getStudentsForMarking(sectionId: string, date: string, companyId: string): Promise<AttendanceRecordDto[]>;
    markAttendance(dto: MarkAttendanceDto, companyId: string, recordedByUserId: string): Promise<{
        sessionId: string;
        totalRecords: number;
        markedAt: Date;
        recordedBy: string;
    }>;
    getAttendanceHistory(sectionId: string, startDate?: string, endDate?: string, companyId?: string): Promise<{
        sessionId: string;
        date: Date;
        totalStudents: number;
        presentCount: number;
        absentCount: number;
        lateCount: number;
        leaveCount: number;
    }[]>;
}
