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
var __param =
  (this && this.__param) ||
  function (paramIndex, decorator) {
    return function (target, key) {
      decorator(target, key, paramIndex);
    };
  };
Object.defineProperty(exports, '__esModule', { value: true });
exports.AcademicsController = void 0;
const common_1 = require('@nestjs/common');
const jwt_auth_guard_1 = require('@/common/guards/jwt-auth.guard');
const roles_guard_1 = require('@/common/guards/roles.guard');
const roles_decorator_1 = require('@/common/decorators/roles.decorator');
const company_id_decorator_1 = require('@/common/decorators/company-id.decorator');
const user_id_decorator_1 = require('@/common/decorators/user-id.decorator');
const academics_service_1 = require('@/modules/academics/services/academics.service');
const academics_dto_1 = require('@/modules/academics/dtos/academics.dto');
let AcademicsController = class AcademicsController {
  constructor(academicsService) {
    this.academicsService = academicsService;
  }
  async createAcademicYear(companyId, dto) {
    return this.academicsService.createAcademicYear(companyId, dto);
  }
  async listAcademicYears(companyId) {
    return this.academicsService.listAcademicYears(companyId);
  }
  async updateAcademicYear(academicYearId, companyId, dto) {
    return this.academicsService.updateAcademicYear(
      academicYearId,
      companyId,
      dto,
    );
  }
  async createSemester(companyId, dto) {
    return this.academicsService.createSemester(companyId, dto);
  }
  async listSemesters(companyId, academicYearId) {
    return this.academicsService.listSemesters(companyId, academicYearId);
  }
  async updateSemester(semesterId, companyId, dto) {
    return this.academicsService.updateSemester(semesterId, companyId, dto);
  }
  async createAcademicSession(companyId, userId, dto) {
    return this.academicsService.createAcademicSession(companyId, dto, userId);
  }
  async listAcademicSessions(companyId) {
    return this.academicsService.listAcademicSessions(companyId);
  }
  async updateSessionLocks(sessionId, companyId, userId, dto) {
    return this.academicsService.updateAcademicSessionLocks(
      sessionId,
      companyId,
      dto,
      userId,
    );
  }
  async createFacultyMaster(companyId, userId, dto) {
    return this.academicsService.createFacultyMaster(companyId, dto, userId);
  }
  async listFacultyMaster(companyId) {
    return this.academicsService.listFacultyMaster(companyId);
  }
  async createRoomMaster(companyId, userId, dto) {
    return this.academicsService.createRoomMaster(companyId, dto, userId);
  }
  async listRoomMaster(companyId) {
    return this.academicsService.listRoomMaster(companyId);
  }
  async createSubjectFacultyAssignment(companyId, userId, dto) {
    return this.academicsService.createSubjectFacultyAssignment(
      companyId,
      dto,
      userId,
    );
  }
  async listSubjectFacultyAssignments(companyId, query) {
    return this.academicsService.listSubjectFacultyAssignments(
      companyId,
      query,
    );
  }
  async deleteSubjectFacultyAssignment(assignmentId, companyId, userId) {
    return this.academicsService.deleteSubjectFacultyAssignment(
      assignmentId,
      companyId,
      userId,
    );
  }
  async addSubjectPrerequisite(companyId, userId, dto) {
    return this.academicsService.addSubjectPrerequisite(companyId, dto, userId);
  }
  async getSubjectPrerequisites(subjectId, companyId) {
    return this.academicsService.getSubjectPrerequisites(subjectId, companyId);
  }
  async createSubject(companyId, createSubjectDto) {
    return this.academicsService.createSubject(companyId, createSubjectDto);
  }
  async getAllSubjects(companyId, skip = 0, take = 10) {
    const subjects = await this.academicsService.getSubjectsForCompany(
      companyId,
      Number(skip),
      Number(take),
    );
    const count =
      await this.academicsService.getSubjectsCountForCompany(companyId);
    return {
      data: subjects,
      pagination: {
        total: count,
        skip: Number(skip),
        take: Number(take),
      },
    };
  }
  async getSubject(subjectId, companyId) {
    return this.academicsService.getSubject(subjectId, companyId);
  }
  async updateSubject(subjectId, companyId, updateSubjectDto) {
    return this.academicsService.updateSubject(
      subjectId,
      companyId,
      updateSubjectDto,
    );
  }
  async deleteSubject(subjectId, companyId, userId) {
    return this.academicsService.deleteSubject(subjectId, companyId, userId);
  }
  async createCurriculum(companyId, createCurriculumDto) {
    return this.academicsService.createCurriculum(
      companyId,
      createCurriculumDto,
    );
  }
  async getAllCurriculums(companyId, skip = 0, take = 10) {
    const curriculums = await this.academicsService.getCurriculumsForCompany(
      companyId,
      Number(skip),
      Number(take),
    );
    const count =
      await this.academicsService.getCurriculumsCountForCompany(companyId);
    return {
      data: curriculums,
      pagination: {
        total: count,
        skip: Number(skip),
        take: Number(take),
      },
    };
  }
  async getCurriculum(curriculumId, companyId) {
    return this.academicsService.getCurriculum(curriculumId, companyId);
  }
  async updateCurriculum(curriculumId, companyId, updateCurriculumDto) {
    return this.academicsService.updateCurriculum(
      curriculumId,
      companyId,
      updateCurriculumDto,
    );
  }
  async addCurriculumItem(curriculumId, companyId, addCurriculumItemDto) {
    return this.academicsService.addCurriculumItem(
      curriculumId,
      companyId,
      addCurriculumItemDto,
    );
  }
  async deleteCurriculum(curriculumId, companyId) {
    return this.academicsService.deleteCurriculum(curriculumId, companyId);
  }
  async createSection(companyId, createSectionDto) {
    return this.academicsService.createSection(companyId, createSectionDto);
  }
  async getAllSections(companyId, skip = 0, take = 10) {
    const sections = await this.academicsService.getSectionsForCompany(
      companyId,
      Number(skip),
      Number(take),
    );
    const count =
      await this.academicsService.getSectionsCountForCompany(companyId);
    return {
      data: sections,
      pagination: {
        total: count,
        skip: Number(skip),
        take: Number(take),
      },
    };
  }
  async getSection(sectionId, companyId) {
    return this.academicsService.getSection(sectionId, companyId);
  }
  async updateSection(sectionId, companyId, updateSectionDto) {
    return this.academicsService.updateSection(
      sectionId,
      companyId,
      updateSectionDto,
    );
  }
  async getSectionSubjects(sectionId, companyId) {
    return this.academicsService.getSectionSubjects(sectionId, companyId);
  }
  async assignSectionSubjects(sectionId, companyId, assignSectionSubjectsDto) {
    return this.academicsService.assignSubjectsToSection(
      sectionId,
      companyId,
      assignSectionSubjectsDto,
    );
  }
  async deleteSection(sectionId, companyId, userId) {
    return this.academicsService.deleteSection(sectionId, companyId, userId);
  }
  async createDepartment(companyId, userId, createDepartmentDto) {
    return this.academicsService.createDepartment(
      companyId,
      createDepartmentDto.branchId,
      userId,
      createDepartmentDto,
    );
  }
  async getAllDepartments(companyId, skip = 0, take = 10) {
    const departments = await this.academicsService.getDepartmentsForCompany(
      companyId,
      Number(skip),
      Number(take),
    );
    const count =
      await this.academicsService.getDepartmentsCountForCompany(companyId);
    return {
      data: departments,
      pagination: {
        total: count,
        skip: Number(skip),
        take: Number(take),
      },
    };
  }
  async getDepartment(departmentId, companyId) {
    return this.academicsService.getDepartment(departmentId, companyId);
  }
  async updateDepartment(departmentId, companyId, userId, updateDepartmentDto) {
    return this.academicsService.updateDepartment(
      departmentId,
      companyId,
      userId,
      updateDepartmentDto,
    );
  }
  async deleteDepartment(departmentId, companyId, userId) {
    return this.academicsService.deleteDepartment(
      departmentId,
      companyId,
      userId,
    );
  }
  async createBranch(companyId, userId, createBranchDto) {
    return this.academicsService.createBranch(
      companyId,
      userId,
      createBranchDto,
    );
  }
  async getAllBranches(companyId, skip = 0, take = 10) {
    const branches = await this.academicsService.getBranchesForCompany(
      companyId,
      Number(skip),
      Number(take),
    );
    const count =
      await this.academicsService.getBranchesCountForCompany(companyId);
    return {
      data: branches,
      pagination: {
        total: count,
        skip: Number(skip),
        take: Number(take),
      },
    };
  }
  async getBranch(branchId, companyId) {
    return this.academicsService.getBranch(branchId, companyId);
  }
  async updateBranch(branchId, companyId, userId, updateBranchDto) {
    return this.academicsService.updateBranch(
      branchId,
      companyId,
      userId,
      updateBranchDto,
    );
  }
  async deleteBranch(branchId, companyId, userId) {
    return this.academicsService.deleteBranch(branchId, companyId, userId);
  }
};
exports.AcademicsController = AcademicsController;
__decorate(
  [
    (0, common_1.Post)('academic-years'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      academics_dto_1.CreateAcademicYearDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'createAcademicYear',
  null,
);
__decorate(
  [
    (0, common_1.Get)('academic-years'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'listAcademicYears',
  null,
);
__decorate(
  [
    (0, common_1.Put)('academic-years/:id'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      academics_dto_1.UpdateAcademicYearDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'updateAcademicYear',
  null,
);
__decorate(
  [
    (0, common_1.Post)('semesters'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      academics_dto_1.CreateSemesterDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'createSemester',
  null,
);
__decorate(
  [
    (0, common_1.Get)('semesters'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Query)('academicYearId')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'listSemesters',
  null,
);
__decorate(
  [
    (0, common_1.Put)('semesters/:id'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      academics_dto_1.UpdateSemesterDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'updateSemester',
  null,
);
__decorate(
  [
    (0, common_1.Post)('sessions'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, user_id_decorator_1.GetUserId)()),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      academics_dto_1.CreateAcademicSessionDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'createAcademicSession',
  null,
);
__decorate(
  [
    (0, common_1.Get)('sessions'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'listAcademicSessions',
  null,
);
__decorate(
  [
    (0, common_1.Put)('sessions/:id/locks'),
    (0, roles_decorator_1.Roles)('ADMIN'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, user_id_decorator_1.GetUserId)()),
    __param(3, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      String,
      academics_dto_1.UpdateAcademicSessionLockDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'updateSessionLocks',
  null,
);
__decorate(
  [
    (0, common_1.Post)('resources/faculty'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, user_id_decorator_1.GetUserId)()),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      academics_dto_1.CreateFacultyMasterDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'createFacultyMaster',
  null,
);
__decorate(
  [
    (0, common_1.Get)('resources/faculty'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'listFacultyMaster',
  null,
);
__decorate(
  [
    (0, common_1.Post)('resources/rooms'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, user_id_decorator_1.GetUserId)()),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      academics_dto_1.CreateRoomMasterDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'createRoomMaster',
  null,
);
__decorate(
  [
    (0, common_1.Get)('resources/rooms'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'listRoomMaster',
  null,
);
__decorate(
  [
    (0, common_1.Post)('resources/subject-faculty-assignments'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, user_id_decorator_1.GetUserId)()),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      academics_dto_1.CreateSubjectFacultyAssignmentDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'createSubjectFacultyAssignment',
  null,
);
__decorate(
  [
    (0, common_1.Get)('resources/subject-faculty-assignments'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Query)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      academics_dto_1.ListSubjectFacultyAssignmentsQueryDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'listSubjectFacultyAssignments',
  null,
);
__decorate(
  [
    (0, common_1.Delete)('resources/subject-faculty-assignments/:id'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, user_id_decorator_1.GetUserId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, String]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'deleteSubjectFacultyAssignment',
  null,
);
__decorate(
  [
    (0, common_1.Post)('subjects/prerequisites'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, user_id_decorator_1.GetUserId)()),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      academics_dto_1.AddSubjectPrerequisiteDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'addSubjectPrerequisite',
  null,
);
__decorate(
  [
    (0, common_1.Get)('subjects/:id/prerequisites'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'getSubjectPrerequisites',
  null,
);
__decorate(
  [
    (0, common_1.Post)('subjects'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, academics_dto_1.CreateSubjectDto]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'createSubject',
  null,
);
__decorate(
  [
    (0, common_1.Get)('subjects'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY', 'STUDENT'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Query)('skip')),
    __param(2, (0, common_1.Query)('take')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, Object, Object]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'getAllSubjects',
  null,
);
__decorate(
  [
    (0, common_1.Get)('subjects/:id'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY', 'STUDENT'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'getSubject',
  null,
);
__decorate(
  [
    (0, common_1.Put)('subjects/:id'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      academics_dto_1.UpdateSubjectDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'updateSubject',
  null,
);
__decorate(
  [
    (0, common_1.Delete)('subjects/:id'),
    (0, roles_decorator_1.Roles)('ADMIN'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, user_id_decorator_1.GetUserId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, String]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'deleteSubject',
  null,
);
__decorate(
  [
    (0, common_1.Post)('curriculums'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      academics_dto_1.CreateCurriculumDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'createCurriculum',
  null,
);
__decorate(
  [
    (0, common_1.Get)('curriculums'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Query)('skip')),
    __param(2, (0, common_1.Query)('take')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, Object, Object]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'getAllCurriculums',
  null,
);
__decorate(
  [
    (0, common_1.Get)('curriculums/:id'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'getCurriculum',
  null,
);
__decorate(
  [
    (0, common_1.Put)('curriculums/:id'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      academics_dto_1.UpdateCurriculumDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'updateCurriculum',
  null,
);
__decorate(
  [
    (0, common_1.Post)('curriculums/:id/items'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      academics_dto_1.AddCurriculumItemDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'addCurriculumItem',
  null,
);
__decorate(
  [
    (0, common_1.Delete)('curriculums/:id'),
    (0, roles_decorator_1.Roles)('ADMIN'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'deleteCurriculum',
  null,
);
__decorate(
  [
    (0, common_1.Post)('sections'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, academics_dto_1.CreateSectionDto]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'createSection',
  null,
);
__decorate(
  [
    (0, common_1.Get)('sections'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY', 'STUDENT'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Query)('skip')),
    __param(2, (0, common_1.Query)('take')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, Object, Object]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'getAllSections',
  null,
);
__decorate(
  [
    (0, common_1.Get)('sections/:id'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY', 'STUDENT'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'getSection',
  null,
);
__decorate(
  [
    (0, common_1.Put)('sections/:id'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      academics_dto_1.UpdateSectionDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'updateSection',
  null,
);
__decorate(
  [
    (0, common_1.Get)('sections/:id/subjects'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY', 'STUDENT'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'getSectionSubjects',
  null,
);
__decorate(
  [
    (0, common_1.Post)('sections/:id/subjects'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      academics_dto_1.AssignSectionSubjectsDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'assignSectionSubjects',
  null,
);
__decorate(
  [
    (0, common_1.Delete)('sections/:id'),
    (0, roles_decorator_1.Roles)('ADMIN'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, user_id_decorator_1.GetUserId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, String]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'deleteSection',
  null,
);
__decorate(
  [
    (0, common_1.Post)('departments'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, user_id_decorator_1.GetUserId)()),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      academics_dto_1.CreateDepartmentDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'createDepartment',
  null,
);
__decorate(
  [
    (0, common_1.Get)('departments'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY', 'STUDENT'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Query)('skip')),
    __param(2, (0, common_1.Query)('take')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, Object, Object]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'getAllDepartments',
  null,
);
__decorate(
  [
    (0, common_1.Get)('departments/:id'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY', 'STUDENT'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'getDepartment',
  null,
);
__decorate(
  [
    (0, common_1.Put)('departments/:id'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, user_id_decorator_1.GetUserId)()),
    __param(3, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      String,
      academics_dto_1.UpdateDepartmentDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'updateDepartment',
  null,
);
__decorate(
  [
    (0, common_1.Delete)('departments/:id'),
    (0, roles_decorator_1.Roles)('ADMIN'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, user_id_decorator_1.GetUserId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, String]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'deleteDepartment',
  null,
);
__decorate(
  [
    (0, common_1.Post)('branches'),
    (0, roles_decorator_1.Roles)('ADMIN'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, user_id_decorator_1.GetUserId)()),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      academics_dto_1.CreateBranchDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'createBranch',
  null,
);
__decorate(
  [
    (0, common_1.Get)('branches'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY', 'STUDENT'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Query)('skip')),
    __param(2, (0, common_1.Query)('take')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, Object, Object]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'getAllBranches',
  null,
);
__decorate(
  [
    (0, common_1.Get)('branches/:id'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY', 'STUDENT'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'getBranch',
  null,
);
__decorate(
  [
    (0, common_1.Put)('branches/:id'),
    (0, roles_decorator_1.Roles)('ADMIN'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, user_id_decorator_1.GetUserId)()),
    __param(3, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      String,
      academics_dto_1.UpdateBranchDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'updateBranch',
  null,
);
__decorate(
  [
    (0, common_1.Delete)('branches/:id'),
    (0, roles_decorator_1.Roles)('ADMIN'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, user_id_decorator_1.GetUserId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, String]),
    __metadata('design:returntype', Promise),
  ],
  AcademicsController.prototype,
  'deleteBranch',
  null,
);
exports.AcademicsController = AcademicsController = __decorate(
  [
    (0, common_1.Controller)('academics'),
    (0, common_1.UseGuards)(
      jwt_auth_guard_1.JwtAuthGuard,
      roles_guard_1.RolesGuard,
    ),
    __metadata('design:paramtypes', [academics_service_1.AcademicsService]),
  ],
  AcademicsController,
);
//# sourceMappingURL=academics.controller.js.map
