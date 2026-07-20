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
exports.TimetableController = void 0;
const common_1 = require('@nestjs/common');
const jwt_auth_guard_1 = require('@/common/guards/jwt-auth.guard');
const roles_guard_1 = require('@/common/guards/roles.guard');
const roles_decorator_1 = require('@/common/decorators/roles.decorator');
const company_id_decorator_1 = require('@/common/decorators/company-id.decorator');
const timetable_service_1 = require('@/modules/timetable/services/timetable.service');
const timetable_dto_1 = require('@/modules/timetable/dtos/timetable.dto');
let TimetableController = class TimetableController {
  constructor(timetableService) {
    this.timetableService = timetableService;
  }
  async createTimetable(companyId, createTimetableDto) {
    return this.timetableService.createTimetable(companyId, createTimetableDto);
  }
  async getAllTimetables(companyId, skip = 0, take = 10) {
    const timetables = await this.timetableService.getTimetablesForCompany(
      companyId,
      Number(skip),
      Number(take),
    );
    const count =
      await this.timetableService.getTimetablesCountForCompany(companyId);
    return {
      data: timetables,
      pagination: {
        total: count,
        skip: Number(skip),
        take: Number(take),
      },
    };
  }
  async getTimetable(timetableId, companyId) {
    return this.timetableService.getTimetable(timetableId, companyId);
  }
  async getTimetableBySection(sectionId, companyId) {
    return this.timetableService.getTimetableBySection(sectionId, companyId);
  }
  async updateTimetable(timetableId, companyId, updateTimetableDto) {
    return this.timetableService.updateTimetable(
      timetableId,
      companyId,
      updateTimetableDto,
    );
  }
  async deleteTimetable(timetableId, companyId) {
    return this.timetableService.deleteTimetable(timetableId, companyId);
  }
  async addSlot(timetableId, companyId, addSlotDto) {
    return this.timetableService.addSlot(timetableId, companyId, addSlotDto);
  }
  async addBulkSlots(timetableId, companyId, bulkAddDto) {
    return this.timetableService.addBulkSlots(
      timetableId,
      companyId,
      bulkAddDto,
    );
  }
  async saveWeeklySchedule(timetableId, companyId, scheduleDto) {
    return this.timetableService.saveWeeklySchedule(
      timetableId,
      companyId,
      scheduleDto,
    );
  }
  async getDaySchedule(timetableId, dayOfWeek, companyId) {
    return this.timetableService.getTimetableDaySchedule(
      timetableId,
      Number(dayOfWeek),
      companyId,
    );
  }
  async updateSlot(slotId, companyId, updateSlotDto) {
    return this.timetableService.updateSlot(slotId, companyId, updateSlotDto);
  }
  async deleteSlot(slotId, companyId) {
    return this.timetableService.deleteSlot(slotId, companyId);
  }
};
exports.TimetableController = TimetableController;
__decorate(
  [
    (0, common_1.Post)(),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      timetable_dto_1.CreateTimetableDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  TimetableController.prototype,
  'createTimetable',
  null,
);
__decorate(
  [
    (0, common_1.Get)(),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY', 'STUDENT'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Query)('skip')),
    __param(2, (0, common_1.Query)('take')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, Object, Object]),
    __metadata('design:returntype', Promise),
  ],
  TimetableController.prototype,
  'getAllTimetables',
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
  TimetableController.prototype,
  'getTimetable',
  null,
);
__decorate(
  [
    (0, common_1.Get)('section/:sectionId'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY', 'STUDENT'),
    __param(0, (0, common_1.Param)('sectionId')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  TimetableController.prototype,
  'getTimetableBySection',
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
      timetable_dto_1.UpdateTimetableDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  TimetableController.prototype,
  'updateTimetable',
  null,
);
__decorate(
  [
    (0, common_1.Delete)(':id'),
    (0, roles_decorator_1.Roles)('ADMIN'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  TimetableController.prototype,
  'deleteTimetable',
  null,
);
__decorate(
  [
    (0, common_1.Post)(':id/slots'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      timetable_dto_1.AddTimetableSlotDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  TimetableController.prototype,
  'addSlot',
  null,
);
__decorate(
  [
    (0, common_1.Post)(':id/slots-bulk'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      timetable_dto_1.BulkAddTimetableSlotsDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  TimetableController.prototype,
  'addBulkSlots',
  null,
);
__decorate(
  [
    (0, common_1.Post)(':id/schedule-week'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      timetable_dto_1.SaveWeeklyScheduleDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  TimetableController.prototype,
  'saveWeeklySchedule',
  null,
);
__decorate(
  [
    (0, common_1.Get)(':id/day/:dayOfWeek'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FACULTY', 'STUDENT'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Param)('dayOfWeek')),
    __param(2, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, String]),
    __metadata('design:returntype', Promise),
  ],
  TimetableController.prototype,
  'getDaySchedule',
  null,
);
__decorate(
  [
    (0, common_1.Put)('slots/:slotId'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    __param(0, (0, common_1.Param)('slotId')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      timetable_dto_1.UpdateTimetableSlotDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  TimetableController.prototype,
  'updateSlot',
  null,
);
__decorate(
  [
    (0, common_1.Delete)('slots/:slotId'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    __param(0, (0, common_1.Param)('slotId')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  TimetableController.prototype,
  'deleteSlot',
  null,
);
exports.TimetableController = TimetableController = __decorate(
  [
    (0, common_1.Controller)('timetables'),
    (0, common_1.UseGuards)(
      jwt_auth_guard_1.JwtAuthGuard,
      roles_guard_1.RolesGuard,
    ),
    __metadata('design:paramtypes', [timetable_service_1.TimetableService]),
  ],
  TimetableController,
);
//# sourceMappingURL=timetable.controller.js.map
