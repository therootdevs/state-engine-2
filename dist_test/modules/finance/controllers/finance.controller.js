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
exports.FinanceController = void 0;
const common_1 = require('@nestjs/common');
const jwt_auth_guard_1 = require('@/common/guards/jwt-auth.guard');
const roles_guard_1 = require('@/common/guards/roles.guard');
const permission_guard_1 = require('@/common/guards/permission.guard');
const roles_decorator_1 = require('@/common/decorators/roles.decorator');
const company_id_decorator_1 = require('@/common/decorators/company-id.decorator');
const user_id_decorator_1 = require('@/common/decorators/user-id.decorator');
const finance_service_1 = require('@/modules/finance/services/finance.service');
const finance_dto_1 = require('@/modules/finance/dtos/finance.dto');
let FinanceController = class FinanceController {
  constructor(financeService) {
    this.financeService = financeService;
  }
  async getFeePolicies(companyId) {
    return this.financeService.getFeePolicies(companyId);
  }
  async updateFeePolicy(companyId, category, dto) {
    return this.financeService.updateFeePolicy(companyId, category, dto);
  }
  async createFeeComponent(companyId, dto) {
    return this.financeService.createFeeComponent(companyId, dto);
  }
  async getFeeComponents(companyId) {
    return this.financeService.getFeeComponents(companyId);
  }
  async updateFeeComponent(companyId, componentId, dto) {
    return this.financeService.updateFeeComponent(companyId, componentId, dto);
  }
  async createFeeStructure(companyId, dto) {
    return this.financeService.createFeeStructure(companyId, dto);
  }
  async listFeeStructures(companyId, query) {
    return this.financeService.listFeeStructures(companyId, query);
  }
  async createFeeDiscount(companyId, userId, dto) {
    return this.financeService.createFeeDiscount(companyId, userId, dto);
  }
  async listFeeDiscounts(companyId, query) {
    return this.financeService.listFeeDiscounts(companyId, query);
  }
  async createFeeInvoice(companyId, userId, dto) {
    return this.financeService.createFeeInvoice(companyId, dto, userId);
  }
  async getFeeInvoices(companyId, skip = 0, take = 20) {
    return this.financeService.getFeeInvoices(
      companyId,
      Number(skip),
      Number(take),
    );
  }
  async getOutstandingAging(companyId) {
    return this.financeService.getOutstandingAging(companyId);
  }
  async createReportJob(companyId, userId, dto) {
    return this.financeService.createReportJob(companyId, userId, dto);
  }
  async listReportJobs(companyId, status) {
    return this.financeService.listReportJobs(companyId, status);
  }
  async createFeeDemand(companyId, createFeeDemandDto) {
    return this.financeService.createFeeDemand(companyId, createFeeDemandDto);
  }
  async getFeeDemands(companyId, userId, req, skip = 0, take = 10, studentId) {
    const roleNames = (req.user?.roles || []).map((role) =>
      String(role).toUpperCase(),
    );
    if (roleNames.includes('STUDENT') || studentId === 'me') {
      return this.financeService.getFeeDemandsForCurrentStudent(
        userId,
        companyId,
      );
    }
    if (studentId) {
      return this.financeService.getFeeDemandsByStudent(studentId, companyId);
    }
    const demands = await this.financeService.getFeeDemandsByCompany(
      companyId,
      Number(skip),
      Number(take),
    );
    const count =
      await this.financeService.getFeeDemandCountForCompany(companyId);
    return {
      data: demands,
      pagination: {
        total: count,
        skip: Number(skip),
        take: Number(take),
      },
    };
  }
  async getFeeDemand(demandId, companyId) {
    return this.financeService.getFeeDemand(demandId, companyId);
  }
  async getStudentFeeDemands(studentId, companyId) {
    return this.financeService.getFeeDemandsByStudent(studentId, companyId);
  }
  async updateFeeDemand(demandId, companyId, userId, updateFeeDemandDto) {
    return this.financeService.updateFeeDemand(
      demandId,
      companyId,
      updateFeeDemandDto,
      userId,
    );
  }
  async deleteFeeDemand(demandId, companyId) {
    return this.financeService.deleteFeeDemand(demandId, companyId);
  }
  async recordFeePaymentCanonical(companyId, userId, req, createFeePaymentDto) {
    const roleNames = (req.user?.roles || []).map((role) =>
      String(role).toUpperCase(),
    );
    return this.financeService.recordFeePayment(
      companyId,
      createFeePaymentDto,
      userId,
      roleNames,
    );
  }
  async recordFeePayment(companyId, userId, req, createFeePaymentDto) {
    const roleNames = (req.user?.roles || []).map((role) =>
      String(role).toUpperCase(),
    );
    return this.financeService.recordFeePayment(
      companyId,
      createFeePaymentDto,
      userId,
      roleNames,
    );
  }
  async approveFeePaymentCanonical(paymentId, companyId, userId, dto) {
    return this.financeService.approveFeePayment(
      paymentId,
      companyId,
      userId,
      dto,
    );
  }
  async approveFeePayment(paymentId, companyId, userId, dto) {
    return this.financeService.approveFeePayment(
      paymentId,
      companyId,
      userId,
      dto,
    );
  }
  async rejectFeePaymentCanonical(paymentId, companyId, userId, dto) {
    return this.financeService.rejectFeePayment(
      paymentId,
      companyId,
      userId,
      dto,
    );
  }
  async rejectFeePayment(paymentId, companyId, userId, dto) {
    return this.financeService.rejectFeePayment(
      paymentId,
      companyId,
      userId,
      dto,
    );
  }
  async getFeePaymentsCanonical(
    companyId,
    skip = 0,
    take = 10,
    approvalStatus,
  ) {
    const payments = await this.financeService.getFeePaymentsByCompany(
      companyId,
      Number(skip),
      Number(take),
      approvalStatus,
    );
    const count = await this.financeService.getFeePaymentsCountForCompany(
      companyId,
      approvalStatus,
    );
    return {
      data: payments,
      pagination: {
        total: count,
        skip: Number(skip),
        take: Number(take),
      },
    };
  }
  async getFeePayments(companyId, skip = 0, take = 10, approvalStatus) {
    const payments = await this.financeService.getFeePaymentsByCompany(
      companyId,
      Number(skip),
      Number(take),
      approvalStatus,
    );
    const count = await this.financeService.getFeePaymentsCountForCompany(
      companyId,
      approvalStatus,
    );
    return {
      data: payments,
      pagination: {
        total: count,
        skip: Number(skip),
        take: Number(take),
      },
    };
  }
  async getFeePaymentCanonical(paymentId, companyId) {
    return this.financeService.getFeePayment(paymentId, companyId);
  }
  async getFeePayment(paymentId, companyId) {
    return this.financeService.getFeePayment(paymentId, companyId);
  }
  async getStudentFeePaymentsCanonical(studentId, userId, companyId, req) {
    const roleNames = (req.user?.roles || []).map((role) =>
      String(role).toUpperCase(),
    );
    if (roleNames.includes('STUDENT') || studentId === 'me') {
      return this.financeService.getFeePaymentsForCurrentStudent(
        userId,
        companyId,
      );
    }
    return this.financeService.getFeePaymentsByStudent(studentId, companyId);
  }
  async getStudentFeePayments(studentId, userId, companyId, req) {
    const roleNames = (req.user?.roles || []).map((role) =>
      String(role).toUpperCase(),
    );
    if (roleNames.includes('STUDENT') || studentId === 'me') {
      return this.financeService.getFeePaymentsForCurrentStudent(
        userId,
        companyId,
      );
    }
    return this.financeService.getFeePaymentsByStudent(studentId, companyId);
  }
  async deleteFeePaymentCanonical(paymentId, companyId) {
    return this.financeService.deleteFeePayment(paymentId, companyId);
  }
  async deleteFeePayment(paymentId, companyId) {
    return this.financeService.deleteFeePayment(paymentId, companyId);
  }
  async getStudentLedger(studentId, companyId) {
    return this.financeService.getStudentLedger(studentId, companyId);
  }
  async getStudentFinancialSummary(studentId, companyId) {
    return this.financeService.getStudentFinancialSummary(studentId, companyId);
  }
  async recalculateLedgerBalances(studentId, companyId) {
    return this.financeService.recalculateLedgerBalances(studentId, companyId);
  }
  async clearCorruptedLedger(studentId, companyId) {
    return this.financeService.clearCorruptedLedger(studentId, companyId);
  }
  async listReceiptLogs(companyId, financialYear, skip = 0, take = 50) {
    return this.financeService.getReceiptLogs(
      companyId,
      financialYear,
      Number(skip),
      Number(take),
    );
  }
  async getReceiptByPayment(paymentId, companyId) {
    return this.financeService.getReceiptViewByPayment(paymentId, companyId);
  }
  async generateReceipt(paymentId, companyId, userId) {
    return this.financeService.generateReceipt(paymentId, companyId, userId);
  }
  async logReceiptDownload(paymentId, companyId, userId, body) {
    return this.financeService.logReceiptDownload(
      paymentId,
      companyId,
      userId,
      body.receiptNo,
      body.copyType,
      body.metadata,
    );
  }
  async exportReceiptLogs(companyId, financialYear, format = 'csv') {
    return this.financeService.exportReceiptLogs(
      companyId,
      financialYear,
      format,
    );
  }
  async getReceiptBranding(companyId) {
    return this.financeService.getReceiptBranding(companyId);
  }
  async updateReceiptBranding(companyId, dto) {
    return this.financeService.updateReceiptBranding(companyId, dto);
  }
};
exports.FinanceController = FinanceController;
__decorate(
  [
    (0, common_1.Get)('fee-policies'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'getFeePolicies',
  null,
);
__decorate(
  [
    (0, common_1.Put)('fee-policies/:category'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Param)('category')),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      finance_dto_1.UpdateFeePolicyDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'updateFeePolicy',
  null,
);
__decorate(
  [
    (0, common_1.Post)('fee-components'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      finance_dto_1.CreateFeeComponentDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'createFeeComponent',
  null,
);
__decorate(
  [
    (0, common_1.Get)('fee-components'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FINANCE'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'getFeeComponents',
  null,
);
__decorate(
  [
    (0, common_1.Put)('fee-components/:id'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      finance_dto_1.UpdateFeeComponentDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'updateFeeComponent',
  null,
);
__decorate(
  [
    (0, common_1.Post)('fee-structures'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FINANCE'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      finance_dto_1.CreateFeeStructureDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'createFeeStructure',
  null,
);
__decorate(
  [
    (0, common_1.Get)('fee-structures'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FINANCE'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Query)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      finance_dto_1.ListFeeStructuresQueryDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'listFeeStructures',
  null,
);
__decorate(
  [
    (0, common_1.Post)('fee-discounts'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FINANCE'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, user_id_decorator_1.GetUserId)()),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      finance_dto_1.CreateFeeDiscountDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'createFeeDiscount',
  null,
);
__decorate(
  [
    (0, common_1.Get)('fee-discounts'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FINANCE'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Query)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      finance_dto_1.ListFeeDiscountsQueryDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'listFeeDiscounts',
  null,
);
__decorate(
  [
    (0, common_1.Post)('invoices'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FINANCE'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, user_id_decorator_1.GetUserId)()),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      finance_dto_1.CreateFeeInvoiceDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'createFeeInvoice',
  null,
);
__decorate(
  [
    (0, common_1.Get)('invoices'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FINANCE'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Query)('skip')),
    __param(2, (0, common_1.Query)('take')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, Object, Object]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'getFeeInvoices',
  null,
);
__decorate(
  [
    (0, common_1.Get)('aging/outstanding'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FINANCE'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'getOutstandingAging',
  null,
);
__decorate(
  [
    (0, common_1.Post)('reports/jobs'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FINANCE'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, user_id_decorator_1.GetUserId)()),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      finance_dto_1.CreateReportJobDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'createReportJob',
  null,
);
__decorate(
  [
    (0, common_1.Get)('reports/jobs'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FINANCE'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Query)('status')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'listReportJobs',
  null,
);
__decorate(
  [
    (0, common_1.Post)('fee-demands'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, finance_dto_1.CreateFeeDemandDto]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'createFeeDemand',
  null,
);
__decorate(
  [
    (0, common_1.Get)('fee-demands'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'STUDENT', 'PARENT'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, user_id_decorator_1.GetUserId)()),
    __param(2, (0, common_1.Req)()),
    __param(3, (0, common_1.Query)('skip')),
    __param(4, (0, common_1.Query)('take')),
    __param(5, (0, common_1.Query)('studentId')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      Object,
      Object,
      Object,
      String,
    ]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'getFeeDemands',
  null,
);
__decorate(
  [
    (0, common_1.Get)('fee-demands/:id'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'STUDENT', 'PARENT'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'getFeeDemand',
  null,
);
__decorate(
  [
    (0, common_1.Get)('fee-demands/student/:studentId'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'STUDENT', 'PARENT'),
    __param(0, (0, common_1.Param)('studentId')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'getStudentFeeDemands',
  null,
);
__decorate(
  [
    (0, common_1.Put)('fee-demands/:id'),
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
      finance_dto_1.UpdateFeeDemandDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'updateFeeDemand',
  null,
);
__decorate(
  [
    (0, common_1.Delete)('fee-demands/:id'),
    (0, roles_decorator_1.Roles)('ADMIN'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'deleteFeeDemand',
  null,
);
__decorate(
  [
    (0, common_1.Post)('payments'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'STUDENT', 'PARENT'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, user_id_decorator_1.GetUserId)()),
    __param(2, (0, common_1.Req)()),
    __param(3, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      Object,
      finance_dto_1.CreateFeePaymentDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'recordFeePaymentCanonical',
  null,
);
__decorate(
  [
    (0, common_1.Post)('fee-payments'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'STUDENT', 'PARENT'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, user_id_decorator_1.GetUserId)()),
    __param(2, (0, common_1.Req)()),
    __param(3, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      Object,
      finance_dto_1.CreateFeePaymentDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'recordFeePayment',
  null,
);
__decorate(
  [
    (0, common_1.Post)('payments/:id/approve'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FINANCE'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, user_id_decorator_1.GetUserId)()),
    __param(3, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      String,
      finance_dto_1.ReviewFeePaymentDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'approveFeePaymentCanonical',
  null,
);
__decorate(
  [
    (0, common_1.Post)('fee-payments/:id/approve'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FINANCE'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, user_id_decorator_1.GetUserId)()),
    __param(3, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      String,
      finance_dto_1.ReviewFeePaymentDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'approveFeePayment',
  null,
);
__decorate(
  [
    (0, common_1.Post)('payments/:id/reject'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FINANCE'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, user_id_decorator_1.GetUserId)()),
    __param(3, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      String,
      finance_dto_1.ReviewFeePaymentDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'rejectFeePaymentCanonical',
  null,
);
__decorate(
  [
    (0, common_1.Post)('fee-payments/:id/reject'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FINANCE'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, user_id_decorator_1.GetUserId)()),
    __param(3, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      String,
      finance_dto_1.ReviewFeePaymentDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'rejectFeePayment',
  null,
);
__decorate(
  [
    (0, common_1.Get)('payments'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FINANCE'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Query)('skip')),
    __param(2, (0, common_1.Query)('take')),
    __param(3, (0, common_1.Query)('approvalStatus')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, Object, Object, String]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'getFeePaymentsCanonical',
  null,
);
__decorate(
  [
    (0, common_1.Get)('fee-payments'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FINANCE'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Query)('skip')),
    __param(2, (0, common_1.Query)('take')),
    __param(3, (0, common_1.Query)('approvalStatus')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, Object, Object, String]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'getFeePayments',
  null,
);
__decorate(
  [
    (0, common_1.Get)('payments/:id'),
    (0, roles_decorator_1.Roles)(
      'ADMIN',
      'HOD',
      'FINANCE',
      'STUDENT',
      'PARENT',
    ),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'getFeePaymentCanonical',
  null,
);
__decorate(
  [
    (0, common_1.Get)('fee-payments/:id'),
    (0, roles_decorator_1.Roles)(
      'ADMIN',
      'HOD',
      'FINANCE',
      'STUDENT',
      'PARENT',
    ),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'getFeePayment',
  null,
);
__decorate(
  [
    (0, common_1.Get)('payments/student/:studentId'),
    (0, roles_decorator_1.Roles)(
      'ADMIN',
      'HOD',
      'FINANCE',
      'STUDENT',
      'PARENT',
    ),
    __param(0, (0, common_1.Param)('studentId')),
    __param(1, (0, user_id_decorator_1.GetUserId)()),
    __param(2, (0, company_id_decorator_1.GetCompanyId)()),
    __param(3, (0, common_1.Req)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, String, Object]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'getStudentFeePaymentsCanonical',
  null,
);
__decorate(
  [
    (0, common_1.Get)('fee-payments/student/:studentId'),
    (0, roles_decorator_1.Roles)(
      'ADMIN',
      'HOD',
      'FINANCE',
      'STUDENT',
      'PARENT',
    ),
    __param(0, (0, common_1.Param)('studentId')),
    __param(1, (0, user_id_decorator_1.GetUserId)()),
    __param(2, (0, company_id_decorator_1.GetCompanyId)()),
    __param(3, (0, common_1.Req)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, String, Object]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'getStudentFeePayments',
  null,
);
__decorate(
  [
    (0, common_1.Delete)('payments/:id'),
    (0, roles_decorator_1.Roles)('ADMIN'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'deleteFeePaymentCanonical',
  null,
);
__decorate(
  [
    (0, common_1.Delete)('fee-payments/:id'),
    (0, roles_decorator_1.Roles)('ADMIN'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'deleteFeePayment',
  null,
);
__decorate(
  [
    (0, common_1.Get)('ledger/student/:studentId'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'STUDENT', 'PARENT'),
    __param(0, (0, common_1.Param)('studentId')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'getStudentLedger',
  null,
);
__decorate(
  [
    (0, common_1.Get)('summary/student/:studentId'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'STUDENT', 'PARENT'),
    __param(0, (0, common_1.Param)('studentId')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'getStudentFinancialSummary',
  null,
);
__decorate(
  [
    (0, common_1.Post)('ledger/student/:studentId/recalculate'),
    (0, roles_decorator_1.Roles)('ADMIN'),
    __param(0, (0, common_1.Param)('studentId')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'recalculateLedgerBalances',
  null,
);
__decorate(
  [
    (0, common_1.Delete)('ledger/student/:studentId/clear'),
    (0, roles_decorator_1.Roles)('ADMIN'),
    __param(0, (0, common_1.Param)('studentId')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'clearCorruptedLedger',
  null,
);
__decorate(
  [
    (0, common_1.Get)('receipts'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FINANCE'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Query)('financialYear')),
    __param(2, (0, common_1.Query)('skip')),
    __param(3, (0, common_1.Query)('take')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, Object, Object]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'listReceiptLogs',
  null,
);
__decorate(
  [
    (0, common_1.Get)('receipts/payment/:paymentId'),
    (0, roles_decorator_1.Roles)(
      'ADMIN',
      'HOD',
      'FINANCE',
      'STUDENT',
      'PARENT',
    ),
    __param(0, (0, common_1.Param)('paymentId')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'getReceiptByPayment',
  null,
);
__decorate(
  [
    (0, common_1.Post)('receipts/payment/:paymentId/generate'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FINANCE'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Param)('paymentId')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, user_id_decorator_1.GetUserId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, String]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'generateReceipt',
  null,
);
__decorate(
  [
    (0, common_1.Post)('receipts/payment/:paymentId/download'),
    (0, roles_decorator_1.Roles)(
      'ADMIN',
      'HOD',
      'FINANCE',
      'STUDENT',
      'PARENT',
    ),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Param)('paymentId')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, user_id_decorator_1.GetUserId)()),
    __param(3, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      String,
      String,
      finance_dto_1.LogReceiptDownloadDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'logReceiptDownload',
  null,
);
__decorate(
  [
    (0, common_1.Get)('receipts/export'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FINANCE'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Query)('financialYear')),
    __param(2, (0, common_1.Query)('format')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, String]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'exportReceiptLogs',
  null,
);
__decorate(
  [
    (0, common_1.Get)('receipts/branding'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FINANCE'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'getReceiptBranding',
  null,
);
__decorate(
  [
    (0, common_1.Put)('receipts/branding'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FINANCE'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [
      String,
      finance_dto_1.UpdateReceiptBrandingDto,
    ]),
    __metadata('design:returntype', Promise),
  ],
  FinanceController.prototype,
  'updateReceiptBranding',
  null,
);
exports.FinanceController = FinanceController = __decorate(
  [
    (0, common_1.Controller)('finance'),
    (0, common_1.UseGuards)(
      jwt_auth_guard_1.JwtAuthGuard,
      roles_guard_1.RolesGuard,
      permission_guard_1.PermissionGuard,
    ),
    __metadata('design:paramtypes', [finance_service_1.FinanceService]),
  ],
  FinanceController,
);
//# sourceMappingURL=finance.controller.js.map
