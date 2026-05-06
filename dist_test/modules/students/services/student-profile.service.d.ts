import { PrismaService } from '@/common/database/prisma.service';
export declare class StudentProfileService {
    private prisma;
    constructor(prisma: PrismaService);
    getStudentProfile(studentId: string, companyId: string): Promise<{
        student: {
            id: string;
            userId: string;
            registrationNo: string;
            name: string;
            firstName: string;
            lastName: string;
            email: string;
            phone: string | null;
            avatar: string | null;
            dateOfBirth: Date;
            gender: string;
            studentClass: string;
            rollNumber: number;
            admissionDate: Date;
            enrollments: {
                sectionId: string;
                sectionName: string;
                departmentId: string;
                departmentName: string;
                enrollmentDate: Date;
            }[];
        };
        attendanceStats: {
            totalDays: number;
            present: number;
            absent: number;
            late: number;
            leave: number;
            attendancePercentage: number;
            status: string;
        };
        feeStatus: {
            totalFees: number;
            paidFees: number;
            pendingFees: number;
            daysOverdue: number;
            paymentPercentage: number;
            status: string;
            recentPayments: {
                amount: number;
                date: Date;
                method: string;
            }[];
        };
        academicStats: {
            totalExamsAppeared: number;
            averageMarks: number;
            highestScore: number;
            lowestScore: number;
            passedCount: number;
            failedCount: number;
            overallGrade: string;
        };
        recentActivity: any[];
    }>;
    private getAttendanceStats;
    private getFeesStatus;
    private getAcademicStats;
    private getRecentActivity;
    getAttendanceStatsOnly(studentId: string, companyId: string): Promise<{
        totalDays: number;
        present: number;
        absent: number;
        late: number;
        leave: number;
        attendancePercentage: number;
        status: string;
    }>;
    getFeeStatusOnly(studentId: string, companyId: string): Promise<{
        totalFees: number;
        paidFees: number;
        pendingFees: number;
        daysOverdue: number;
        paymentPercentage: number;
        status: string;
        recentPayments: {
            amount: number;
            date: Date;
            method: string;
        }[];
    }>;
}
