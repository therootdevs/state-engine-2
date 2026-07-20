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
exports.StudentProfileController = void 0;
const common_1 = require('@nestjs/common');
const jwt_auth_guard_1 = require('@/common/guards/jwt-auth.guard');
const roles_guard_1 = require('@/common/guards/roles.guard');
const roles_decorator_1 = require('@/common/decorators/roles.decorator');
const company_id_decorator_1 = require('@/common/decorators/company-id.decorator');
const student_profile_service_1 = require('@/modules/students/services/student-profile.service');
let StudentProfileController = class StudentProfileController {
  constructor(studentProfileService) {
    this.studentProfileService = studentProfileService;
  }
  async getStudentProfile(studentId, companyId) {
    return this.studentProfileService.getStudentProfile(studentId, companyId);
  }
  async getAttendanceStats(studentId, companyId) {
    return this.studentProfileService.getAttendanceStatsOnly(
      studentId,
      companyId,
    );
  }
  async getFeeStatus(studentId, companyId) {
    return this.studentProfileService.getFeeStatusOnly(studentId, companyId);
  }
};
exports.StudentProfileController = StudentProfileController;
__decorate(
  [
    (0, common_1.Get)('/'),
    (0, roles_decorator_1.Roles)(
      'ADMIN',
      'HOD',
      'FACULTY',
      'STUDENT',
      'PARENT',
    ),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  StudentProfileController.prototype,
  'getStudentProfile',
  null,
);
__decorate(
  [
    (0, common_1.Get)('/attendance-stats'),
    (0, roles_decorator_1.Roles)(
      'ADMIN',
      'HOD',
      'FACULTY',
      'STUDENT',
      'PARENT',
    ),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  StudentProfileController.prototype,
  'getAttendanceStats',
  null,
);
__decorate(
  [
    (0, common_1.Get)('/fee-status'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'STUDENT', 'PARENT'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  StudentProfileController.prototype,
  'getFeeStatus',
  null,
);
exports.StudentProfileController = StudentProfileController = __decorate(
  [
    (0, common_1.Controller)('students/:id/profile'),
    (0, common_1.UseGuards)(
      jwt_auth_guard_1.JwtAuthGuard,
      roles_guard_1.RolesGuard,
    ),
    __metadata('design:paramtypes', [
      student_profile_service_1.StudentProfileService,
    ]),
  ],
  StudentProfileController,
);
//# sourceMappingURL=student-profile.controller.js.map
