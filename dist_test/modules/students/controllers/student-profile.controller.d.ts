import { StudentProfileService } from '@/modules/students/services/student-profile.service';
export declare class StudentProfileController {
    private studentProfileService;
    constructor(studentProfileService: StudentProfileService);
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
    getAttendanceStats(studentId: string, companyId: string): Promise<{
        totalDays: number;
        present: number;
        absent: number;
        late: number;
        leave: number;
        attendancePercentage: number;
        status: string;
    }>;
    getFeeStatus(studentId: string, companyId: string): Promise<{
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
