import { StudentsEnhancedService } from '@/modules/students/services/students-enhanced.service';
export declare class StudentsEnhancedController {
    private studentsEnhancedService;
    constructor(studentsEnhancedService: StudentsEnhancedService);
    getFilteredStudents(companyId: string, req: any, search?: string, department?: string, section?: string, studyYear?: 'FIRST' | 'SECOND' | 'THIRD' | 'FINAL', admissionRoute?: 'FIRST_YEAR' | 'DSE', status?: 'active' | 'inactive', admissionYear?: number, skip?: number, take?: number): Promise<{
        data: import("@/modules/students/services/students-enhanced.service").StudentListDto[];
        meta: {
            total: number;
            skip: number;
            take: number;
        };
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
    getFilterOptions(companyId: string, req: any, departmentId?: string): Promise<{
        data: {
            departments: {
                id: string;
                name: string;
                code: string;
            }[];
            sections: {
                department: {
                    id: string;
                    name: string;
                };
                id: string;
                name: string;
                sectionCode: string;
            }[];
            admissionYears: number[];
        };
    }>;
    getStudentQuickStats(studentId: string, companyId: string, req: any): Promise<{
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
