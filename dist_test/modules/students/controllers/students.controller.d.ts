import { StudentsService } from '@/modules/students/services/students.service';
import { CreateStudentDto, UpdateStudentDto, LinkParentDto } from '@/modules/students/dtos/student.dto';
export declare class StudentsController {
    private studentsService;
    constructor(studentsService: StudentsService);
    getMyStudentProfile(companyId: string, userId: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        companyId: string;
        isActive: boolean;
        updatedAt: Date;
        departmentId: string | null;
        registrationNo: string;
        branchId: string;
        dateOfBirth: Date;
        gender: string;
        category: import(".prisma/client").$Enums.StudentCategory;
        admissionRoute: import(".prisma/client").$Enums.AdmissionRoute;
        studyYear: import(".prisma/client").$Enums.StudyYear;
        studentClass: string;
        rollNumber: number;
        admissionDate: Date;
        deletedAt: Date | null;
        deletionReason: string | null;
    }>;
    createStudent(companyId: string, createStudentDto: CreateStudentDto): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        companyId: string;
        isActive: boolean;
        updatedAt: Date;
        departmentId: string | null;
        registrationNo: string;
        branchId: string;
        dateOfBirth: Date;
        gender: string;
        category: import(".prisma/client").$Enums.StudentCategory;
        admissionRoute: import(".prisma/client").$Enums.AdmissionRoute;
        studyYear: import(".prisma/client").$Enums.StudyYear;
        studentClass: string;
        rollNumber: number;
        admissionDate: Date;
        deletedAt: Date | null;
        deletionReason: string | null;
    }>;
    getAllStudents(companyId: string, skip?: number, take?: number, search?: string, sectionId?: string, departmentId?: string, studyYear?: string, admissionRoute?: string, isActive?: string): Promise<{
        data: {
            id: string;
            createdAt: Date;
            userId: string;
            companyId: string;
            isActive: boolean;
            updatedAt: Date;
            departmentId: string | null;
            registrationNo: string;
            branchId: string;
            dateOfBirth: Date;
            gender: string;
            category: import(".prisma/client").$Enums.StudentCategory;
            admissionRoute: import(".prisma/client").$Enums.AdmissionRoute;
            studyYear: import(".prisma/client").$Enums.StudyYear;
            studentClass: string;
            rollNumber: number;
            admissionDate: Date;
            deletedAt: Date | null;
            deletionReason: string | null;
        }[];
        pagination: {
            total: number;
            skip: number;
            take: number;
        };
    }>;
    getInactiveStudents(companyId: string, skip?: number, take?: number): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        companyId: string;
        isActive: boolean;
        updatedAt: Date;
        departmentId: string | null;
        registrationNo: string;
        branchId: string;
        dateOfBirth: Date;
        gender: string;
        category: import(".prisma/client").$Enums.StudentCategory;
        admissionRoute: import(".prisma/client").$Enums.AdmissionRoute;
        studyYear: import(".prisma/client").$Enums.StudyYear;
        studentClass: string;
        rollNumber: number;
        admissionDate: Date;
        deletedAt: Date | null;
        deletionReason: string | null;
    }[]>;
    getStudent(studentId: string, companyId: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        companyId: string;
        isActive: boolean;
        updatedAt: Date;
        departmentId: string | null;
        registrationNo: string;
        branchId: string;
        dateOfBirth: Date;
        gender: string;
        category: import(".prisma/client").$Enums.StudentCategory;
        admissionRoute: import(".prisma/client").$Enums.AdmissionRoute;
        studyYear: import(".prisma/client").$Enums.StudyYear;
        studentClass: string;
        rollNumber: number;
        admissionDate: Date;
        deletedAt: Date | null;
        deletionReason: string | null;
    }>;
    updateStudent(studentId: string, companyId: string, updateStudentDto: UpdateStudentDto): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        companyId: string;
        isActive: boolean;
        updatedAt: Date;
        departmentId: string | null;
        registrationNo: string;
        branchId: string;
        dateOfBirth: Date;
        gender: string;
        category: import(".prisma/client").$Enums.StudentCategory;
        admissionRoute: import(".prisma/client").$Enums.AdmissionRoute;
        studyYear: import(".prisma/client").$Enums.StudyYear;
        studentClass: string;
        rollNumber: number;
        admissionDate: Date;
        deletedAt: Date | null;
        deletionReason: string | null;
    }>;
    linkParent(studentId: string, companyId: string, linkParentDto: LinkParentDto): Promise<{
        parent: {
            id: string;
            createdAt: Date;
            userId: string;
            companyId: string;
            updatedAt: Date;
            relation: string;
            occupation: string | null;
        };
    } & {
        id: string;
        createdAt: Date;
        companyId: string;
        updatedAt: Date;
        parentId: string;
        studentId: string;
    }>;
    unlinkParent(studentId: string, parentId: string, companyId: string): Promise<import(".prisma/client").Prisma.BatchPayload>;
    enrollStudent(studentId: string, companyId: string, body: {
        sectionId: string;
    }): Promise<{
        section: {
            academicYear: string;
            id: string;
            createdAt: Date;
            companyId: string;
            name: string;
            isActive: boolean;
            updatedAt: Date;
            departmentId: string;
            branchId: string;
            deletedAt: Date | null;
            deletionReason: string | null;
            sectionCode: string;
            academicYearId: string | null;
            capacity: number;
        };
    } & {
        id: string;
        createdAt: Date;
        companyId: string;
        isActive: boolean;
        updatedAt: Date;
        studentId: string;
        sectionId: string;
        semesterId: string | null;
        enrollmentDate: Date;
    }>;
    getEnrollments(studentId: string, companyId: string): Promise<({
        section: {
            timetables: {
                academicYear: string;
                semester: number;
                id: string;
                createdAt: Date;
                companyId: string;
                updatedAt: Date;
                sectionId: string;
                validFrom: Date;
                validTo: Date;
            }[];
        } & {
            academicYear: string;
            id: string;
            createdAt: Date;
            companyId: string;
            name: string;
            isActive: boolean;
            updatedAt: Date;
            departmentId: string;
            branchId: string;
            deletedAt: Date | null;
            deletionReason: string | null;
            sectionCode: string;
            academicYearId: string | null;
            capacity: number;
        };
    } & {
        id: string;
        createdAt: Date;
        companyId: string;
        isActive: boolean;
        updatedAt: Date;
        studentId: string;
        sectionId: string;
        semesterId: string | null;
        enrollmentDate: Date;
    })[]>;
    deleteStudent(studentId: string, companyId: string, userId: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        companyId: string;
        isActive: boolean;
        updatedAt: Date;
        departmentId: string | null;
        registrationNo: string;
        branchId: string;
        dateOfBirth: Date;
        gender: string;
        category: import(".prisma/client").$Enums.StudentCategory;
        admissionRoute: import(".prisma/client").$Enums.AdmissionRoute;
        studyYear: import(".prisma/client").$Enums.StudyYear;
        studentClass: string;
        rollNumber: number;
        admissionDate: Date;
        deletedAt: Date | null;
        deletionReason: string | null;
    }>;
    restoreStudent(studentId: string, companyId: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        companyId: string;
        isActive: boolean;
        updatedAt: Date;
        departmentId: string | null;
        registrationNo: string;
        branchId: string;
        dateOfBirth: Date;
        gender: string;
        category: import(".prisma/client").$Enums.StudentCategory;
        admissionRoute: import(".prisma/client").$Enums.AdmissionRoute;
        studyYear: import(".prisma/client").$Enums.StudyYear;
        studentClass: string;
        rollNumber: number;
        admissionDate: Date;
        deletedAt: Date | null;
        deletionReason: string | null;
    }>;
    getDeletedStudents(companyId: string, skip?: number, take?: number): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        companyId: string;
        isActive: boolean;
        updatedAt: Date;
        departmentId: string | null;
        registrationNo: string;
        branchId: string;
        dateOfBirth: Date;
        gender: string;
        category: import(".prisma/client").$Enums.StudentCategory;
        admissionRoute: import(".prisma/client").$Enums.AdmissionRoute;
        studyYear: import(".prisma/client").$Enums.StudyYear;
        studentClass: string;
        rollNumber: number;
        admissionDate: Date;
        deletedAt: Date | null;
        deletionReason: string | null;
    }[]>;
    getStudentProfile(studentId: string, companyId: string): Promise<{
        student: {
            id: string;
            name: string;
            email: string;
            registrationNo: string;
            admissionDate: Date;
            avatar: string | null;
            currentSections: ({
                section: {
                    department: {
                        id: string;
                        createdAt: Date;
                        companyId: string;
                        name: string;
                        isActive: boolean;
                        updatedAt: Date;
                        branchId: string;
                        deletedAt: Date | null;
                        deletionReason: string | null;
                        code: string;
                        head: string | null;
                    };
                } & {
                    academicYear: string;
                    id: string;
                    createdAt: Date;
                    companyId: string;
                    name: string;
                    isActive: boolean;
                    updatedAt: Date;
                    departmentId: string;
                    branchId: string;
                    deletedAt: Date | null;
                    deletionReason: string | null;
                    sectionCode: string;
                    academicYearId: string | null;
                    capacity: number;
                };
            } & {
                id: string;
                createdAt: Date;
                companyId: string;
                isActive: boolean;
                updatedAt: Date;
                studentId: string;
                sectionId: string;
                semesterId: string | null;
                enrollmentDate: Date;
            })[];
        };
        attendance: {
            percentage: number;
            presentDays: number;
            totalDays: number;
            status: string;
        };
        finance: {
            totalDemanded: number;
            totalPaid: number;
            outstanding: number;
            paymentStatus: string;
            lastTransaction: {
                id: string;
                createdAt: Date;
                companyId: string;
                updatedAt: Date;
                description: string;
                studentId: string;
                debit: number;
                credit: number;
                balance: number;
                transactionType: string;
                transactionDate: Date;
            } | null;
            demandCount: number;
            paymentCount: number;
        };
        academics: {
            recentExams: ({
                exam: {
                    id: string;
                    createdAt: Date;
                    companyId: string;
                    name: string;
                    updatedAt: Date;
                    code: string;
                    semesterId: string | null;
                    gradingSchemeId: string | null;
                    subjectId: string;
                    type: import(".prisma/client").$Enums.ExamType;
                    totalMarks: number;
                    passingMarks: number;
                    examDate: Date;
                    duration: number;
                };
            } & {
                id: string;
                createdAt: Date;
                companyId: string;
                updatedAt: Date;
                studentId: string;
                examId: string;
                marksObtained: number;
                isPassed: boolean;
                grade: string | null;
                gradePoint: number | null;
                gradingSchemeId: string | null;
                remarks: string | null;
            })[];
            averageScore: number;
        };
    }>;
    getAttendanceStats(studentId: string, companyId: string): Promise<{
        summary: (import(".prisma/client").Prisma.PickEnumerable<import(".prisma/client").Prisma.AttendanceRecordGroupByOutputType, "status"[]> & {
            _count: number;
        })[];
        recent: {
            id: string;
            createdAt: Date;
            companyId: string;
            updatedAt: Date;
            studentId: string;
            status: import(".prisma/client").$Enums.AttendanceStatus;
            sessionId: string;
            remark: string | null;
            recordedAt: Date;
        }[];
    }>;
    getFeeStatus(studentId: string, companyId: string): Promise<{
        demands: {
            id: string;
            createdAt: Date;
            companyId: string;
            updatedAt: Date;
            description: string | null;
            studentId: string;
            status: import(".prisma/client").$Enums.FeePaymentStatus;
            amount: number;
            dueDate: Date;
        }[];
        payments: {
            id: string;
            createdAt: Date;
            companyId: string;
            updatedAt: Date;
            studentId: string;
            amount: number;
            remarks: string | null;
            paymentDate: Date;
            paymentMethod: string;
            transactionId: string | null;
            approvalStatus: import(".prisma/client").$Enums.PaymentApprovalStatus;
            approvalRemarks: string | null;
            approvedAt: Date | null;
            approvedByUserId: string | null;
        }[];
        ledger: {
            id: string;
            createdAt: Date;
            companyId: string;
            updatedAt: Date;
            description: string;
            studentId: string;
            debit: number;
            credit: number;
            balance: number;
            transactionType: string;
            transactionDate: Date;
        }[];
    }>;
}
