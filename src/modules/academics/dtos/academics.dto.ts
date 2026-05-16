import {
  IsString,
  IsUUID,
  IsInt,
  IsOptional,
  IsBoolean,
  IsArray,
  ArrayUnique,
  IsDateString,
  IsIn,
  IsNumber,
  Min,
} from 'class-validator';

export class CreateSubjectDto {
  @IsString()
  name: string;

  @IsString()
  code: string;

  @IsOptional()
  @IsInt()
  credits?: number;

  @IsOptional()
  @IsString()
  description?: string;
}

export class UpdateSubjectDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  code?: string;

  @IsOptional()
  @IsInt()
  credits?: number;

  @IsOptional()
  @IsString()
  description?: string;
}

export class CreateCurriculumDto {
  @IsString()
  name: string;

  @IsString()
  code: string;

  @IsOptional()
  @IsString()
  description?: string;
}

export class UpdateCurriculumDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;
}

export class AddCurriculumItemDto {
  @IsUUID()
  subjectId: string;

  @IsInt()
  semester: number;

  @IsOptional()
  @IsBoolean()
  isMandatory?: boolean;
}

export class CreateSectionDto {
  @IsString()
  name: string;

  @IsString()
  sectionCode: string;

  @IsUUID()
  branchId: string;

  @IsUUID()
  departmentId: string;

  @IsOptional()
  @IsUUID()
  programId?: string;

  @IsOptional()
  @IsUUID()
  semesterId?: string;

  @IsOptional()
  @IsUUID()
  academicYearId?: string;

  @IsString()
  academicYear: string;

  @IsOptional()
  @IsInt()
  capacity?: number;
}

export class UpdateSectionDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsInt()
  capacity?: number;
}

export class AssignSectionSubjectsDto {
  @IsArray()
  @ArrayUnique()
  @IsUUID('4', { each: true })
  subjectIds: string[];
}

export class CreateDepartmentDto {
  @IsString()
  name: string;

  @IsString()
  code: string;

  @IsUUID()
  branchId: string;

  @IsOptional()
  @IsString()
  head?: string;
}

export class UpdateDepartmentDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  code?: string;

  @IsOptional()
  @IsString()
  head?: string;
}

export class CreateBranchDto {
  @IsString()
  name: string;

  @IsString()
  code: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  email?: string;
}

export class UpdateBranchDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  code?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  email?: string;
}

export class CreateAcademicSessionDto {
  @IsOptional()
  @IsUUID()
  academicYearId?: string;

  @IsOptional()
  @IsUUID()
  semesterId?: string;

  @IsString()
  name: string;

  @IsString()
  code: string;

  @IsDateString()
  startDate: string;

  @IsDateString()
  endDate: string;
}

export class CreateAcademicYearDto {
  @IsString()
  name: string;

  @IsDateString()
  startDate: string;

