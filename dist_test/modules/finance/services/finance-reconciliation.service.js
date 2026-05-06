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
var FinanceReconciliationService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.FinanceReconciliationService = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const prisma_service_1 = require("@/common/database/prisma.service");
const finance_bootstrap_service_1 = require("@/modules/finance/services/finance-bootstrap.service");
let FinanceReconciliationService = FinanceReconciliationService_1 = class FinanceReconciliationService {
    constructor(prisma, bootstrapService) {
        this.prisma = prisma;
        this.bootstrapService = bootstrapService;
        this.logger = new common_1.Logger(FinanceReconciliationService_1.name);
    }
    async reconcileMissingStudentFinance() {
        const students = await this.prisma.studentProfile.findMany({
            where: {
                isActive: true,
                feeDemands: {
                    none: {
                        description: {
                            startsWith: 'Admission fee',
                        },
                    },
                },
            },
            select: {
                id: true,
                companyId: true,
                category: true,
                admissionDate: true,
            },
            take: 1000,
        });
        if (students.length === 0) {
            return;
        }
        let repaired = 0;
        let skipped = 0;
        const failures = [];
        for (const student of students) {
            try {
                const result = await this.bootstrapService.ensureStudentFinanceBootstrap({
                    studentId: student.id,
                    companyId: student.companyId,
                    category: student.category,
                    admissionDate: student.admissionDate,
                    initialFeePayment: 0,
                });
                if (result.created) {
                    repaired += 1;
                }
                else {
                    skipped += 1;
                }
            }
            catch (error) {
                failures.push(`${student.id}: ${error.message}`);
            }
        }
        this.logger.log(`Finance reconciliation complete: scanned=${students.length}, repaired=${repaired}, skipped=${skipped}, failures=${failures.length}`);
        if (failures.length > 0) {
            this.logger.warn(`Finance reconciliation failures: ${failures.slice(0, 20).join(' | ')}`);
        }
    }
};
exports.FinanceReconciliationService = FinanceReconciliationService;
__decorate([
    (0, schedule_1.Cron)('0 */15 * * * *'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], FinanceReconciliationService.prototype, "reconcileMissingStudentFinance", null);
exports.FinanceReconciliationService = FinanceReconciliationService = FinanceReconciliationService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        finance_bootstrap_service_1.FinanceBootstrapService])
], FinanceReconciliationService);
//# sourceMappingURL=finance-reconciliation.service.js.map