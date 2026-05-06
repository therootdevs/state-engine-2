import { PrismaService } from '@/common/database/prisma.service';
interface AccessContext {
    userId?: string;
    roles?: string[];
}
export interface StudentListDto {
    id: string;
    userId: string;
    registrationNo: string;
    name: string;
    email: string;
    phone?: string;
    departmentId?: string;
    departmentName?: string;
    admissionRoute?: string;
    studyYear?: string;
    studentClass: string;
    rollNumber: number;
    admissionDate: string;
    isActive: boolean;
    enrollments: Array<{
        sectionId: string;
        sectionName: string;
        departmentId: string;
        departmentName: string;
    }>;
}
export declare class StudentsEnhancedService {
    private prisma;
    constructor(prisma: PrismaService);
    getStudentsFiltered(companyId: string, filters: {
        skip?: number;
        take?: number;
        search?: string;
        department?: string;
        section?: string;
        studyYear?: 'FIRST' | 'SECOND' | 'THIRD' | 'FINAL';
        admissionRoute?: 'FIRST_YEAR' | 'DSE';
        status?: 'active' | 'inactive';
        admissionYear?: number;
    }, access?: AccessContext): Promise<{
        data: StudentListDto[];
        total: number;
    }>;
    getStudentsDashboard(companyId: string): Promise<{
        stats: {
            totalStudents: number;
            activeStudents: number;
            inactiveStudents: number;
            newThisMonth: number;
            newThisYear: number;
        };
        recentStudents: {
            id: string;
            name: string;
            registrationNo: string;
            admissionDate: string;
        }[];
        departmentDistribution: {
            departmentId: string;
            departmentName: string;
            studentCount: number;
        }[];
    }>;
    getDepartmentOptions(companyId: string, access?: AccessContext): Promise<{
        id: string;
        name: string;
        code: string;
    }[]>;
    getSectionOptions(companyId: string, departmentId?: string, access?: AccessContext): Promise<{
        department: {
            id: string;
            name: string;
        };
        id: string;
        name: string;
        sectionCode: string;
    }[]>;
    getStudentQuickStats(studentId: string, companyId: string, access?: AccessContext): Promise<{
        student: {
            id: string;
            name: string;
            email: string;
            phone: string | undefined;
            registrationNo: string;
            studentClass: string;
            rollNumber: number;
        };
        enrollments: {
            sectionId: string;
            sectionName: string;
            departmentName: string;
        }[];
        attendance: {
            percentage: number;
            status: string;
        };
        finance: {
            totalFees: number;
            paidFees: number;
            pendingFees: number;
            status: string;
        };
    }>;
}
export {};
