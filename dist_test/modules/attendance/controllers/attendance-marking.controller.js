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
exports.AttendanceMarkingController = void 0;
const common_1 = require('@nestjs/common');
const jwt_auth_guard_1 = require('@/common/guards/jwt-auth.guard');
const roles_guard_1 = require('@/common/guards/roles.guard');
const roles_decorator_1 = require('@/common/decorators/roles.decorator');
const company_id_decorator_1 = require('@/common/decorators/company-id.decorator');
const user_id_decorator_1 = require('@/common/decorators/user-id.decorator');
const attendance_marking_service_1 = require('@/modules/attendance/services/attendance-marking.service');
let AttendanceMarkingController = class AttendanceMarkingController {
  constructor(attendanceMarkingService) {
    this.attendanceMarkingService = attendanceMarkingService;
  }
  async getStudentsForMarking(sectionId, date, companyId) {
    const records = await this.attendanceMarkingService.getStudentsForMarking(
      sectionId,
      date,
      companyId,
    );
    return {
      data: records,
      meta: {
        sectionId,
        date,
        totalStudents: records.length,
        markedCount: records.filter((r) => r.status !== null).length,
      },
    };
  }
  async markAttendance(body, companyId, userId) {
    return this.attendanceMarkingService.markAttendance(
      body,
      companyId,
      userId,
    );
  }
  async getAttendanceHistory(sectionId, startDate, endDate, companyId) {
    const sessions = await this.attendanceMarkingService.getAttendanceHistory(
      sectionId,
      startDate,
      endDate,
      companyId,
    );
    return {
      data: sessions,
      meta: {
        sectionId,
        startDate,
        endDate,
        totalSessions: sessions.length,
      },
    };
  }
};
exports.AttendanceMarkingController = AttendanceMarkingController;
__decorate(
  [
    (0, common_1.Get)('marking'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    __param(0, (0, common_1.Query)('sectionId')),
    __param(1, (0, common_1.Query)('date')),
    __param(2, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, String]),
    __metadata('design:returntype', Promise),
  ],
  AttendanceMarkingController.prototype,
  'getStudentsForMarking',
  null,
);
__decorate(
  [
    (0, common_1.Post)('mark'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, user_id_decorator_1.GetUserId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object, String, String]),
    __metadata('design:returntype', Promise),
  ],
  AttendanceMarkingController.prototype,
  'markAttendance',
  null,
);
__decorate(
  [
    (0, common_1.Get)('history'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    __param(0, (0, common_1.Query)('sectionId')),
    __param(1, (0, common_1.Query)('startDate')),
    __param(2, (0, common_1.Query)('endDate')),
    __param(3, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, String, String]),
    __metadata('design:returntype', Promise),
  ],
  AttendanceMarkingController.prototype,
  'getAttendanceHistory',
  null,
);
exports.AttendanceMarkingController = AttendanceMarkingController = __decorate(
  [
    (0, common_1.Controller)('attendance'),
    (0, common_1.UseGuards)(
      jwt_auth_guard_1.JwtAuthGuard,
      roles_guard_1.RolesGuard,
    ),
    __metadata('design:paramtypes', [
      attendance_marking_service_1.AttendanceMarkingService,
    ]),
  ],
  AttendanceMarkingController,
);
//# sourceMappingURL=attendance-marking.controller.js.map
