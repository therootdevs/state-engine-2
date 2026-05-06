import { AttendanceHeatmapService } from '@/modules/attendance/services/attendance-heatmap.service';
export declare class AttendanceHeatmapController {
    private heatmapService;
    constructor(heatmapService: AttendanceHeatmapService);
    getHeatmapData(sectionId: string, month: string, companyId: string): Promise<{
        data: {
            heatmapDays: import("@/modules/attendance/services/attendance-heatmap.service").HeatmapDay[];
            studentAttendance: import("@/modules/attendance/services/attendance-heatmap.service").StudentAttendanceRow[];
            stats: {
                totalStudents: number;
                averageAttendance: number;
                criticalCount: number;
                warningCount: number;
            };
        };
        meta: {
            sectionId: string;
            month: string;
            totalDays: number;
            totalStudents: number;
        };
    }>;
    getMonthlyAttendanceSummary(month: string, companyId: string): Promise<{
        data: {
            sectionId: string;
            sectionName: string;
            totalSessions: number;
            totalStudents: number;
            averageAttendance: number;
        }[];
        meta: {
            month: string;
            totalSections: number;
            averageCompanyAttendance: number;
        };
    }>;
}