  @IsDateString()
  endDate: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateAcademicYearDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class CreateSemesterDto {
  @IsUUID()
  academicYearId: string;

  @IsOptional()
  @IsUUID()
  programId?: string;

  @IsInt()
  number: number;

  @IsString()
  name: string;

  @IsDateString()
  startDate: string;

  @IsDateString()
  endDate: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateSemesterDto {
  @IsOptional()
  @IsUUID()
  programId?: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateAcademicSessionLockDto {
  @IsOptional()
  @IsBoolean()
  isFinanceLocked?: boolean;

  @IsOptional()
  @IsBoolean()
  isAttendanceLocked?: boolean;

  @IsOptional()
  @IsBoolean()
  isExamLocked?: boolean;

  @IsOptional()
  @IsIn(['DRAFT', 'ACTIVE', 'LOCKED', 'ARCHIVED'])
  status?: 'DRAFT' | 'ACTIVE' | 'LOCKED' | 'ARCHIVED';
}

export class CreateFacultyMasterDto {
  @IsString()
  code: string;

  @IsString()
  name: string;

  @IsOptional()
  @IsUUID()
  employeeProfileId?: string;

  @IsOptional()
  @IsUUID()
  departmentId?: string;
}

export class CreateRoomMasterDto {
  @IsString()
  code: string;

  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  building?: string;

  @IsOptional()
  @IsString()
  floor?: string;

  @IsOptional()
  @IsInt()
  capacity?: number;
}

export class AddSubjectPrerequisiteDto {
  @IsUUID()
  subjectId: string;

  @IsUUID()
  prerequisiteSubjectId: string;
}

export class CreateSubjectFacultyAssignmentDto {
  @IsUUID()
  sectionId: string;

  @IsUUID()
  subjectId: string;

  @IsUUID()
  facultyMasterId: string;

  @IsOptional()
  @IsUUID()
  semesterId?: string;
}

export class ListSubjectFacultyAssignmentsQueryDto {
  @IsOptional()
  @IsUUID()
  sectionId?: string;

  @IsOptional()
  @IsUUID()
  subjectId?: string;

  @IsOptional()
  @IsUUID()
  facultyMasterId?: string;

  @IsOptional()
  @IsUUID()
  semesterId?: string;
}

export class CreateProgramDto {
  @IsString()
  name: string;

  @IsString()
  code: string;

  @IsUUID()
  branchId: string;

  @IsUUID()
  departmentId: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  durationSemesters?: number;
}

export class UpdateProgramDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  code?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  durationSemesters?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class CalculateGpaDto {
  @IsUUID()
  studentId: string;
  @IsUUID()
  semesterId: string;
}

export class ScheduleReExamDto {
  @IsUUID()
  studentId: string;
  @IsUUID()
  subjectId: string;
  @IsOptional()
  @IsUUID()
  semesterId?: string;
  @IsDateString()
  reExamDate: string;
  @IsOptional()
  @IsString()
  remarks?: string;
}

export class EnforceDetentionDto {
  @IsUUID()
  studentId: string;
  @IsOptional()
  @IsUUID()
  semesterId?: string;
  @IsNumber()
  attendancePercent: number;
  @IsNumber()
  thresholdPercent: number;
}

export class CreateElectiveSlotGroupDto {
  @IsString()
  name: string;
  @IsOptional()
  @IsUUID()
  semesterId?: string;
  @IsOptional()
  @IsUUID()
  sectionId?: string;
  @IsOptional()
  @IsInt()
  @Min(1)
  minSelect?: number;
  @IsOptional()
  @IsInt()
  @Min(1)
  maxSelect?: number;
}

export class AssignElectiveSubjectsDto {
  @IsArray()
  @ArrayUnique()
  @IsUUID('4', { each: true })
  subjectIds: string[];
}

export class SelectElectiveDto {
  @IsUUID()
  studentId: string;
  @IsUUID()
  subjectId: string;
}

export class CreateAcademicCalendarEventDto {
  @IsString()
  title: string;
  @IsIn(['HOLIDAY', 'INSTITUTE_EVENT', 'EXAM_WINDOW'])
  eventType: 'HOLIDAY' | 'INSTITUTE_EVENT' | 'EXAM_WINDOW';
  @IsDateString()
  startDate: string;
  @IsDateString()
  endDate: string;
  @IsOptional()
  @IsString()
  description?: string;
}

export class CreateClassCancellationDto {
  @IsUUID()
  sectionId: string;
  @IsOptional()
  @IsUUID()
  subjectId?: string;
  @IsOptional()
  @IsUUID()
  facultyMasterId?: string;
  @IsDateString()
  cancelledDate: string;
  @IsString()
  reason: string;
  @IsOptional()
  @IsDateString()
  makeupSessionDate?: string;
  @IsOptional()
  @IsUUID()
  makeupAttendanceSessionId?: string;
}

export class CreateInternalMarkDto {
  @IsUUID()
  studentId: string;
  @IsUUID()
  subjectId: string;
  @IsUUID()
  semesterId: string;
  @IsString()
  componentName: string;
  @IsNumber()
  marksObtained: number;
  @IsNumber()
  maxMarks: number;
}

export class CreateCoPoMappingDto {
  @IsUUID()
  subjectId: string;
  @IsString()
  coCode: string;
  @IsString()
  poCode: string;
  @IsOptional()
  @IsNumber()
  mappedLevel?: number;
}

export class UpsertBatchProgressionRuleDto {
  @IsOptional()
  @IsUUID()
  branchId?: string;
  @IsOptional()
  @IsUUID()
  departmentId?: string;
  @IsOptional()
  @IsIn(['FIRST', 'SECOND', 'THIRD', 'FINAL'])
  studyYear?: 'FIRST' | 'SECOND' | 'THIRD' | 'FINAL';
  @IsOptional()
  @IsInt()
  @Min(0)
  maxBacklogsAllowed?: number;
  @IsOptional()
  @IsNumber()
  minSgpaRequired?: number;
  @IsOptional()
  @IsNumber()
  attendanceThreshold?: number;
  @IsOptional()
  @IsBoolean()
  atktAllowed?: boolean;
}

export class EvaluateProgressionDto {
  @IsUUID()
  studentId: string;
  @IsOptional()
  @IsUUID()
  semesterId?: string;
}

export class ShareSubjectDto {
  @IsUUID()
  subjectId: string;
  @IsUUID()
  ownerDepartmentId: string;
  @IsUUID()
  consumerDepartmentId: string;
  @IsOptional()
  @IsUUID()
  sectionId?: string;
}

export class CreateSyllabusCoverageDto {
  @IsUUID()
  sectionId: string;
  @IsUUID()
  subjectId: string;
  @IsOptional()
  @IsUUID()
  facultyMasterId?: string;
  @IsString()
  topic: string;
  @IsDateString()
  coveredOn: string;
  @IsNumber()
  completionPercent: number;
  @IsOptional()
  @IsString()
  remarks?: string;
}

export class CreateLecturePlanDto {
  @IsUUID()
  subjectId: string;
  @IsOptional()
  @IsUUID()
  sectionId?: string;
  @IsOptional()
  @IsUUID()
  facultyMasterId?: string;
  @IsString()
  unitName: string;
  @IsOptional()
  @IsNumber()
  plannedHours?: number;
  @IsOptional()
  @IsString()
  documentUrl?: string;
}
