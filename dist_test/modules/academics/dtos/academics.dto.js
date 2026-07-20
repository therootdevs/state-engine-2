'use strict';
var __decorate =
  (this && this.__decorate) ||
  function (decorators, target, key, desc) {
    var c = arguments.length,
      r =
        c < 3
          ? target
          : desc === null
            ? (desc = Object.getOwnPropertyDescriptor(target, key))
            : desc,
      d;
    if (typeof Reflect === 'object' && typeof Reflect.decorate === 'function')
      r = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i = decorators.length - 1; i >= 0; i--)
        if ((d = decorators[i]))
          r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return (c > 3 && r && Object.defineProperty(target, key, r), r);
  };
var __metadata =
  (this && this.__metadata) ||
  function (k, v) {
    if (typeof Reflect === 'object' && typeof Reflect.metadata === 'function')
      return Reflect.metadata(k, v);
  };
Object.defineProperty(exports, '__esModule', { value: true });
exports.ListSubjectFacultyAssignmentsQueryDto =
  exports.CreateSubjectFacultyAssignmentDto =
  exports.AddSubjectPrerequisiteDto =
  exports.CreateRoomMasterDto =
  exports.CreateFacultyMasterDto =
  exports.UpdateAcademicSessionLockDto =
  exports.UpdateSemesterDto =
  exports.CreateSemesterDto =
  exports.UpdateAcademicYearDto =
  exports.CreateAcademicYearDto =
  exports.CreateAcademicSessionDto =
  exports.UpdateBranchDto =
  exports.CreateBranchDto =
  exports.UpdateDepartmentDto =
  exports.CreateDepartmentDto =
  exports.AssignSectionSubjectsDto =
  exports.UpdateSectionDto =
  exports.CreateSectionDto =
  exports.AddCurriculumItemDto =
  exports.UpdateCurriculumDto =
  exports.CreateCurriculumDto =
  exports.UpdateSubjectDto =
  exports.CreateSubjectDto =
    void 0;
