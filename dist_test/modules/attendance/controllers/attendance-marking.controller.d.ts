import { AttendanceMarkingService } from '@/modules/attendance/services/attendance-marking.service';
export declare class AttendanceMarkingController {
    private attendanceMarkingService;
    constructor(attendanceMarkingService: AttendanceMarkingService);
    getStudentsForMarking(sectionId: string, date: string, companyId: string): Promise<{
        data: import("@/modules/attendance/services/attendance-marking.service").AttendanceRecordDto[];
        meta: {
            sectionId: string;
            date: string;
            totalStudents: number;
            markedCount: number;
        };
    }>;
    markAttendance(body: {
        sectionId: string;
        date: string;
        records: Array<{
            studentId: string;
            status: 'PRESENT' | 'ABSENT' | 'LATE' | 'LEAVE';
            remarks?: string;
        }>;
    }, companyId: string, userId: string): Promise<{
        sessionId: string;
        totalRecords: number;
        markedAt: Date;
        recordedBy: string;
    }>;
    getAttendanceHistory(sectionId: string, startDate?: string, endDate?: string, companyId?: string): Promise<{
        data: {
            sessionId: string;
            date: Date;
            totalStudents: number;
            presentCount: number;
            absentCount: number;
            lateCount: number;
            leaveCount: number;
        }[];
        meta: {
            sectionId: string;
            startDate: string | undefined;
            endDate: string | undefined;
            totalSessions: number;
        };
    }>;
}
