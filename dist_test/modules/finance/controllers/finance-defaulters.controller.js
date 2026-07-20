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
exports.FinanceDefaultersController = void 0;
const common_1 = require('@nestjs/common');
const jwt_auth_guard_1 = require('@/common/guards/jwt-auth.guard');
const roles_guard_1 = require('@/common/guards/roles.guard');
const roles_decorator_1 = require('@/common/decorators/roles.decorator');
const company_id_decorator_1 = require('@/common/decorators/company-id.decorator');
const finance_defaulters_service_1 = require('@/modules/finance/services/finance-defaulters.service');
let FinanceDefaultersController = class FinanceDefaultersController {
  constructor(defaultersService) {
    this.defaultersService = defaultersService;
  }
  async getDefaulters(companyId) {
    const { defaulters, stats } =
      await this.defaultersService.getDefaultersWithStats(companyId);
    return {
      data: {
        defaulters,
        stats,
      },
      meta: {
        totalDefaulters: defaulters.length,
        criticalCount: stats.criticalDefaulters,
        warningCount: stats.warningDefaulters,
      },
    };
  }
  async getDefaultersReport(companyId) {
    return this.defaultersService.getDefaultersReport(companyId);
  }
  async sendReminder(body) {
    return this.defaultersService.sendPaymentReminder(
      body.email,
      body.studentName,
      body.pendingAmount,
    );
  }
};
exports.FinanceDefaultersController = FinanceDefaultersController;
__decorate(
  [
    (0, common_1.Get)(),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FINANCE'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String]),
    __metadata('design:returntype', Promise),
  ],
  FinanceDefaultersController.prototype,
  'getDefaulters',
  null,
);
__decorate(
  [
    (0, common_1.Get)('report'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FINANCE'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String]),
    __metadata('design:returntype', Promise),
  ],
  FinanceDefaultersController.prototype,
  'getDefaultersReport',
  null,
);
__decorate(
  [
    (0, common_1.Post)('send-reminder'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FINANCE'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object]),
    __metadata('design:returntype', Promise),
  ],
  FinanceDefaultersController.prototype,
  'sendReminder',
  null,
);
exports.FinanceDefaultersController = FinanceDefaultersController = __decorate(
  [
    (0, common_1.Controller)('finance/defaulters'),
    (0, common_1.UseGuards)(
      jwt_auth_guard_1.JwtAuthGuard,
      roles_guard_1.RolesGuard,
    ),
    __metadata('design:paramtypes', [
      finance_defaulters_service_1.FinanceDefaultersService,
    ]),
  ],
  FinanceDefaultersController,
);
//# sourceMappingURL=finance-defaulters.controller.js.map
