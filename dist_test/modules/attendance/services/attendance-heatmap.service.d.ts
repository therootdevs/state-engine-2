import { PrismaService } from '@/common/database/prisma.service';
export interface HeatmapDay {
    date: string;
    presentCount: number;
    absentCount: number;
    lateCount: number;
    leaveCount: number;
    totalStudents: number;
    attendancePercentage: number;
}
export interface StudentAttendanceRow {
    studentId: string;
    name: string;
    rollNumber: number;
    registrationNo: string;
    attendancePercentage: number;
    presentCount: number;
    absentCount: number;
    lateCount: number;
    leaveCount: number;
    status: 'good' | 'warning' | 'critical';
    attendance: Array<'P' | 'A' | 'L' | 'E' | '-'>;
}
export declare class AttendanceHeatmapService {
    private prisma;
    constructor(prisma: PrismaService);
    getHeatmapData(sectionId: string, month: string, companyId: string): Promise<{
        heatmapDays: HeatmapDay[];
        studentAttendance: StudentAttendanceRow[];
        stats: {
            totalStudents: number;
            averageAttendance: number;
            criticalCount: number;
            warningCount: number;
        };
    }>;
    getMonthlyAttendanceSummary(month: string, companyId: string): Promise<{
        sectionId: string;
        sectionName: string;
        totalSessions: number;
        totalStudents: number;
        averageAttendance: number;
    }[]>;
}
