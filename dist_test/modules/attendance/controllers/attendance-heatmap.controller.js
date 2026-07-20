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
exports.AttendanceHeatmapController = void 0;
const common_1 = require('@nestjs/common');
const jwt_auth_guard_1 = require('@/common/guards/jwt-auth.guard');
const roles_guard_1 = require('@/common/guards/roles.guard');
const roles_decorator_1 = require('@/common/decorators/roles.decorator');
const company_id_decorator_1 = require('@/common/decorators/company-id.decorator');
const attendance_heatmap_service_1 = require('@/modules/attendance/services/attendance-heatmap.service');
let AttendanceHeatmapController = class AttendanceHeatmapController {
  constructor(heatmapService) {
    this.heatmapService = heatmapService;
  }
  async getHeatmapData(sectionId, month, companyId) {
    const data = await this.heatmapService.getHeatmapData(
      sectionId,
      month,
      companyId,
    );
    return {
      data,
      meta: {
        sectionId,
        month,
        totalDays: data.heatmapDays.length,
        totalStudents: data.stats.totalStudents,
      },
    };
  }
  async getMonthlyAttendanceSummary(month, companyId) {
    const summary = await this.heatmapService.getMonthlyAttendanceSummary(
      month,
      companyId,
    );
    return {
      data: summary,
      meta: {
        month,
        totalSections: summary.length,
        averageCompanyAttendance: Math.round(
          summary.reduce((sum, s) => sum + s.averageAttendance, 0) /
            (summary.length || 1),
        ),
      },
    };
  }
};
exports.AttendanceHeatmapController = AttendanceHeatmapController;
__decorate(
  [
    (0, common_1.Get)(),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY'),
    __param(0, (0, common_1.Query)('sectionId')),
    __param(1, (0, common_1.Query)('month')),
    __param(2, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, String]),
    __metadata('design:returntype', Promise),
  ],
  AttendanceHeatmapController.prototype,
  'getHeatmapData',
  null,
);
__decorate(
  [
    (0, common_1.Get)('summary'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    __param(0, (0, common_1.Query)('month')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  AttendanceHeatmapController.prototype,
  'getMonthlyAttendanceSummary',
  null,
);
exports.AttendanceHeatmapController = AttendanceHeatmapController = __decorate(
  [
    (0, common_1.Controller)('attendance/heatmap'),
    (0, common_1.UseGuards)(
      jwt_auth_guard_1.JwtAuthGuard,
      roles_guard_1.RolesGuard,
    ),
    __metadata('design:paramtypes', [
      attendance_heatmap_service_1.AttendanceHeatmapService,
    ]),
  ],
  AttendanceHeatmapController,
);
//# sourceMappingURL=attendance-heatmap.controller.js.map
