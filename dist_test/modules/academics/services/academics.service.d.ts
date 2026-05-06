import { PrismaService } from '@/common/database/prisma.service';
import { AuditService } from '@/common/services/audit.service';
import { CreateSubjectDto, UpdateSubjectDto, CreateCurriculumDto, UpdateCurriculumDto, AddCurriculumItemDto, CreateSectionDto, UpdateSectionDto, AssignSectionSubjectsDto, CreateDepartmentDto, UpdateDepartmentDto, CreateBranchDto, UpdateBranchDto, CreateAcademicSessionDto, CreateAcademicYearDto, UpdateAcademicYearDto, CreateSemesterDto, UpdateSemesterDto, UpdateAcademicSessionLockDto, CreateFacultyMasterDto, CreateRoomMasterDto, AddSubjectPrerequisiteDto, CreateSubjectFacultyAssignmentDto, ListSubjectFacultyAssignmentsQueryDto } from '@/modules/academics/dtos/academics.dto';
export declare class AcademicsService {
    private prisma;
    private audit;
    constructor(prisma: PrismaService, audit: AuditService);
    createAcademicYear(companyId: string, dto: CreateAcademicYearDto): Promise<{
        id: string;
        createdAt: Date;
        companyId: string;
        name: string;
        isActive: boolean;
        updatedAt: Date;
        startDate: Date;
        endDate: Date;
    }>;
    listAcademicYears(companyId: string): Promise<{
        id: string;
        createdAt: Date;
        companyId: string;
        name: string;
        isActive: boolean;
        updatedAt: Date;
        startDate: Date;
        endDate: Date;
    }[]>;
    updateAcademicYear(academicYearId: string, companyId: string, dto: UpdateAcademicYearDto): Promise<{
        id: string;
        createdAt: Date;
        companyId: string;
        name: string;
        isActive: boolean;
        updatedAt: Date;
        startDate: Date;
        endDate: Date;
    }>;
    createSemester(companyId: string, dto: CreateSemesterDto): Promise<{
        academicYear: {
            id: string;
            createdAt: Date;
            companyId: string;
            name: string;
            isActive: boolean;
            updatedAt: Date;
            startDate: Date;
            endDate: Date;
        };
    } & {
        number: number;
        id: string;
        createdAt: Date;
        companyId: string;
        name: string;
        isActive: boolean;
        updatedAt: Date;
        academicYearId: string;
        startDate: Date;
        endDate: Date;
    }>;
    listSemesters(companyId: string, academicYearId?: string): Promise<({
        academicYear: {
            id: string;
            createdAt: Date;
            companyId: string;
            name: string;
            isActive: boolean;
            updatedAt: Date;
            startDate: Date;
            endDate: Date;
        };
    } & {
        number: number;
        id: string;
        createdAt: Date;
        companyId: string;
        name: string;
        isActive: boolean;
        updatedAt: Date;
        academicYearId: string;
        startDate: Date;
        endDate: Date;
    })[]>;
    updateSemester(semesterId: string, companyId: string, dto: UpdateSemesterDto): Promise<{
        academicYear: {
            id: string;
            createdAt: Date;
            companyId: string;
            name: string;
            isActive: boolean;
            updatedAt: Date;
            startDate: Date;
            endDate: Date;
        };
    } & {
        number: number;
        id: string;
        createdAt: Date;
        companyId: string;
        name: string;
        isActive: boolean;
        updatedAt: Date;
        academicYearId: string;
        startDate: Date;
        endDate: Date;
    }>;
    createSubject(companyId: string, createSubjectDto: CreateSubjectDto): Promise<{
        id: string;
        createdAt: Date;
        companyId: string;
        name: string;
        isActive: boolean;
        updatedAt: Date;
        description: string | null;
        deletedAt: Date | null;
        deletionReason: string | null;
        code: string;
        credits: number;
    }>;
    getSubject(subjectId: string, companyId: string): Promise<{
        id: string;
        createdAt: Date;
        companyId: string;
        name: string;
        isActive: boolean;
        updatedAt: Date;
        description: string | null;
        deletedAt: Date | null;
        deletionReason: string | null;
        code: string;
        credits: number;
    }>;
    getSubjectsForCompany(companyId: string, skip?: number, take?: number): Promise<{
        id: string;
        createdAt: Date;
        companyId: string;
        name: string;
        isActive: boolean;
        updatedAt: Date;
        description: string | null;
        deletedAt: Date | null;
        deletionReason: string | null;
        code: string;
        credits: number;
    }[]>;
    getSubjectsCountForCompany(companyId: string): Promise<number>;
    updateSubject(subjectId: string, companyId: string, updateSubjectDto: UpdateSubjectDto): Promise<{
        id: string;
        createdAt: Date;
        companyId: string;
        name: string;
        isActive: boolean;
        updatedAt: Date;
        description: string | null;
        deletedAt: Date | null;
        deletionReason: string | null;
        code: string;
        credits: number;
    }>;
    deleteSubject(subjectId: string, companyId: string, userId: string): Promise<{
        id: string;
        createdAt: Date;
        companyId: string;
        name: string;
        isActive: boolean;
        updatedAt: Date;
        description: string | null;
        deletedAt: Date | null;
        deletionReason: string | null;
        code: string;
        credits: number;
    }>;
    createCurriculum(companyId: string, createCurriculumDto: CreateCurriculumDto): Promise<{
        items: ({
            subject: {
                id: string;
                createdAt: Date;
                companyId: string;
                name: string;
                isActive: boolean;
                updatedAt: Date;
                description: string | null;
                deletedAt: Date | null;
                deletionReason: string | null;
                code: string;
                credits: number;
            };
        } & {
            semester: number;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            subjectId: string;
            isMandatory: boolean;
            curriculumId: string;
        })[];
    } & {
        id: string;
        createdAt: Date;
        companyId: string;
        name: string;
        updatedAt: Date;
        description: string | null;
        code: string;
        version: number;
    }>;
    getCurriculum(curriculumId: string, companyId: string): Promise<{
        items: ({
            subject: {
                id: string;
                createdAt: Date;
                companyId: string;
                name: string;
                isActive: boolean;
                updatedAt: Date;
                description: string | null;
                deletedAt: Date | null;
                deletionReason: string | null;
                code: string;
                credits: number;
            };
        } & {
            semester: number;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            subjectId: string;
            isMandatory: boolean;
            curriculumId: string;
        })[];
    } & {
        id: string;
        createdAt: Date;
        companyId: string;
        name: string;
        updatedAt: Date;
        description: string | null;
        code: string;
        version: number;
    }>;
    getCurriculumsForCompany(companyId: string, skip?: number, take?: number): Promise<({
        items: ({
            subject: {
                id: string;
                createdAt: Date;
                companyId: string;
                name: string;
                isActive: boolean;
                updatedAt: Date;
                description: string | null;
                deletedAt: Date | null;
                deletionReason: string | null;
                code: string;
                credits: number;
            };
        } & {
            semester: number;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            subjectId: string;
            isMandatory: boolean;
            curriculumId: string;
        })[];
    } & {
        id: string;
        createdAt: Date;
        companyId: string;
        name: string;
        updatedAt: Date;
        description: string | null;
        code: string;
        version: number;
    })[]>;
    getCurriculumsCountForCompany(companyId: string): Promise<number>;
    updateCurriculum(curriculumId: string, companyId: string, updateCurriculumDto: UpdateCurriculumDto): Promise<{
        items: ({
            subject: {
                id: string;
                createdAt: Date;
                companyId: string;
                name: string;
                isActive: boolean;
                updatedAt: Date;
                description: string | null;
                deletedAt: Date | null;
                deletionReason: string | null;
                code: string;
                credits: number;
            };
        } & {
            semester: number;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            subjectId: string;
            isMandatory: boolean;
            curriculumId: string;
        })[];
    } & {
        id: string;
        createdAt: Date;
        companyId: string;
        name: string;
        updatedAt: Date;
        description: string | null;
        code: string;
        version: number;
    }>;
    addCurriculumItem(curriculumId: string, companyId: string, addCurriculumItemDto: AddCurriculumItemDto): Promise<{
        subject: {
            id: string;
            createdAt: Date;
            companyId: string;
            name: string;
            isActive: boolean;
            updatedAt: Date;
            description: string | null;
            deletedAt: Date | null;
            deletionReason: string | null;
            code: string;
            credits: number;
        };
    } & {
        semester: number;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        subjectId: string;
        isMandatory: boolean;
        curriculumId: string;
    }>;
    deleteCurriculum(curriculumId: string, companyId: string): Promise<{
        id: string;
        createdAt: Date;
        companyId: string;
        name: string;
        updatedAt: Date;
        description: string | null;
        code: string;
        version: number;
    }>;
    createSection(companyId: string, createSectionDto: CreateSectionDto): Promise<{
        branch: {
            id: string;
            createdAt: Date;
            companyId: string;
            name: string;
            email: string | null;
            phone: string | null;
            updatedAt: Date;
            address: string | null;
            code: string;
        };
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
    }>;
    getSection(sectionId: string, companyId: string): Promise<{
        sectionSubjects: {
            id: string;
            createdAt: Date;
            companyId: string;
            updatedAt: Date;
            sectionId: string;
            subjectId: string;
        }[];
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
        enrollments: {
            id: string;
            createdAt: Date;
            companyId: string;
            isActive: boolean;
            updatedAt: Date;
            studentId: string;
            sectionId: string;
            semesterId: string | null;
            enrollmentDate: Date;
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
    }>;
    getSectionsForCompany(companyId: string, skip?: number, take?: number): Promise<{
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
    }[]>;
    getSectionsCountForCompany(companyId: string): Promise<number>;
    updateSection(sectionId: string, companyId: string, updateSectionDto: UpdateSectionDto): Promise<{
        branch: {
            id: string;
            createdAt: Date;
            companyId: string;
            name: string;
            email: string | null;
            phone: string | null;
            updatedAt: Date;
            address: string | null;
            code: string;
        };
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
    }>;
    getSectionSubjects(sectionId: string, companyId: string): Promise<{
        id: string;
        createdAt: Date;
        companyId: string;
        name: string;
        isActive: boolean;
        updatedAt: Date;
        description: string | null;
        deletedAt: Date | null;
        deletionReason: string | null;
        code: string;
        credits: number;
    }[]>;
    assignSubjectsToSection(sectionId: string, companyId: string, assignSectionSubjectsDto: AssignSectionSubjectsDto): Promise<{
        id: string;
        createdAt: Date;
        companyId: string;
        name: string;
        isActive: boolean;
        updatedAt: Date;
        description: string | null;
        deletedAt: Date | null;
        deletionReason: string | null;
        code: string;
        credits: number;
    }[]>;
    deleteSection(sectionId: string, companyId: string, userId: string): Promise<{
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
    }>;
    createDepartment(companyId: string, branchId: string, userId: string, createDepartmentDto: CreateDepartmentDto): Promise<{
        branch: {
            id: string;
            createdAt: Date;
            companyId: string;
            name: string;
            email: string | null;
            phone: string | null;
            updatedAt: Date;
            address: string | null;
            code: string;
        };
    } & {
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
    }>;
    updateDepartment(departmentId: string, companyId: string, userId: string, updateDepartmentDto: UpdateDepartmentDto): Promise<{
        branch: {
            id: string;
            createdAt: Date;
            companyId: string;
            name: string;
            email: string | null;
            phone: string | null;
            updatedAt: Date;
            address: string | null;
            code: string;
        };
    } & {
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
    }>;
    deleteDepartment(departmentId: string, companyId: string, userId: string): Promise<{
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
    }>;
    getDepartment(departmentId: string, companyId: string): Promise<{
        branch: {
            id: string;
            createdAt: Date;
            companyId: string;
            name: string;
            email: string | null;
            phone: string | null;
            updatedAt: Date;
            address: string | null;
            code: string;
        };
        sections: {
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
        }[];
    } & {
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
    }>;
    getDepartmentsForCompany(companyId: string, skip?: number, take?: number): Promise<{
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
    }[]>;
    getDepartmentsCountForCompany(companyId: string): Promise<number>;
    createBranch(companyId: string, userId: string, createBranchDto: CreateBranchDto): Promise<{
        id: string;
        createdAt: Date;
        companyId: string;
        name: string;
        email: string | null;
        phone: string | null;
        updatedAt: Date;
        address: string | null;
        code: string;
    }>;
    getBranch(branchId: string, companyId: string): Promise<{
        departments: {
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
        }[];
        sections: {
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
        }[];
    } & {
        id: string;
        createdAt: Date;
        companyId: string;
        name: string;
        email: string | null;
        phone: string | null;
        updatedAt: Date;
        address: string | null;
        code: string;
    }>;
    getBranchesForCompany(companyId: string, skip?: number, take?: number): Promise<({
        departments: {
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
        }[];
    } & {
        id: string;
        createdAt: Date;
        companyId: string;
        name: string;
        email: string | null;
        phone: string | null;
        updatedAt: Date;
        address: string | null;
        code: string;
    })[]>;
    getBranchesCountForCompany(companyId: string): Promise<number>;
    updateBranch(branchId: string, companyId: string, userId: string, updateBranchDto: UpdateBranchDto): Promise<{
        departments: {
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
        }[];
    } & {
        id: string;
        createdAt: Date;
        companyId: string;
        name: string;
        email: string | null;
        phone: string | null;
        updatedAt: Date;
        address: string | null;
        code: string;
    }>;
    deleteBranch(branchId: string, companyId: string, userId: string): Promise<{
        id: string;
        createdAt: Date;
        companyId: string;
        name: string;
        email: string | null;
        phone: string | null;
        updatedAt: Date;
        address: string | null;
        code: string;
    }>;
    createAcademicSession(companyId: string, dto: CreateAcademicSessionDto, userId: string): Promise<any>;
    listAcademicSessions(companyId: string): Promise<any>;
    updateAcademicSessionLocks(sessionId: string, companyId: string, dto: UpdateAcademicSessionLockDto, userId: string): Promise<any>;
    createFacultyMaster(companyId: string, dto: CreateFacultyMasterDto, userId: string): Promise<any>;
    listFacultyMaster(companyId: string): Promise<any>;
    createRoomMaster(companyId: string, dto: CreateRoomMasterDto, userId: string): Promise<any>;
    listRoomMaster(companyId: string): Promise<any>;
    createSubjectFacultyAssignment(companyId: string, dto: CreateSubjectFacultyAssignmentDto, userId: string): Promise<any>;
    listSubjectFacultyAssignments(companyId: string, query: ListSubjectFacultyAssignmentsQueryDto): Promise<any>;
    deleteSubjectFacultyAssignment(assignmentId: string, companyId: string, userId: string): Promise<any>;
    addSubjectPrerequisite(companyId: string, dto: AddSubjectPrerequisiteDto, userId: string): Promise<any>;
    getSubjectPrerequisites(subjectId: string, companyId: string): Promise<any>;
}