const class_validator_1 = require('class-validator');
class CreateSubjectDto {}
exports.CreateSubjectDto = CreateSubjectDto;
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateSubjectDto.prototype,
  'name',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateSubjectDto.prototype,
  'code',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata('design:type', Number),
  ],
  CreateSubjectDto.prototype,
  'credits',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateSubjectDto.prototype,
  'description',
  void 0,
);
class UpdateSubjectDto {}
exports.UpdateSubjectDto = UpdateSubjectDto;
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpdateSubjectDto.prototype,
  'name',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpdateSubjectDto.prototype,
  'code',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata('design:type', Number),
  ],
  UpdateSubjectDto.prototype,
  'credits',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpdateSubjectDto.prototype,
  'description',
  void 0,
);
class CreateCurriculumDto {}
exports.CreateCurriculumDto = CreateCurriculumDto;
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateCurriculumDto.prototype,
  'name',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateCurriculumDto.prototype,
  'code',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateCurriculumDto.prototype,
  'description',
  void 0,
);
class UpdateCurriculumDto {}
exports.UpdateCurriculumDto = UpdateCurriculumDto;
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpdateCurriculumDto.prototype,
  'name',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpdateCurriculumDto.prototype,
  'description',
  void 0,
);
class AddCurriculumItemDto {}
exports.AddCurriculumItemDto = AddCurriculumItemDto;
__decorate(
  [(0, class_validator_1.IsUUID)(), __metadata('design:type', String)],
  AddCurriculumItemDto.prototype,
  'subjectId',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsInt)(), __metadata('design:type', Number)],
  AddCurriculumItemDto.prototype,
  'semester',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata('design:type', Boolean),
  ],
  AddCurriculumItemDto.prototype,
  'isMandatory',
  void 0,
);
class CreateSectionDto {}
exports.CreateSectionDto = CreateSectionDto;
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateSectionDto.prototype,
  'name',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateSectionDto.prototype,
  'sectionCode',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsUUID)(), __metadata('design:type', String)],
  CreateSectionDto.prototype,
  'branchId',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsUUID)(), __metadata('design:type', String)],
  CreateSectionDto.prototype,
  'departmentId',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateSectionDto.prototype,
  'academicYear',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata('design:type', Number),
  ],
  CreateSectionDto.prototype,
  'capacity',
  void 0,
);
class UpdateSectionDto {}
exports.UpdateSectionDto = UpdateSectionDto;
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpdateSectionDto.prototype,
  'name',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata('design:type', Number),
  ],
  UpdateSectionDto.prototype,
  'capacity',
  void 0,
);
class AssignSectionSubjectsDto {}
exports.AssignSectionSubjectsDto = AssignSectionSubjectsDto;
__decorate(
  [
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ArrayUnique)(),
    (0, class_validator_1.IsUUID)('4', { each: true }),
    __metadata('design:type', Array),
  ],
  AssignSectionSubjectsDto.prototype,
  'subjectIds',
  void 0,
);
class CreateDepartmentDto {}
exports.CreateDepartmentDto = CreateDepartmentDto;
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateDepartmentDto.prototype,
  'name',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateDepartmentDto.prototype,
  'code',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsUUID)(), __metadata('design:type', String)],
  CreateDepartmentDto.prototype,
  'branchId',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateDepartmentDto.prototype,
  'head',
  void 0,
);
class UpdateDepartmentDto {}
exports.UpdateDepartmentDto = UpdateDepartmentDto;
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpdateDepartmentDto.prototype,
  'name',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpdateDepartmentDto.prototype,
  'code',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpdateDepartmentDto.prototype,
  'head',
  void 0,
);
class CreateBranchDto {}
exports.CreateBranchDto = CreateBranchDto;
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateBranchDto.prototype,
  'name',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateBranchDto.prototype,
  'code',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateBranchDto.prototype,
  'address',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateBranchDto.prototype,
  'phone',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateBranchDto.prototype,
  'email',
  void 0,
);
class UpdateBranchDto {}
exports.UpdateBranchDto = UpdateBranchDto;
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpdateBranchDto.prototype,
  'name',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpdateBranchDto.prototype,
  'code',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpdateBranchDto.prototype,
  'address',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpdateBranchDto.prototype,
  'phone',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpdateBranchDto.prototype,
  'email',
  void 0,
);
class CreateAcademicSessionDto {}
exports.CreateAcademicSessionDto = CreateAcademicSessionDto;
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata('design:type', String),
  ],
  CreateAcademicSessionDto.prototype,
  'academicYearId',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata('design:type', String),
  ],
  CreateAcademicSessionDto.prototype,
  'semesterId',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateAcademicSessionDto.prototype,
  'name',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateAcademicSessionDto.prototype,
  'code',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsDateString)(), __metadata('design:type', String)],
  CreateAcademicSessionDto.prototype,
  'startDate',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsDateString)(), __metadata('design:type', String)],
  CreateAcademicSessionDto.prototype,
  'endDate',
  void 0,
);
class CreateAcademicYearDto {}
exports.CreateAcademicYearDto = CreateAcademicYearDto;
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateAcademicYearDto.prototype,
  'name',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsDateString)(), __metadata('design:type', String)],
  CreateAcademicYearDto.prototype,
  'startDate',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsDateString)(), __metadata('design:type', String)],
  CreateAcademicYearDto.prototype,
  'endDate',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata('design:type', Boolean),
  ],
  CreateAcademicYearDto.prototype,
  'isActive',
  void 0,
);
class UpdateAcademicYearDto {}
exports.UpdateAcademicYearDto = UpdateAcademicYearDto;
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpdateAcademicYearDto.prototype,
  'name',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata('design:type', String),
  ],
  UpdateAcademicYearDto.prototype,
  'startDate',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata('design:type', String),
  ],
  UpdateAcademicYearDto.prototype,
  'endDate',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata('design:type', Boolean),
  ],
  UpdateAcademicYearDto.prototype,
  'isActive',
  void 0,
);
class CreateSemesterDto {}
exports.CreateSemesterDto = CreateSemesterDto;
__decorate(
  [(0, class_validator_1.IsUUID)(), __metadata('design:type', String)],
  CreateSemesterDto.prototype,
  'academicYearId',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsInt)(), __metadata('design:type', Number)],
  CreateSemesterDto.prototype,
  'number',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateSemesterDto.prototype,
  'name',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsDateString)(), __metadata('design:type', String)],
  CreateSemesterDto.prototype,
  'startDate',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsDateString)(), __metadata('design:type', String)],
  CreateSemesterDto.prototype,
  'endDate',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata('design:type', Boolean),
  ],
  CreateSemesterDto.prototype,
  'isActive',
  void 0,
);
class UpdateSemesterDto {}
exports.UpdateSemesterDto = UpdateSemesterDto;
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  UpdateSemesterDto.prototype,
  'name',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata('design:type', String),
  ],
  UpdateSemesterDto.prototype,
  'startDate',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata('design:type', String),
  ],
  UpdateSemesterDto.prototype,
  'endDate',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata('design:type', Boolean),
  ],
  UpdateSemesterDto.prototype,
  'isActive',
  void 0,
);
class UpdateAcademicSessionLockDto {}
exports.UpdateAcademicSessionLockDto = UpdateAcademicSessionLockDto;
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata('design:type', Boolean),
  ],
  UpdateAcademicSessionLockDto.prototype,
  'isFinanceLocked',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata('design:type', Boolean),
  ],
  UpdateAcademicSessionLockDto.prototype,
  'isAttendanceLocked',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata('design:type', Boolean),
  ],
  UpdateAcademicSessionLockDto.prototype,
  'isExamLocked',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(['DRAFT', 'ACTIVE', 'LOCKED', 'ARCHIVED']),
    __metadata('design:type', String),
  ],
  UpdateAcademicSessionLockDto.prototype,
  'status',
  void 0,
);
class CreateFacultyMasterDto {}
exports.CreateFacultyMasterDto = CreateFacultyMasterDto;
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateFacultyMasterDto.prototype,
  'code',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateFacultyMasterDto.prototype,
  'name',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata('design:type', String),
  ],
  CreateFacultyMasterDto.prototype,
  'employeeProfileId',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata('design:type', String),
  ],
  CreateFacultyMasterDto.prototype,
  'departmentId',
  void 0,
);
class CreateRoomMasterDto {}
exports.CreateRoomMasterDto = CreateRoomMasterDto;
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateRoomMasterDto.prototype,
  'code',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsString)(), __metadata('design:type', String)],
  CreateRoomMasterDto.prototype,
  'name',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateRoomMasterDto.prototype,
  'building',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata('design:type', String),
  ],
  CreateRoomMasterDto.prototype,
  'floor',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata('design:type', Number),
  ],
  CreateRoomMasterDto.prototype,
  'capacity',
  void 0,
);
class AddSubjectPrerequisiteDto {}
exports.AddSubjectPrerequisiteDto = AddSubjectPrerequisiteDto;
__decorate(
  [(0, class_validator_1.IsUUID)(), __metadata('design:type', String)],
  AddSubjectPrerequisiteDto.prototype,
  'subjectId',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsUUID)(), __metadata('design:type', String)],
  AddSubjectPrerequisiteDto.prototype,
  'prerequisiteSubjectId',
  void 0,
);
class CreateSubjectFacultyAssignmentDto {}
exports.CreateSubjectFacultyAssignmentDto = CreateSubjectFacultyAssignmentDto;
__decorate(
  [(0, class_validator_1.IsUUID)(), __metadata('design:type', String)],
  CreateSubjectFacultyAssignmentDto.prototype,
  'sectionId',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsUUID)(), __metadata('design:type', String)],
  CreateSubjectFacultyAssignmentDto.prototype,
  'subjectId',
  void 0,
);
__decorate(
  [(0, class_validator_1.IsUUID)(), __metadata('design:type', String)],
  CreateSubjectFacultyAssignmentDto.prototype,
  'facultyMasterId',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata('design:type', String),
  ],
  CreateSubjectFacultyAssignmentDto.prototype,
  'semesterId',
  void 0,
);
class ListSubjectFacultyAssignmentsQueryDto {}
exports.ListSubjectFacultyAssignmentsQueryDto =
  ListSubjectFacultyAssignmentsQueryDto;
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata('design:type', String),
  ],
  ListSubjectFacultyAssignmentsQueryDto.prototype,
  'sectionId',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata('design:type', String),
  ],
  ListSubjectFacultyAssignmentsQueryDto.prototype,
  'subjectId',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata('design:type', String),
  ],
  ListSubjectFacultyAssignmentsQueryDto.prototype,
  'facultyMasterId',
  void 0,
);
__decorate(
  [
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata('design:type', String),
  ],
  ListSubjectFacultyAssignmentsQueryDto.prototype,
  'semesterId',
  void 0,
);
//# sourceMappingURL=academics.dto.js.map
