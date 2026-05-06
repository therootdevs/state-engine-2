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
var FinanceBootstrapService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.FinanceBootstrapService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("@/common/database/prisma.service");
const uuid_1 = require("uuid");
let FinanceBootstrapService = FinanceBootstrapService_1 = class FinanceBootstrapService {
    constructor(prisma) {
        this.prisma = prisma;
        this.logger = new common_1.Logger(FinanceBootstrapService_1.name);
    }
    async ensureStudentFinanceBootstrap(input) {
        return this.prisma.$transaction(async (tx) => {
            await tx.$queryRaw `
        SELECT id
        FROM "student_profiles"
        WHERE id = ${input.studentId}
        FOR UPDATE
      `;
            const initialFeePayment = Number(input.initialFeePayment || 0);
            const defaultFeeAmount = typeof input.defaultFeeAmount === 'number'
                ? Number(input.defaultFeeAmount)
                : await this.resolveDefaultFeeAmount(tx, input.companyId, input.category);
            if (defaultFeeAmount <= 0) {
                return { created: false, reason: 'no_default_fee' };
            }
            const existingDemand = await tx.feeDemand.findFirst({
                where: {
                    studentId: input.studentId,
                    companyId: input.companyId,
                    description: {
                        startsWith: 'Admission fee',
                    },
                },
            });
            const existingDemandLedger = await tx.studentLedger.findFirst({
                where: {
                    studentId: input.studentId,
                    companyId: input.companyId,
                    transactionType: 'DEMAND',
                    description: {
                        startsWith: 'Admission fee demand',
                    },
                },
            });
            const existingPayment = await tx.feePayment.findFirst({
                where: {
                    studentId: input.studentId,
                    companyId: input.companyId,
                    remarks: 'Admission-time fee payment',
                },
            });
            const existingPaymentLedger = await tx.studentLedger.findFirst({
                where: {
                    studentId: input.studentId,
                    companyId: input.companyId,
                    transactionType: 'PAYMENT',
                    description: 'Admission-time fee payment',
                },
            });
            const fullyBootstrapped = !!existingDemand &&
                !!existingDemandLedger &&
                (initialFeePayment <= 0 || (!!existingPayment && !!existingPaymentLedger));
            if (fullyBootstrapped) {
                return { created: false, reason: 'already_bootstrapped' };
            }
            const demandStatus = initialFeePayment === 0
                ? 'PENDING'
                : initialFeePayment >= defaultFeeAmount
                    ? 'PAID'
                    : 'PARTIAL';
            if (!existingDemand) {
                await tx.feeDemand.create({
                    data: {
                        id: (0, uuid_1.v4)(),
                        studentId: input.studentId,
                        companyId: input.companyId,
                        amount: defaultFeeAmount,
                        dueDate: input.admissionDate,
                        status: demandStatus,
                        description: `Admission fee (${input.category})`,
                    },
                });
            }
            if (!existingDemandLedger) {
                const agg = await tx.studentLedger.aggregate({
                    where: {
                        studentId: input.studentId,
                        companyId: input.companyId,
                    },
                    _sum: {
                        debit: true,
                        credit: true,
                    },
                });
                const totalDebit = (agg._sum.debit || 0) + defaultFeeAmount;
                const totalCredit = agg._sum.credit || 0;
                await tx.studentLedger.create({
                    data: {
                        id: (0, uuid_1.v4)(),
                        studentId: input.studentId,
                        companyId: input.companyId,
                        debit: defaultFeeAmount,
                        credit: 0,
                        balance: totalDebit - totalCredit,
                        description: `Admission fee demand (${input.category})`,
                        transactionType: 'DEMAND',
                    },
                });
            }
            if (initialFeePayment > 0) {
                if (!existingPayment) {
                    await tx.feePayment.create({
                        data: {
                            id: (0, uuid_1.v4)(),
                            studentId: input.studentId,
                            companyId: input.companyId,
                            amount: initialFeePayment,
                            paymentMethod: 'CASH',
                            approvalStatus: 'APPROVED',
                            approvedAt: new Date(),
                            approvedByUserId: 'SYSTEM',
                            remarks: 'Admission-time fee payment',
                        },
                    });
                }
                if (!existingPaymentLedger) {
                    const agg = await tx.studentLedger.aggregate({
                        where: {
                            studentId: input.studentId,
                            companyId: input.companyId,
                        },
                        _sum: {
                            debit: true,
                            credit: true,
                        },
                    });
                    const totalDebit = agg._sum.debit || 0;
                    const totalCredit = (agg._sum.credit || 0) + initialFeePayment;
                    await tx.studentLedger.create({
                        data: {
                            id: (0, uuid_1.v4)(),
                            studentId: input.studentId,
                            companyId: input.companyId,
                            debit: 0,
                            credit: initialFeePayment,
                            balance: totalDebit - totalCredit,
                            description: 'Admission-time fee payment',
                            transactionType: 'PAYMENT',
                        },
                    });
                }
            }
            this.logger.log(`Student finance bootstrapped for student=${input.studentId}, company=${input.companyId}`);
            return { created: true };
        });
    }
    async resolveDefaultFeeAmount(tx, companyId, category) {
        const policy = await tx.feePolicy.findUnique({
            where: {
                companyId_category: {
                    companyId,
                    category,
                },
            },
        });
        return Number(policy?.defaultAmount || 0);
    }
};
exports.FinanceBootstrapService = FinanceBootstrapService;
exports.FinanceBootstrapService = FinanceBootstrapService = FinanceBootstrapService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], FinanceBootstrapService);
//# sourceMappingURL=finance-bootstrap.service.js.map