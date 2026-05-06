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
Object.defineProperty(exports, "__esModule", { value: true });
exports.FinanceLedgerService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("@/common/database/prisma.service");
let FinanceLedgerService = class FinanceLedgerService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async recordPayment(dto, companyId, recordedByUserId) {
        const student = await this.prisma.studentProfile.findFirst({
            where: {
                id: dto.studentId,
                companyId,
                isActive: true,
            },
        });
        if (!student) {
            throw new common_1.NotFoundException('Student not found');
        }
        return this.prisma.$transaction(async (tx) => {
            const payment = await tx.feePayment.create({
                data: {
                    studentId: dto.studentId,
                    companyId,
                    amount: dto.amount,
                    paymentMethod: dto.paymentMode || 'CASH',
                    transactionId: dto.referenceNo,
                    remarks: dto.remarks,
                    paymentDate: new Date(),
                },
            });
            const balance = await this.calculateBalanceInTransaction(tx, dto.studentId, companyId);
            await tx.studentLedger.create({
                data: {
                    studentId: dto.studentId,
                    companyId,
                    credit: dto.amount,
                    debit: 0,
                    balance: balance - dto.amount,
                    description: dto.description,
                    transactionType: 'PAYMENT',
                    transactionDate: new Date(),
                },
            });
            await tx.auditLog.create({
                data: {
                    userId: recordedByUserId,
                    companyId,
                    action: 'PAYMENT_RECORDED',
                    entity: 'FeePayment',
                    entityId: payment.id,
                    newValues: JSON.stringify(payment),
                    createdAt: new Date(),
                },
            });
            return payment;
        });
    }
    async recordFeeDemand(dto, companyId, recordedByUserId) {
        const student = await this.prisma.studentProfile.findFirst({
            where: {
                id: dto.studentId,
                companyId,
                isActive: true,
            },
        });
        if (!student) {
            throw new common_1.NotFoundException('Student not found');
        }
        return this.prisma.$transaction(async (tx) => {
            const demand = await tx.feeDemand.create({
                data: {
                    studentId: dto.studentId,
                    companyId,
                    amount: dto.amount,
                    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
                    status: 'PENDING',
                    description: dto.description,
                },
            });
            const balance = await this.calculateBalanceInTransaction(tx, dto.studentId, companyId);
            await tx.studentLedger.create({
                data: {
                    studentId: dto.studentId,
                    companyId,
                    debit: dto.amount,
                    credit: 0,
                    balance: balance + dto.amount,
                    description: dto.description,
                    transactionType: 'DEMAND',
                    transactionDate: new Date(),
                },
            });
            await tx.auditLog.create({
                data: {
                    userId: recordedByUserId,
                    companyId,
                    action: 'FEE_DEMAND_CREATED',
                    entity: 'FeeDemand',
                    entityId: demand.id,
                    newValues: JSON.stringify(demand),
                    createdAt: new Date(),
                },
            });
            return demand;
        });
    }
    async getStudentLedger(studentId, companyId, limit = 100) {
        const student = await this.prisma.studentProfile.findFirst({
            where: {
                id: studentId,
                companyId,
            },
        });
        if (!student) {
            throw new common_1.NotFoundException('Student not found');
        }
        const entries = await this.prisma.studentLedger.findMany({
            where: {
                studentId,
                companyId,
            },
            orderBy: {
                transactionDate: 'desc',
            },
            take: limit,
        });
        return entries;
    }
    async getTransactionHistory(studentId, companyId, startDate, endDate) {
        const where = {
            studentId,
            companyId,
        };
        if (startDate && endDate) {
            where.transactionDate = {
                gte: startDate,
                lte: endDate,
            };
        }
        const ledgerEntries = await this.prisma.studentLedger.findMany({
            where,
            orderBy: {
                transactionDate: 'desc',
            },
        });
        const transactions = await Promise.all(ledgerEntries.map(async (entry) => {
            let transaction = {
                id: entry.id,
                type: entry.transactionType,
                amount: entry.debit > 0 ? entry.debit : entry.credit,
                date: entry.transactionDate,
                description: entry.description,
                balance: entry.balance,
            };
            if (entry.transactionType === 'PAYMENT') {
                const payment = await this.prisma.feePayment.findFirst({
                    where: {
                        studentId,
                        paymentDate: {
                            gte: new Date(entry.transactionDate.getTime() - 60000),
                            lte: new Date(entry.transactionDate.getTime() + 60000),
                        },
                    },
                });
                if (payment) {
                    transaction.paymentMethod = payment.paymentMethod;
                    transaction.referenceNo = payment.transactionId;
                    transaction.remarks = payment.remarks;
                }
            }
            else if (entry.transactionType === 'DEMAND') {
                const demand = await this.prisma.feeDemand.findFirst({
                    where: {
                        studentId,
                        createdAt: {
                            gte: new Date(entry.transactionDate.getTime() - 60000),
                            lte: new Date(entry.transactionDate.getTime() + 60000),
                        },
                    },
                });
                if (demand) {
                    transaction.dueDate = demand.dueDate;
                    transaction.status = demand.status;
                }
            }
            return transaction;
        }));
        return transactions;
    }
    async getFinanceSummary(companyId) {
        const demands = await this.prisma.feeDemand.findMany({
            where: { companyId },
        });
        const payments = await this.prisma.feePayment.findMany({
            where: { companyId },
        });
        const totalDemand = demands.reduce((sum, d) => sum + d.amount, 0);
        const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
        const totalAdjustments = await this.prisma.studentLedger.aggregate({
            where: {
                companyId,
                transactionType: 'ADJUSTMENT',
            },
            _sum: {
                debit: true,
                credit: true,
            },
        });
        const adjustmentAmount = (totalAdjustments._sum.debit || 0) + (totalAdjustments._sum.credit || 0);
        return {
            totalFees: totalDemand,
            totalPayments: totalPaid,
            totalAdjustments: adjustmentAmount,
            netBalance: totalDemand - totalPaid,
            collectionPercentage: totalDemand > 0 ? Math.round((totalPaid / totalDemand) * 100) : 0,
        };
    }
    async calculateBalance(studentId, companyId) {
        const aggregation = await this.prisma.studentLedger.aggregate({
            where: { studentId, companyId },
            _sum: {
                debit: true,
                credit: true,
            },
        });
        const totalDebit = aggregation._sum.debit || 0;
        const totalCredit = aggregation._sum.credit || 0;
        return totalDebit - totalCredit;
    }
    async calculateBalanceInTransaction(tx, studentId, companyId) {
        const aggregation = await tx.studentLedger.aggregate({
            where: { studentId, companyId },
            _sum: {
                debit: true,
                credit: true,
            },
        });
        const totalDebit = aggregation._sum.debit || 0;
        const totalCredit = aggregation._sum.credit || 0;
        return totalDebit - totalCredit;
    }
    async getTransactionDetails(transactionId, companyId) {
        const ledgerEntry = await this.prisma.studentLedger.findFirst({
            where: {
                id: transactionId,
                companyId,
            },
        });
        if (!ledgerEntry) {
            throw new common_1.NotFoundException('Transaction not found');
        }
        const auditLogs = await this.prisma.auditLog.findMany({
            where: {
                entityId: transactionId,
                companyId,
            },
            include: {
                user: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
        return {
            transaction: ledgerEntry,
            auditTrail: auditLogs.map((log) => ({
                action: log.action,
                user: `${log.user.firstName} ${log.user.lastName}`,
                timestamp: log.createdAt,
                oldValues: log.oldValues ? JSON.parse(log.oldValues) : null,
                newValues: log.newValues ? JSON.parse(log.newValues) : null,
            })),
        };
    }
};
exports.FinanceLedgerService = FinanceLedgerService;
exports.FinanceLedgerService = FinanceLedgerService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], FinanceLedgerService);
//# sourceMappingURL=finance-ledger.service.js.map