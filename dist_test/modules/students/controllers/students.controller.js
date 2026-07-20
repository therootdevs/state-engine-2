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
exports.StudentsController = void 0;
const common_1 = require('@nestjs/common');
const jwt_auth_guard_1 = require('@/common/guards/jwt-auth.guard');
const roles_guard_1 = require('@/common/guards/roles.guard');
const roles_decorator_1 = require('@/common/decorators/roles.decorator');
const company_id_decorator_1 = require('@/common/decorators/company-id.decorator');
const user_id_decorator_1 = require('@/common/decorators/user-id.decorator');
const students_service_1 = require('@/modules/students/services/students.service');
const student_dto_1 = require('@/modules/students/dtos/student.dto');
let StudentsController = class StudentsController {
  constructor(studentsService) {
    this.studentsService = studentsService;
  }
  async getMyStudentProfile(companyId, userId) {
    return this.studentsService.getStudentByUserId(userId, companyId);
  }
  async createStudent(companyId, createStudentDto) {
    return this.studentsService.createStudent(companyId, createStudentDto);
  }
  async getAllStudents(
    companyId,
    skip = 0,
    take = 10,
    search,
    sectionId,
    departmentId,
    studyYear,
    admissionRoute,
    isActive,
  ) {
    const students = await this.studentsService.getStudentsForCompany(
      companyId,
      Number(skip),
      Number(take),
      search,
      {
        sectionId,
        departmentId,
        studyYear,
        admissionRoute,
        isActive,
      },
    );
    const count = await this.studentsService.getStudentsCountForCompany(
      companyId,
      search,
      {
        sectionId,
        departmentId,
        studyYear,
        admissionRoute,
        isActive,
      },
    );
    return {
      data: students,
      pagination: {
        total: count,
        skip: Number(skip),
        take: Number(take),
      },
    };
  }
  async getInactiveStudents(companyId, skip = 0, take = 10) {
    return this.studentsService.getDeletedStudents(
      companyId,
      Number(skip),
      Number(take),
    );
  }
  async getStudent(studentId, companyId) {
    return this.studentsService.getStudent(studentId, companyId);
  }
  async updateStudent(studentId, companyId, updateStudentDto) {
    return this.studentsService.updateStudent(
      studentId,
      companyId,
      updateStudentDto,
    );
  }
  async linkParent(studentId, companyId, linkParentDto) {
    return this.studentsService.linkParent(
      studentId,
      linkParentDto.parentId,
      companyId,
    );
  }
  async unlinkParent(studentId, parentId, companyId) {
    return this.studentsService.unlinkParent(studentId, parentId, companyId);
  }
  async enrollStudent(studentId, companyId, body) {
    return this.studentsService.enrollStudent(
      studentId,
      body.sectionId,
      companyId,
    );
  }
  async getEnrollments(studentId, companyId) {
    return this.studentsService.getStudentEnrollments(studentId, companyId);
  }
  async deleteStudent(studentId, companyId, userId) {
    return this.studentsService.deleteStudent(studentId, companyId, userId);
  }
  async restoreStudent(studentId, companyId) {
    return this.studentsService.restoreStudent(studentId, companyId);
  }
  async getDeletedStudents(companyId, skip = 0, take = 10) {
    return this.studentsService.getDeletedStudents(
      companyId,
      Number(skip),
      Number(take),
    );
  }
  async getStudentProfile(studentId, companyId) {
    return this.studentsService.getStudentProfilePage(studentId, companyId);
  }
  async getAttendanceStats(studentId, companyId) {
    return this.studentsService.getStudentAttendanceStats(studentId, companyId);
  }
  async getFeeStatus(studentId, companyId) {
    return this.studentsService.getStudentFeeStatus(studentId, companyId);
  }
};
exports.StudentsController = StudentsController;
__decorate(
  [
    (0, common_1.Get)('me'),
    (0, roles_decorator_1.Roles)('STUDENT'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, user_id_decorator_1.GetUserId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  StudentsController.prototype,
  'getMyStudentProfile',
  null,
);
__decorate(
  [
    (0, common_1.Post)(),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, student_dto_1.CreateStudentDto]),
    __metadata('design:returntype', Promise),
  ],
  StudentsController.prototype,
  'createStudent',
  null,
);
__decorate(
  [
    (0, common_1.Get)(),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Query)('skip')),
    __param(2, (0, common_1.Query)('take')),
    __param(3, (0, common_1.Query)('search')),
    __param(4, (0, common_1.Query)('sectionId')),
    __param(5, (0, common_1.Query)('departmentId')),
    __param(6, (0, common_1.Query)('studyYear')),
    __param(7, (0, common_1.Query)('admissionRoute')),
    __param(8, (0, common_1.Query)('isActive')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      Object,
      Object,
      String,
      String,
      String,
      String,
      String,
      String,
    ]),
    __metadata('design:returntype', Promise),
  ],
  StudentsController.prototype,
  'getAllStudents',
  null,
);
__decorate(
  [
    (0, common_1.Get)('inactive'),
    (0, roles_decorator_1.Roles)('ADMIN'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Query)('skip')),
    __param(2, (0, common_1.Query)('take')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, Object, Object]),
    __metadata('design:returntype', Promise),
  ],
  StudentsController.prototype,
  'getInactiveStudents',
  null,
);
__decorate(
  [
    (0, common_1.Get)(':id'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY', 'STUDENT'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  StudentsController.prototype,
  'getStudent',
  null,
);
__decorate(
  [
    (0, common_1.Put)(':id'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      student_dto_1.UpdateStudentDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  StudentsController.prototype,
  'updateStudent',
  null,
);
__decorate(
  [
    (0, common_1.Post)(':id/parents'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      student_dto_1.LinkParentDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  StudentsController.prototype,
  'linkParent',
  null,
);
__decorate(
  [
    (0, common_1.Delete)(':id/parents/:parentId'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Param)('parentId')),
    __param(2, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, String]),
    __metadata('design:returntype', Promise),
  ],
  StudentsController.prototype,
  'unlinkParent',
  null,
);
__decorate(
  [
    (0, common_1.Post)(':id/enrollments'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, Object]),
    __metadata('design:returntype', Promise),
  ],
  StudentsController.prototype,
  'enrollStudent',
  null,
);
__decorate(
  [
    (0, common_1.Get)(':id/enrollments'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY', 'STUDENT'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  StudentsController.prototype,
  'getEnrollments',
  null,
);
__decorate(
  [
    (0, common_1.Delete)(':id'),
    (0, roles_decorator_1.Roles)('ADMIN'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, user_id_decorator_1.GetUserId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, String]),
    __metadata('design:returntype', Promise),
  ],
  StudentsController.prototype,
  'deleteStudent',
  null,
);
__decorate(
  [
    (0, common_1.Put)(':id/restore'),
    (0, roles_decorator_1.Roles)('ADMIN'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  StudentsController.prototype,
  'restoreStudent',
  null,
);
__decorate(
  [
    (0, common_1.Get)('deleted'),
    (0, roles_decorator_1.Roles)('ADMIN'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Query)('skip')),
    __param(2, (0, common_1.Query)('take')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, Object, Object]),
    __metadata('design:returntype', Promise),
  ],
  StudentsController.prototype,
  'getDeletedStudents',
  null,
);
__decorate(
  [
    (0, common_1.Get)(':id/profile'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY', 'STUDENT'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  StudentsController.prototype,
  'getStudentProfile',
  null,
);
__decorate(
  [
    (0, common_1.Get)(':id/attendance-stats'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY', 'STUDENT'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  StudentsController.prototype,
  'getAttendanceStats',
  null,
);
__decorate(
  [
    (0, common_1.Get)(':id/fee-status'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY', 'STUDENT'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  StudentsController.prototype,
  'getFeeStatus',
  null,
);
exports.StudentsController = StudentsController = __decorate(
  [
    (0, common_1.Controller)('students'),
    (0, common_1.UseGuards)(
      jwt_auth_guard_1.JwtAuthGuard,
      roles_guard_1.RolesGuard,
    ),
    __metadata('design:paramtypes', [students_service_1.StudentsService]),
  ],
  StudentsController,
);
//# sourceMappingURL=students.controller.js.map
