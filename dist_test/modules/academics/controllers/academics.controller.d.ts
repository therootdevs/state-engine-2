import { AcademicsService } from '@/modules/academics/services/academics.service';
import { CreateSubjectDto, UpdateSubjectDto, CreateCurriculumDto, UpdateCurriculumDto, AddCurriculumItemDto, CreateSectionDto, UpdateSectionDto, AssignSectionSubjectsDto, CreateDepartmentDto, UpdateDepartmentDto, CreateBranchDto, UpdateBranchDto, CreateAcademicSessionDto, CreateAcademicYearDto, UpdateAcademicYearDto, CreateSemesterDto, UpdateSemesterDto, UpdateAcademicSessionLockDto, CreateFacultyMasterDto, CreateRoomMasterDto, AddSubjectPrerequisiteDto, CreateSubjectFacultyAssignmentDto, ListSubjectFacultyAssignmentsQueryDto } from '@/modules/academics/dtos/academics.dto';
export declare class AcademicsController {
    private academicsService;
    constructor(academicsService: AcademicsService);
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
    createAcademicSession(companyId: string, userId: string, dto: CreateAcademicSessionDto): Promise<any>;
    listAcademicSessions(companyId: string): Promise<any>;
    updateSessionLocks(sessionId: string, companyId: string, userId: string, dto: UpdateAcademicSessionLockDto): Promise<any>;
    createFacultyMaster(companyId: string, userId: string, dto: CreateFacultyMasterDto): Promise<any>;
    listFacultyMaster(companyId: string): Promise<any>;
    createRoomMaster(companyId: string, userId: string, dto: CreateRoomMasterDto): Promise<any>;
    listRoomMaster(companyId: string): Promise<any>;
    createSubjectFacultyAssignment(companyId: string, userId: string, dto: CreateSubjectFacultyAssignmentDto): Promise<any>;
    listSubjectFacultyAssignments(companyId: string, query: ListSubjectFacultyAssignmentsQueryDto): Promise<any>;
    deleteSubjectFacultyAssignment(assignmentId: string, companyId: string, userId: string): Promise<any>;
    addSubjectPrerequisite(companyId: string, userId: string, dto: AddSubjectPrerequisiteDto): Promise<any>;
    getSubjectPrerequisites(subjectId: string, companyId: string): Promise<any>;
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
    getAllSubjects(companyId: string, skip?: number, take?: number): Promise<{
        data: {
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
        }[];
        pagination: {
            total: number;
            skip: number;
            take: number;
        };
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
    getAllCurriculums(companyId: string, skip?: number, take?: number): Promise<{
        data: ({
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
        })[];
        pagination: {
            total: number;
            skip: number;
            take: number;
        };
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
    getAllSections(companyId: string, skip?: number, take?: number): Promise<{
        data: {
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
        pagination: {
            total: number;
            skip: number;
            take: number;
        };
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
    assignSectionSubjects(sectionId: string, companyId: string, assignSectionSubjectsDto: AssignSectionSubjectsDto): Promise<{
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
    createDepartment(companyId: string, userId: string, createDepartmentDto: CreateDepartmentDto): Promise<{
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
    getAllDepartments(companyId: string, skip?: number, take?: number): Promise<{
        data: {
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
        pagination: {
            total: number;
            skip: number;
            take: number;
        };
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
    getAllBranches(companyId: string, skip?: number, take?: number): Promise<{
        data: ({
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
        })[];
        pagination: {
            total: number;
            skip: number;
            take: number;
        };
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
}
