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
exports.FinanceDefaultersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("@/common/database/prisma.service");
let FinanceDefaultersService = class FinanceDefaultersService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getDefaulters(companyId, minDaysOverdue = 0) {
        const now = new Date();
        const students = await this.prisma.studentProfile.findMany({
            where: {
                companyId,
                isActive: true,
            },
            include: {
                user: true,
                enrollments: {
                    include: {
                        section: true,
                    },
                },
            },
        });
        const [allDemands, allPayments] = await Promise.all([
            this.prisma.feeDemand.findMany({
                where: { companyId },
            }),
            this.prisma.feePayment.findMany({
                where: { companyId },
                orderBy: { paymentDate: 'desc' },
            }),
        ]);
        const demandsByStudent = new Map();
        const paymentsByStudent = new Map();
        for (const demand of allDemands) {
            if (!demandsByStudent.has(demand.studentId)) {
                demandsByStudent.set(demand.studentId, []);
            }
            demandsByStudent.get(demand.studentId).push(demand);
        }
        for (const payment of allPayments) {
            if (!paymentsByStudent.has(payment.studentId)) {
                paymentsByStudent.set(payment.studentId, []);
            }
            paymentsByStudent.get(payment.studentId).push(payment);
        }
        const defaulters = [];
        for (const student of students) {
            const demands = demandsByStudent.get(student.id) || [];
            const payments = paymentsByStudent.get(student.id) || [];
            const totalDemand = demands.reduce((sum, d) => sum + d.amount, 0);
            const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
            const pendingFees = totalDemand - totalPaid;
            if (pendingFees > 0) {
                const overdueDemands = demands.filter((d) => d.dueDate < now && d.status !== 'PAID');
                const daysOverdue = overdueDemands.length > 0
                    ? Math.floor((now.getTime() - overdueDemands[0].dueDate.getTime()) /
                        (1000 * 60 * 60 * 24))
                    : 0;
                if (daysOverdue >= minDaysOverdue) {
                    let status = 'due';
                    if (daysOverdue > 30) {
                        status = 'critical';
                    }
                    else if (daysOverdue > 0) {
                        status = 'warning';
                    }
                    defaulters.push({
                        studentId: student.id,
                        userId: student.userId,
                        registrationNo: student.registrationNo,
                        name: `${student.user.firstName} ${student.user.lastName}`,
                        email: student.user.email,
                        phone: student.user.phone || undefined,
                        class: student.studentClass,
                        totalFees: totalDemand,
                        paidFees: totalPaid,
                        pendingFees,
                        daysOverdue,
                        lastPaymentDate: payments[0]?.paymentDate?.toISOString(),
                        paymentHistory: payments
                            .slice(0, 5)
                            .map((p) => ({
                            amount: p.amount,
                            date: p.paymentDate.toISOString(),
                            mode: p.paymentMethod,
                        })),
                        status,
                    });
                }
            }
        }
        return defaulters.sort((a, b) => b.daysOverdue - a.daysOverdue);
    }
    async getDefaultersWithStats(companyId) {
        const now = new Date();
        const students = await this.prisma.studentProfile.findMany({
            where: {
                companyId,
                isActive: true,
            },
            include: {
                user: true,
                enrollments: {
                    include: {
                        section: true,
                    },
                },
            },
        });
        const [allDemands, allPayments, totalStudentCount] = await Promise.all([
            this.prisma.feeDemand.findMany({
                where: { companyId },
            }),
            this.prisma.feePayment.findMany({
                where: { companyId },
                orderBy: { paymentDate: 'desc' },
            }),
            this.prisma.studentProfile.count({
                where: { companyId, isActive: true },
            }),
        ]);
        const demandsByStudent = new Map();
        const paymentsByStudent = new Map();
        for (const demand of allDemands) {
            if (!demandsByStudent.has(demand.studentId)) {
                demandsByStudent.set(demand.studentId, []);
            }
            demandsByStudent.get(demand.studentId).push(demand);
        }
        for (const payment of allPayments) {
            if (!paymentsByStudent.has(payment.studentId)) {
                paymentsByStudent.set(payment.studentId, []);
            }
            paymentsByStudent.get(payment.studentId).push(payment);
        }
        const defaulters = [];
        for (const student of students) {
            const demands = demandsByStudent.get(student.id) || [];
            const payments = paymentsByStudent.get(student.id) || [];
            const totalDemand = demands.reduce((sum, d) => sum + d.amount, 0);
            const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
            const pendingFees = totalDemand - totalPaid;
            if (pendingFees > 0) {
                const overdueDemands = demands.filter((d) => d.dueDate < now && d.status !== 'PAID');
                const daysOverdue = overdueDemands.length > 0
                    ? Math.floor((now.getTime() - overdueDemands[0].dueDate.getTime()) /
                        (1000 * 60 * 60 * 24))
                    : 0;
                if (daysOverdue >= 0) {
                    let status = 'due';
                    if (daysOverdue > 30) {
                        status = 'critical';
                    }
                    else if (daysOverdue > 0) {
                        status = 'warning';
                    }
                    defaulters.push({
                        studentId: student.id,
                        userId: student.userId,
                        registrationNo: student.registrationNo,
                        name: `${student.user.firstName} ${student.user.lastName}`,
                        email: student.user.email,
                        phone: student.user.phone || undefined,
                        class: student.studentClass,
                        totalFees: totalDemand,
                        paidFees: totalPaid,
                        pendingFees,
                        daysOverdue,
                        lastPaymentDate: payments[0]?.paymentDate?.toISOString(),
                        paymentHistory: payments
                            .slice(0, 5)
                            .map((p) => ({
                            amount: p.amount,
                            date: p.paymentDate.toISOString(),
                            mode: p.paymentMethod,
                        })),
                        status,
                    });
                }
            }
        }
        defaulters.sort((a, b) => b.daysOverdue - a.daysOverdue);
        const totalOutstanding = defaulters.reduce((sum, d) => sum + d.pendingFees, 0);
        const criticalCount = defaulters.filter((d) => d.status === 'critical').length;
        const warningCount = defaulters.filter((d) => d.status === 'warning').length;
        const totalFees = allDemands.reduce((sum, d) => sum + d.amount, 0);
        const totalPaid = allPayments.reduce((sum, p) => sum + p.amount, 0);
        const collectionPercentage = totalFees > 0 ? Math.round((totalPaid / totalFees) * 100) : 0;
        const averageOverdueDays = defaulters.length > 0
            ? Math.round(defaulters.reduce((sum, d) => sum + d.daysOverdue, 0) / defaulters.length)
            : 0;
        return {
            defaulters,
            stats: {
                totalStudents: totalStudentCount,
                totalOutstanding,
                criticalDefaulters: criticalCount,
                warningDefaulters: warningCount,
                collectionPercentage,
                averageOverdueDays,
            },
        };
    }
    async sendPaymentReminder(email, studentName, pendingAmount) {
        console.log(`Sending reminder to ${email} for ${studentName}: ৳${pendingAmount}`);
        return {
            status: 'success',
            message: `Reminder sent to ${email}`,
            email,
            timestamp: new Date(),
        };
    }
    async getDefaultersReport(companyId) {
        const defaulters = await this.getDefaulters(companyId);
        const byStatus = {
            critical: defaulters.filter((d) => d.status === 'critical'),
            warning: defaulters.filter((d) => d.status === 'warning'),
            due: defaulters.filter((d) => d.status === 'due'),
        };
        const totalPending = defaulters.reduce((sum, d) => sum + d.pendingFees, 0);
        const criticalAmount = byStatus.critical.reduce((sum, d) => sum + d.pendingFees, 0);
        return {
            reportDate: new Date(),
            summary: {
                totalDefaulters: defaulters.length,
                totalPendingAmount: totalPending,
                criticalCount: byStatus.critical.length,
                warningCount: byStatus.warning.length,
                dueCount: byStatus.due.length,
                criticalAmountPercentage: totalPending > 0 ? Math.round((criticalAmount / totalPending) * 100) : 0,
            },
            byStatus,
            topDefaulters: defaulters
                .sort((a, b) => b.pendingFees - a.pendingFees)
                .slice(0, 10),
        };
    }
};
exports.FinanceDefaultersService = FinanceDefaultersService;
exports.FinanceDefaultersService = FinanceDefaultersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], FinanceDefaultersService);
//# sourceMappingURL=finance-defaulters.service.js.map