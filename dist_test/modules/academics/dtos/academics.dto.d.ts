export declare class CreateSubjectDto {
    name: string;
    code: string;
    credits?: number;
    description?: string;
}
export declare class UpdateSubjectDto {
    name?: string;
    code?: string;
    credits?: number;
    description?: string;
}
export declare class CreateCurriculumDto {
    name: string;
    code: string;
    description?: string;
}
export declare class UpdateCurriculumDto {
    name?: string;
    description?: string;
}
export declare class AddCurriculumItemDto {
    subjectId: string;
    semester: number;
    isMandatory?: boolean;
}
export declare class CreateSectionDto {
    name: string;
    sectionCode: string;
    branchId: string;
    departmentId: string;
    academicYear: string;
    capacity?: number;
}
export declare class UpdateSectionDto {
    name?: string;
    capacity?: number;
}
export declare class AssignSectionSubjectsDto {
    subjectIds: string[];
}
export declare class CreateDepartmentDto {
    name: string;
    code: string;
    branchId: string;
    head?: string;
}
export declare class UpdateDepartmentDto {
    name?: string;
    code?: string;
    head?: string;
}
export declare class CreateBranchDto {
    name: string;
    code: string;
    address?: string;
    phone?: string;
    email?: string;
}
export declare class UpdateBranchDto {
    name?: string;
    code?: string;
    address?: string;
    phone?: string;
    email?: string;
}
export declare class CreateAcademicSessionDto {
    academicYearId?: string;
    semesterId?: string;
    name: string;
    code: string;
    startDate: string;
    endDate: string;
}
export declare class CreateAcademicYearDto {
    name: string;
    startDate: string;
    endDate: string;
    isActive?: boolean;
}
export declare class UpdateAcademicYearDto {
    name?: string;
    startDate?: string;
    endDate?: string;
    isActive?: boolean;
}
export declare class CreateSemesterDto {
    academicYearId: string;
    number: number;
    name: string;
    startDate: string;
    endDate: string;
    isActive?: boolean;
}
export declare class UpdateSemesterDto {
    name?: string;
    startDate?: string;
    endDate?: string;
    isActive?: boolean;
}
export declare class UpdateAcademicSessionLockDto {
    isFinanceLocked?: boolean;
    isAttendanceLocked?: boolean;
    isExamLocked?: boolean;
    status?: 'DRAFT' | 'ACTIVE' | 'LOCKED' | 'ARCHIVED';
}
export declare class CreateFacultyMasterDto {
    code: string;
    name: string;
    employeeProfileId?: string;
    departmentId?: string;
}
export declare class CreateRoomMasterDto {
    code: string;
    name: string;
    building?: string;
    floor?: string;
    capacity?: number;
}
export declare class AddSubjectPrerequisiteDto {
    subjectId: string;
    prerequisiteSubjectId: string;
}
export declare class CreateSubjectFacultyAssignmentDto {
    sectionId: string;
    subjectId: string;
    facultyMasterId: string;
    semesterId?: string;
}
export declare class ListSubjectFacultyAssignmentsQueryDto {
    sectionId?: string;
    subjectId?: string;
    facultyMasterId?: string;
    semesterId?: string;
}
