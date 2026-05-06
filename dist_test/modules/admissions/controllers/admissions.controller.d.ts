import { AdmissionsService } from '@/modules/admissions/services/admissions.service';
import { CreateParentDto, UpdateParentDto, CreateAdmissionApplicationDto, UpdateAdmissionStatusDto, ConvertAdmissionToStudentDto, CreateAdmissionDocumentDto, VerifyAdmissionDocumentDto, UpsertStudentComplianceDto, UpsertParentCommunicationPreferenceDto } from '@/modules/admissions/dtos/admissions.dto';
export declare class AdmissionsController {
    private admissionsService;
    constructor(admissionsService: AdmissionsService);
    createAdmissionApplication(companyId: string, userId: string, dto: CreateAdmissionApplicationDto): Promise<any>;
    getAdmissionApplications(companyId: string, status?: string): Promise<any>;
    updateAdmissionStatus(applicationId: string, companyId: string, userId: string, dto: UpdateAdmissionStatusDto): Promise<{
        id: string;
        createdAt: Date;
        companyId: string;
        updatedAt: Date;
        admissionRoute: import(".prisma/client").$Enums.AdmissionRoute | null;
        studyYear: import(".prisma/client").$Enums.StudyYear | null;
        studentId: string | null;
        status: import(".prisma/client").$Enums.AdmissionApplicationStatus;
        remarks: string | null;
        feeStructureId: string | null;
        applicantName: string;
        applicantEmail: string | null;
        applicantPhone: string | null;
        intendedBranchId: string | null;
        intendedDepartmentId: string | null;
    }>;
    convertAdmissionToStudent(applicationId: string, companyId: string, userId: string, dto: ConvertAdmissionToStudentDto): Promise<{
        user: {
            id: string;
            createdAt: Date;
            companyId: string;
            email: string;
            password: string;
            firstName: string;
            lastName: string;
            phone: string | null;
            avatar: string | null;
            isActive: boolean;
            lastLogin: Date | null;
            updatedAt: Date;
        };
        student: {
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
        };
        application: {
            id: string;
            createdAt: Date;
            companyId: string;
            updatedAt: Date;
            admissionRoute: import(".prisma/client").$Enums.AdmissionRoute | null;
            studyYear: import(".prisma/client").$Enums.StudyYear | null;
            studentId: string | null;
            status: import(".prisma/client").$Enums.AdmissionApplicationStatus;
            remarks: string | null;
            feeStructureId: string | null;
            applicantName: string;
            applicantEmail: string | null;
            applicantPhone: string | null;
            intendedBranchId: string | null;
            intendedDepartmentId: string | null;
        };
    }>;
    addAdmissionDocument(applicationId: string, companyId: string, userId: string, dto: CreateAdmissionDocumentDto): Promise<any>;
    verifyAdmissionDocument(documentId: string, companyId: string, userId: string, dto: VerifyAdmissionDocumentDto): Promise<any>;
    upsertStudentCompliance(studentId: string, companyId: string, dto: UpsertStudentComplianceDto): Promise<any>;
    getStudentCompliance(studentId: string, companyId: string): Promise<any>;
    upsertParentCommunicationPreference(parentId: string, companyId: string, dto: UpsertParentCommunicationPreferenceDto): Promise<any>;
    getParentCommunicationPreference(parentId: string, companyId: string): Promise<any>;
    createParent(companyId: string, createParentDto: CreateParentDto): Promise<{
        user: {
            id: string;
            createdAt: Date;
            companyId: string;
            email: string;
            password: string;
            firstName: string;
            lastName: string;
            phone: string | null;
            avatar: string | null;
            isActive: boolean;
            lastLogin: Date | null;
            updatedAt: Date;
        };
        studentMaps: {
            id: string;
            createdAt: Date;
            companyId: string;
            updatedAt: Date;
            parentId: string;
            studentId: string;
        }[];
    } & {
        id: string;
        createdAt: Date;
        userId: string;
        companyId: string;
        updatedAt: Date;
        relation: string;
        occupation: string | null;
    }>;
    getAllParents(companyId: string, skip?: number, take?: number): Promise<{
        data: ({
            user: {
                id: string;
                createdAt: Date;
                companyId: string;
                email: string;
                password: string;
                firstName: string;
                lastName: string;
                phone: string | null;
                avatar: string | null;
                isActive: boolean;
                lastLogin: Date | null;
                updatedAt: Date;
            };
            studentMaps: {
                id: string;
                createdAt: Date;
                companyId: string;
                updatedAt: Date;
                parentId: string;
                studentId: string;
            }[];
        } & {
            id: string;
            createdAt: Date;
            userId: string;
            companyId: string;
            updatedAt: Date;
            relation: string;
            occupation: string | null;
        })[];
        pagination: {
            total: number;
            skip: number;
            take: number;
        };
    }>;
    getParent(parentId: string, companyId: string): Promise<{
        user: {
            id: string;
            createdAt: Date;
            companyId: string;
            email: string;
            password: string;
            firstName: string;
            lastName: string;
            phone: string | null;
            avatar: string | null;
            isActive: boolean;
            lastLogin: Date | null;
            updatedAt: Date;
        };
        studentMaps: ({
            studentProfile: {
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
            };
        } & {
            id: string;
            createdAt: Date;
            companyId: string;
            updatedAt: Date;
            parentId: string;
            studentId: string;
        })[];
    } & {
        id: string;
        createdAt: Date;
        userId: string;
        companyId: string;
        updatedAt: Date;
        relation: string;
        occupation: string | null;
    }>;
    updateParent(parentId: string, companyId: string, updateParentDto: UpdateParentDto): Promise<{
        user: {
            id: string;
            createdAt: Date;
            companyId: string;
            email: string;
            password: string;
            firstName: string;
            lastName: string;
            phone: string | null;
            avatar: string | null;
            isActive: boolean;
            lastLogin: Date | null;
            updatedAt: Date;
        };
        studentMaps: {
            id: string;
            createdAt: Date;
            companyId: string;
            updatedAt: Date;
            parentId: string;
            studentId: string;
        }[];
    } & {
        id: string;
        createdAt: Date;
        userId: string;
        companyId: string;
        updatedAt: Date;
        relation: string;
        occupation: string | null;
    }>;
    deleteParent(parentId: string, companyId: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        companyId: string;
        updatedAt: Date;
        relation: string;
        occupation: string | null;
    }>;
    getParentStudents(parentId: string, companyId: string): Promise<({
        studentProfile: {
            user: {
                id: string;
                createdAt: Date;
                companyId: string;
                email: string;
                password: string;
                firstName: string;
                lastName: string;
                phone: string | null;
                avatar: string | null;
                isActive: boolean;
                lastLogin: Date | null;
                updatedAt: Date;
            };
            enrollments: ({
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
            })[];
        } & {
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
        };
    } & {
        id: string;
        createdAt: Date;
        companyId: string;
        updatedAt: Date;
        parentId: string;
        studentId: string;
    })[]>;
}
