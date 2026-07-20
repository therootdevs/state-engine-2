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
exports.AttendanceController = void 0;
const common_1 = require('@nestjs/common');
const jwt_auth_guard_1 = require('@/common/guards/jwt-auth.guard');
const roles_guard_1 = require('@/common/guards/roles.guard');
const permission_guard_1 = require('@/common/guards/permission.guard');
const roles_decorator_1 = require('@/common/decorators/roles.decorator');
const company_id_decorator_1 = require('@/common/decorators/company-id.decorator');
const user_id_decorator_1 = require('@/common/decorators/user-id.decorator');
const attendance_service_1 = require('@/modules/attendance/services/attendance.service');
const attendance_dto_1 = require('@/modules/attendance/dtos/attendance.dto');
let AttendanceController = class AttendanceController {
  constructor(attendanceService) {
    this.attendanceService = attendanceService;
  }
  async createAttendancePolicy(companyId, dto) {
    return this.attendanceService.createAttendancePolicy(companyId, dto);
  }
  async getAttendancePolicies(companyId) {
    return this.attendanceService.getAttendancePolicies(companyId);
  }
  async createCorrectionRequest(companyId, userId, dto) {
    return this.attendanceService.createCorrectionRequest(
      companyId,
      dto,
      userId,
    );
  }
  async listCorrectionRequests(companyId, status) {
    return this.attendanceService.listCorrectionRequests(companyId, status);
  }
  async reviewCorrectionRequest(id, companyId, userId, dto) {
    return this.attendanceService.reviewCorrectionRequest(
      id,
      companyId,
      dto,
      userId,
    );
  }
  async createSessionCanonical(companyId, createSessionDto) {
    return this.attendanceService.createSession(companyId, createSessionDto);
  }
  async createSession(companyId, createSessionDto) {
    return this.attendanceService.createSession(companyId, createSessionDto);
  }
  async getSessionsCanonical(
    companyId,
    userId,
    skip = 0,
    take = 10,
    studentId,
    date,
  ) {
    if (studentId === 'me') {
      return this.attendanceService.getCurrentStudentAttendanceOverview(
        companyId,
        userId,
      );
    }
    const sessions = await this.attendanceService.getSessionsForCompany(
      companyId,
      Number(skip),
      Number(take),
      date,
    );
    const count = await this.attendanceService.getSessionsCountForCompany(
      companyId,
      date,
    );
    return {
      data: sessions,
      pagination: {
        total: count,
        skip: Number(skip),
        take: Number(take),
      },
    };
  }
  async getSessions(companyId, skip = 0, take = 10, date) {
    const sessions = await this.attendanceService.getSessionsForCompany(
      companyId,
      Number(skip),
      Number(take),
      date,
    );
    const count = await this.attendanceService.getSessionsCountForCompany(
      companyId,
      date,
    );
    return {
      data: sessions,
      pagination: {
        total: count,
        skip: Number(skip),
        take: Number(take),
      },
    };
  }
  async getSessionCanonical(sessionId, companyId) {
    return this.attendanceService.getSession(sessionId, companyId);
  }
  async getSession(sessionId, companyId) {
    return this.attendanceService.getSession(sessionId, companyId);
  }
  async markAttendanceCanonical(sessionId, companyId, markAttendanceDto) {
    return this.attendanceService.markAttendance(
      sessionId,
      companyId,
      markAttendanceDto,
    );
  }
  async markAttendance(sessionId, companyId, markAttendanceDto) {
    return this.attendanceService.markAttendance(
      sessionId,
      companyId,
      markAttendanceDto,
    );
  }
  async markBulkAttendanceCanonical(
    sessionId,
    companyId,
    markBulkAttendanceDto,
  ) {
    return this.attendanceService.markBulkAttendance(
      sessionId,
      companyId,
      markBulkAttendanceDto,
    );
  }
  async markBulkAttendance(sessionId, companyId, markBulkAttendanceDto) {
    return this.attendanceService.markBulkAttendance(
      sessionId,
      companyId,
      markBulkAttendanceDto,
    );
  }
  async getStudentReport(studentId, companyId, fromDate, toDate) {
    return this.attendanceService.getStudentAttendanceReport(
      studentId,
      companyId,
      fromDate ? new Date(fromDate) : undefined,
      toDate ? new Date(toDate) : undefined,
    );
  }
  async getClassReport(sessionId, companyId) {
    return this.attendanceService.getClassAttendanceReport(
      sessionId,
      companyId,
    );
  }
  async deleteSession(sessionId, companyId) {
    return this.attendanceService.deleteSession(sessionId, companyId);
  }
};
exports.AttendanceController = AttendanceController;
__decorate(
  [
    (0, common_1.Post)('policies'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      attendance_dto_1.CreateAttendancePolicyDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  AttendanceController.prototype,
  'createAttendancePolicy',
  null,
);
__decorate(
  [
    (0, common_1.Get)('policies'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String]),
    __metadata('design:returntype', Promise),
  ],
  AttendanceController.prototype,
  'getAttendancePolicies',
  null,
);
__decorate(
  [
    (0, common_1.Post)('corrections'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY', 'STUDENT'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, user_id_decorator_1.GetUserId)()),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      attendance_dto_1.CreateAttendanceCorrectionRequestDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  AttendanceController.prototype,
  'createCorrectionRequest',
  null,
);
__decorate(
  [
    (0, common_1.Get)('corrections'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Query)('status')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  AttendanceController.prototype,
  'listCorrectionRequests',
  null,
);
__decorate(
  [
    (0, common_1.Post)('corrections/:id/review'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, user_id_decorator_1.GetUserId)()),
    __param(3, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      String,
      attendance_dto_1.ReviewAttendanceCorrectionRequestDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  AttendanceController.prototype,
  'reviewCorrectionRequest',
  null,
);
__decorate(
  [
    (0, common_1.Post)(),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      attendance_dto_1.CreateAttendanceSessionDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  AttendanceController.prototype,
  'createSessionCanonical',
  null,
);
__decorate(
  [
    (0, common_1.Post)('sessions'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      attendance_dto_1.CreateAttendanceSessionDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  AttendanceController.prototype,
  'createSession',
  null,
);
__decorate(
  [
    (0, common_1.Get)(),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY', 'STUDENT'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, user_id_decorator_1.GetUserId)()),
    __param(2, (0, common_1.Query)('skip')),
    __param(3, (0, common_1.Query)('take')),
    __param(4, (0, common_1.Query)('studentId')),
    __param(5, (0, common_1.Query)('date')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      Object,
      Object,
      String,
      String,
    ]),
    __metadata('design:returntype', Promise),
  ],
  AttendanceController.prototype,
  'getSessionsCanonical',
  null,
);
__decorate(
  [
    (0, common_1.Get)('sessions'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY', 'STUDENT'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Query)('skip')),
    __param(2, (0, common_1.Query)('take')),
    __param(3, (0, common_1.Query)('date')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, Object, Object, String]),
    __metadata('design:returntype', Promise),
  ],
  AttendanceController.prototype,
  'getSessions',
  null,
);
__decorate(
  [
    (0, common_1.Get)(':id'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  AttendanceController.prototype,
  'getSessionCanonical',
  null,
);
__decorate(
  [
    (0, common_1.Get)('sessions/:id'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  AttendanceController.prototype,
  'getSession',
  null,
);
__decorate(
  [
    (0, common_1.Post)(':id/mark'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      attendance_dto_1.MarkAttendanceDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  AttendanceController.prototype,
  'markAttendanceCanonical',
  null,
);
__decorate(
  [
    (0, common_1.Post)('sessions/:id/mark'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      attendance_dto_1.MarkAttendanceDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  AttendanceController.prototype,
  'markAttendance',
  null,
);
__decorate(
  [
    (0, common_1.Post)(':id/mark-bulk'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      attendance_dto_1.MarkBulkAttendanceDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  AttendanceController.prototype,
  'markBulkAttendanceCanonical',
  null,
);
__decorate(
  [
    (0, common_1.Post)('sessions/:id/mark-bulk'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      attendance_dto_1.MarkBulkAttendanceDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  AttendanceController.prototype,
  'markBulkAttendance',
  null,
);
__decorate(
  [
    (0, common_1.Get)('students/:studentId/report'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY', 'STUDENT'),
    __param(0, (0, common_1.Param)('studentId')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, common_1.Query)('fromDate')),
    __param(3, (0, common_1.Query)('toDate')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, String, String]),
    __metadata('design:returntype', Promise),
  ],
  AttendanceController.prototype,
  'getStudentReport',
  null,
);
__decorate(
  [
    (0, common_1.Get)('sessions/:id/report'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  AttendanceController.prototype,
  'getClassReport',
  null,
);
__decorate(
  [
    (0, common_1.Delete)('sessions/:id'),
    (0, roles_decorator_1.Roles)('ADMIN'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  AttendanceController.prototype,
  'deleteSession',
  null,
);
exports.AttendanceController = AttendanceController = __decorate(
  [
    (0, common_1.Controller)('attendance'),
    (0, common_1.UseGuards)(
      jwt_auth_guard_1.JwtAuthGuard,
      roles_guard_1.RolesGuard,
      permission_guard_1.PermissionGuard,
    ),
    __metadata('design:paramtypes', [attendance_service_1.AttendanceService]),
  ],
  AttendanceController,
);
//# sourceMappingURL=attendance.controller.js.map
