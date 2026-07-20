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
exports.StudentsEnhancedController = void 0;
const common_1 = require('@nestjs/common');
const jwt_auth_guard_1 = require('@/common/guards/jwt-auth.guard');
const roles_guard_1 = require('@/common/guards/roles.guard');
const permission_guard_1 = require('@/common/guards/permission.guard');
const roles_decorator_1 = require('@/common/decorators/roles.decorator');
const company_id_decorator_1 = require('@/common/decorators/company-id.decorator');
const students_enhanced_service_1 = require('@/modules/students/services/students-enhanced.service');
let StudentsEnhancedController = class StudentsEnhancedController {
  constructor(studentsEnhancedService) {
    this.studentsEnhancedService = studentsEnhancedService;
  }
  async getFilteredStudents(
    companyId,
    req,
    search,
    department,
    section,
    studyYear,
    admissionRoute,
    status,
    admissionYear,
    skip,
    take,
  ) {
    const { data, total } =
      await this.studentsEnhancedService.getStudentsFiltered(
        companyId,
        {
          search,
          department,
          section,
          studyYear,
          admissionRoute,
          status,
          admissionYear: admissionYear ? Number(admissionYear) : undefined,
          skip: skip ? Number(skip) : 0,
          take: take ? Number(take) : 10,
        },
        {
          userId: req.user?.id,
          roles: req.user?.roles || [],
        },
      );
    return {
      data,
      meta: {
        total,
        skip: skip ? Number(skip) : 0,
        take: take ? Number(take) : 10,
      },
    };
  }
  async getStudentsDashboard(companyId) {
    return this.studentsEnhancedService.getStudentsDashboard(companyId);
  }
  async getFilterOptions(companyId, req, departmentId) {
    const access = {
      userId: req.user?.id,
      roles: req.user?.roles || [],
    };
    const [departments, sections] = await Promise.all([
      this.studentsEnhancedService.getDepartmentOptions(companyId, access),
      this.studentsEnhancedService.getSectionOptions(
        companyId,
        departmentId,
        access,
      ),
    ]);
    const allStudents = await this.studentsEnhancedService.getStudentsFiltered(
      companyId || '',
      { take: 1000 },
      access,
    );
    const years = new Set();
    allStudents.data.forEach((s) => {
      years.add(new Date(s.admissionDate).getFullYear());
    });
    return {
      data: {
        departments,
        sections,
        admissionYears: Array.from(years).sort().reverse(),
      },
    };
  }
  async getStudentQuickStats(studentId, companyId, req) {
    return this.studentsEnhancedService.getStudentQuickStats(
      studentId,
      companyId,
      {
        userId: req.user?.id,
        roles: req.user?.roles || [],
      },
    );
  }
};
exports.StudentsEnhancedController = StudentsEnhancedController;
__decorate(
  [
    (0, common_1.Get)('list'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Query)('search')),
    __param(3, (0, common_1.Query)('department')),
    __param(4, (0, common_1.Query)('section')),
    __param(5, (0, common_1.Query)('studyYear')),
    __param(6, (0, common_1.Query)('admissionRoute')),
    __param(7, (0, common_1.Query)('status')),
    __param(8, (0, common_1.Query)('admissionYear')),
    __param(9, (0, common_1.Query)('skip')),
    __param(10, (0, common_1.Query)('take')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      Object,
      String,
      String,
      String,
      String,
      String,
      String,
      Number,
      Number,
      Number,
    ]),
    __metadata('design:returntype', Promise),
  ],
  StudentsEnhancedController.prototype,
  'getFilteredStudents',
  null,
);
__decorate(
  [
    (0, common_1.Get)('dashboard'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String]),
    __metadata('design:returntype', Promise),
  ],
  StudentsEnhancedController.prototype,
  'getStudentsDashboard',
  null,
);
__decorate(
  [
    (0, common_1.Get)('filter-options'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Query)('department')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, Object, String]),
    __metadata('design:returntype', Promise),
  ],
  StudentsEnhancedController.prototype,
  'getFilterOptions',
  null,
);
__decorate(
  [
    (0, common_1.Get)(':id/quick-stats'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY', 'STUDENT'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, common_1.Req)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, Object]),
    __metadata('design:returntype', Promise),
  ],
  StudentsEnhancedController.prototype,
  'getStudentQuickStats',
  null,
);
exports.StudentsEnhancedController = StudentsEnhancedController = __decorate(
  [
    (0, common_1.Controller)('students/enhanced'),
    (0, common_1.UseGuards)(
      jwt_auth_guard_1.JwtAuthGuard,
      roles_guard_1.RolesGuard,
      permission_guard_1.PermissionGuard,
    ),
    __metadata('design:paramtypes', [
      students_enhanced_service_1.StudentsEnhancedService,
    ]),
  ],
  StudentsEnhancedController,
);
//# sourceMappingURL=students-enhanced.controller.js.map
