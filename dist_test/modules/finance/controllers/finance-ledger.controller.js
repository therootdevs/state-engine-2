"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FinanceLedgerController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("@/common/guards/jwt-auth.guard");
const roles_guard_1 = require("@/common/guards/roles.guard");
const roles_decorator_1 = require("@/common/decorators/roles.decorator");
const company_id_decorator_1 = require("@/common/decorators/company-id.decorator");
const user_id_decorator_1 = require("@/common/decorators/user-id.decorator");
const finance_ledger_service_1 = require("@/modules/finance/services/finance-ledger.service");
let FinanceLedgerController = class FinanceLedgerController {
    constructor(ledgerService) {
        this.ledgerService = ledgerService;
    }
    async getLedger(companyId, studentId, startDate, endDate) {
        if (!studentId) {
            const summary = await this.ledgerService.getFinanceSummary(companyId);
            return {
                data: summary,
                meta: {
                    companyId,
                    type: 'summary',
                },
            };
        }
        const start = startDate ? new Date(startDate) : undefined;
        const end = endDate ? new Date(endDate) : undefined;
        const transactions = await this.ledgerService.getTransactionHistory(studentId, companyId, start, end);
        return {
            data: {
                transactions,
                balances: {
                    totalFees: transactions.reduce((sum, t) => {
                        if (t.type === 'DEMAND')
                            sum += t.amount;
                        return sum;
                    }, 0),
                    totalPayments: transactions.reduce((sum, t) => {
                        if (t.type === 'PAYMENT')
                            sum += t.amount;
                        return sum;
                    }, 0),
                    netBalance: transactions[0]?.balance || 0,
                },
            },
            meta: {
                studentId,
                startDate,
                endDate,
                totalTransactions: transactions.length,
            },
        };
    }
    async recordPayment(body, companyId, userId) {
        return this.ledgerService.recordPayment({
            studentId: body.studentId,
            transactionType: 'payment',
            amount: body.amount,
            paymentMode: body.paymentMode,
            referenceNo: body.referenceNo,
            description: `Payment received: ${body.paymentMode}`,
            remarks: body.remarks,
        }, companyId, userId);
    }
    async recordFeeDemand(body, companyId, userId) {
        return this.ledgerService.recordFeeDemand({
            studentId: body.studentId,
            transactionType: 'fee_charge',
            amount: body.amount,
            description: body.description,
            remarks: body.remarks,
        }, companyId, userId);
    }
    async getAuditTrail(transactionId, companyId) {
        return this.ledgerService.getTransactionDetails(transactionId, companyId);
    }
    async getFinanceSummary(companyId) {
        const summary = await this.ledgerService.getFinanceSummary(companyId);
        return {
            data: summary,
            meta: {
                companyId,
                generatedAt: new Date(),
            },
        };
    }
};
exports.FinanceLedgerController = FinanceLedgerController;
__decorate([
    (0, common_1.Get)(),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FINANCE'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __param(1, (0, common_1.Query)('studentId')),
    __param(2, (0, common_1.Query)('startDate')),
    __param(3, (0, common_1.Query)('endDate')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", Promise)
], FinanceLedgerController.prototype, "getLedger", null);
__decorate([
    (0, common_1.Post)('payment'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FINANCE'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, user_id_decorator_1.GetUserId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], FinanceLedgerController.prototype, "recordPayment", null);
__decorate([
    (0, common_1.Post)('fee-demand'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FINANCE'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __param(2, (0, user_id_decorator_1.GetUserId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], FinanceLedgerController.prototype, "recordFeeDemand", null);
__decorate([
    (0, common_1.Get)(':transactionId/audit-trail'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FINANCE'),
    __param(0, (0, common_1.Param)('transactionId')),
    __param(1, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], FinanceLedgerController.prototype, "getAuditTrail", null);
__decorate([
    (0, common_1.Get)('summary'),
    (0, roles_decorator_1.Roles)('ADMIN', 'HOD', 'FINANCE'),
    __param(0, (0, company_id_decorator_1.GetCompanyId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], FinanceLedgerController.prototype, "getFinanceSummary", null);
exports.FinanceLedgerController = FinanceLedgerController = __decorate([
    (0, common_1.Controller)('finance/ledger'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [finance_ledger_service_1.FinanceLedgerService])
], FinanceLedgerController);
//# sourceMappingURL=finance-ledger.controller.js.map