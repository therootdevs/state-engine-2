"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FinanceService = void 0;
const common_1 = require("@nestjs/common");
const event_emitter_1 = require("@nestjs/event-emitter");
const prisma_service_1 = require("@/common/database/prisma.service");
const uuid_1 = require("uuid");
const XLSX = __importStar(require("xlsx"));
const nodemailer = __importStar(require("nodemailer"));
let FinanceService = class FinanceService {
    constructor(prisma, eventEmitter) {
        this.prisma = prisma;
        this.eventEmitter = eventEmitter;
        this.defaultPolicyByCategory = {
            GENERAL: 140000,
            SC_ST: 0,
            OBC: 70000,
        };
    }
    async ensureDefaultFeePolicies(companyId, tx) {
        const client = tx || this.prisma;
        const categories = Object.keys(this.defaultPolicyByCategory);
        await Promise.all(categories.map((category) => client.feePolicy.upsert({
            where: {
                companyId_category: {
                    companyId,
                    category,
                },
            },
            update: {},
            create: {
                id: (0, uuid_1.v4)(),
                companyId,
                category,
                defaultAmount: this.defaultPolicyByCategory[category],
                isActive: true,
            },
        })));
    }
    async getFeePolicies(companyId) {
        await this.ensureDefaultFeePolicies(companyId);
        return this.prisma.feePolicy.findMany({
            where: { companyId },
            orderBy: { category: 'asc' },
        });
    }
    async updateFeePolicy(companyId, category, dto) {
        await this.ensureDefaultFeePolicies(companyId);
        return this.prisma.feePolicy.upsert({
            where: {
                companyId_category: {
                    companyId,
                    category,
                },
            },
            update: {
                defaultAmount: dto.amount,
                isActive: dto.isActive,
            },
            create: {
                id: (0, uuid_1.v4)(),
                companyId,
                category,
                defaultAmount: dto.amount,
                isActive: dto.isActive ?? true,
            },
        });
    }
    async getDefaultFeeAmountForCategory(companyId, category, tx) {
        await this.ensureDefaultFeePolicies(companyId, tx);
        const client = tx || this.prisma;
        const policy = await client.feePolicy.findUnique({
            where: {
                companyId_category: {
                    companyId,
                    category,
                },
            },
        });
        if (!policy || !policy.isActive) {
            return 0;
        }
        return Number(policy.defaultAmount || 0);
    }
    async ensureFinanceUnlocked(companyId) {
        const activeSession = await this.prisma.academicSession.findFirst({
            where: {
                companyId,
                status: 'ACTIVE',
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
        if (activeSession?.isFinanceLocked) {
            throw new common_1.BadRequestException(`Finance operations are locked for session ${activeSession.code}`);
        }
    }
    async createFeeComponent(companyId, dto) {
        await this.ensureFinanceUnlocked(companyId);
        return this.prisma.feeComponent.create({
            data: {
                id: (0, uuid_1.v4)(),
                companyId,
                code: dto.code.trim().toUpperCase(),
                name: dto.name.trim(),
                description: dto.description,
                isMandatory: dto.isMandatory ?? true,
                isActive: dto.isActive ?? true,
            },
        });
    }
    async getFeeComponents(companyId) {
        return this.prisma.feeComponent.findMany({
            where: { companyId },
            orderBy: [{ isActive: 'desc' }, { name: 'asc' }],
        });
    }
    async updateFeeComponent(companyId, componentId, dto) {
        await this.ensureFinanceUnlocked(companyId);
        const component = await this.prisma.feeComponent.findUnique({
            where: { id: componentId },
        });
        if (!component || component.companyId !== companyId) {
            throw new common_1.NotFoundException('Fee component not found');
        }
        return this.prisma.feeComponent.update({
            where: { id: componentId },
            data: {
                name: dto.name,
                description: dto.description,
                isMandatory: dto.isMandatory,
                isActive: dto.isActive,
            },
        });
    }
    async createFeeStructure(companyId, dto) {
        await this.ensureFinanceUnlocked(companyId);
        if (dto.academicYearId) {
            const year = await this.prisma.academicYear.findUnique({
                where: { id: dto.academicYearId },
            });
            if (!year || year.companyId !== companyId) {
                throw new common_1.NotFoundException('Academic year not found');
            }
        }
        if (dto.installments?.length) {
            const numberSet = new Set(dto.installments.map((item) => item.installmentNumber));
            if (numberSet.size !== dto.installments.length) {
                throw new common_1.BadRequestException('Installment numbers must be unique');
            }
            const installmentTotal = dto.installments.reduce((sum, item) => sum + Number(item.amount || 0), 0);
            if (Math.abs(installmentTotal - Number(dto.totalAmount || 0)) > 0.01) {
                throw new common_1.BadRequestException('Installment total must match fee structure total amount');
            }
        }
        return this.prisma.$transaction(async (tx) => {
            const structure = await tx.feeStructure.create({
                data: {
                    id: (0, uuid_1.v4)(),
                    companyId,
                    academicYearId: dto.academicYearId,
                    name: dto.name.trim(),
                    category: dto.category,
                    admissionRoute: dto.admissionRoute,
                    studyYear: dto.studyYear,
                    totalAmount: Number(dto.totalAmount),
                    isActive: dto.isActive ?? true,
                },
            });
            if (dto.installments?.length) {
                await tx.feeInstallment.createMany({
                    data: dto.installments.map((item) => ({
                        id: (0, uuid_1.v4)(),
                        feeStructureId: structure.id,
                        installmentNumber: item.installmentNumber,
                        amount: Number(item.amount),
                        dueDate: new Date(item.dueDate),
                        label: item.label,
                    })),
                });
            }
            return tx.feeStructure.findUnique({
                where: { id: structure.id },
                include: {
                    academicYear: true,
                    installments: {
                        orderBy: { installmentNumber: 'asc' },
                    },
                },
            });
        });
    }
    async listFeeStructures(companyId, query) {
        return this.prisma.feeStructure.findMany({
            where: {
                companyId,
                academicYearId: query.academicYearId,
                category: query.category,
                admissionRoute: query.admissionRoute,
                studyYear: query.studyYear,
            },
            include: {
                academicYear: true,
                installments: {
                    orderBy: { installmentNumber: 'asc' },
                },
            },
            orderBy: [{ isActive: 'desc' }, { createdAt: 'desc' }],
        });
    }
    async createFeeDiscount(companyId, userId, dto) {
        await this.ensureFinanceUnlocked(companyId);
        const student = await this.prisma.studentProfile.findUnique({
            where: { id: dto.studentId },
        });
        if (!student || student.companyId !== companyId || !student.isActive) {
            throw new common_1.NotFoundException('Student not found');
        }
        if (dto.academicYearId) {
            const year = await this.prisma.academicYear.findUnique({
                where: { id: dto.academicYearId },
            });
            if (!year || year.companyId !== companyId) {
                throw new common_1.NotFoundException('Academic year not found');
            }
        }
        if (dto.discountType === 'PERCENT' && dto.amount > 100) {
            throw new common_1.BadRequestException('Percentage discount cannot exceed 100');
        }
        const duplicate = await this.prisma.feeDiscount.findFirst({
            where: {
                companyId,
                studentId: dto.studentId,
                academicYearId: dto.academicYearId ?? null,
                name: dto.name.trim(),
            },
        });
        if (duplicate) {
            throw new common_1.ConflictException('A discount with this name already exists for the student');
        }
        return this.prisma.feeDiscount.create({
            data: {
                id: (0, uuid_1.v4)(),
                companyId,
                studentId: dto.studentId,
                academicYearId: dto.academicYearId,
                name: dto.name.trim(),
                discountType: dto.discountType,
                amount: Number(dto.amount),
                approvedByUserId: userId,
                remarks: dto.remarks,
            },
            include: {
                studentProfile: {
                    include: {
                        user: true,
                    },
                },
                academicYear: true,
            },
        });
    }
    async listFeeDiscounts(companyId, query) {
        return this.prisma.feeDiscount.findMany({
            where: {
                companyId,
                studentId: query.studentId,
                academicYearId: query.academicYearId,
            },
            include: {
                studentProfile: {
                    include: {
                        user: true,
                    },
                },
                academicYear: true,
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async createFeeInvoice(companyId, dto, userId) {
        await this.ensureFinanceUnlocked(companyId);
        const student = await this.prisma.studentProfile.findUnique({
            where: { id: dto.studentId },
        });
        if (!student || student.companyId !== companyId) {
            throw new common_1.NotFoundException('Student not found');
        }
        if (!dto.lines?.length) {
            throw new common_1.BadRequestException('At least one invoice line is required');
        }
        const componentIds = dto.lines.map((line) => line.componentId);
        const components = await this.prisma.feeComponent.findMany({
            where: {
                companyId,
                id: { in: componentIds },
            },
        });
        if (components.length !== componentIds.length) {
            throw new common_1.BadRequestException('One or more fee components are invalid');
        }
        const totalAmount = dto.lines.reduce((sum, line) => sum + Number(line.amount || 0), 0);
        const invoiceNo = `INV-${new Date().getFullYear()}-${Date.now().toString().slice(-6)}`;
        const invoice = await this.prisma.$transaction(async (tx) => {
            const createdInvoice = await tx.feeInvoice.create({
                data: {
                    id: (0, uuid_1.v4)(),
                    companyId,
                    studentId: dto.studentId,
                    invoiceNo,
                    invoiceDate: new Date(),
                    dueDate: new Date(dto.dueDate),
                    status: 'POSTED',
                    totalAmount,
                    paidAmount: 0,
                    balanceAmount: totalAmount,
                    remarks: dto.remarks,
                },
            });
            for (const line of dto.lines) {
                await tx.feeInvoiceLine.create({
                    data: {
                        id: (0, uuid_1.v4)(),
                        companyId,
                        invoiceId: createdInvoice.id,
                        componentId: line.componentId,
                        amount: Number(line.amount),
                        paidAmount: 0,
                        balanceAmount: Number(line.amount),
                    },
                });
            }
            await tx.feeDemand.create({
                data: {
                    id: (0, uuid_1.v4)(),
                    studentId: dto.studentId,
                    companyId,
                    amount: totalAmount,
                    dueDate: new Date(dto.dueDate),
                    status: 'PENDING',
                    description: `Invoice ${invoiceNo}`,
                },
            });
            const ledgerAgg = await tx.studentLedger.aggregate({
                where: { studentId: dto.studentId, companyId },
                _sum: {
                    debit: true,
                    credit: true,
                },
            });
            const totalDebit = (ledgerAgg._sum.debit || 0) + totalAmount;
            const totalCredit = ledgerAgg._sum.credit || 0;
            const nextBalance = totalDebit - totalCredit;
            await tx.studentLedger.create({
                data: {
                    id: (0, uuid_1.v4)(),
                    studentId: dto.studentId,
                    companyId,
                    debit: totalAmount,
                    credit: 0,
                    balance: nextBalance,
                    description: `Invoice posted ${invoiceNo}`,
                    transactionType: 'DEMAND',
                },
            });
            await tx.auditLog.create({
                data: {
                    userId,
                    companyId,
                    action: 'FEE_INVOICE_CREATED',
                    entity: 'FeeInvoice',
                    entityId: createdInvoice.id,
                    newValues: JSON.stringify(createdInvoice),
                },
            });
            return createdInvoice;
        });
        return invoice;
    }
    async getFeeInvoices(companyId, skip = 0, take = 20) {
        return this.prisma.feeInvoice.findMany({
            where: { companyId },
            include: {
                studentProfile: {
                    include: { user: true },
                },
                lines: {
                    include: {
                        component: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
            skip,
            take,
        });
    }
    async getOutstandingAging(companyId) {
        const demands = await this.prisma.feeDemand.findMany({
            where: {
                companyId,
                status: {
                    in: ['PENDING', 'PARTIAL', 'OVERDUE'],
                },
            },
            include: {
                studentProfile: {
                    include: { user: true },
                },
            },
        });
        const now = new Date();
        const buckets = {
            b0_30: 0,
            b31_60: 0,
            b61_90: 0,
            b90_plus: 0,
        };
        for (const demand of demands) {
            const ageDays = Math.max(0, Math.floor((now.getTime() - new Date(demand.dueDate).getTime()) /
                (1000 * 60 * 60 * 24)));
            if (ageDays <= 30)
                buckets.b0_30 += demand.amount;
            else if (ageDays <= 60)
                buckets.b31_60 += demand.amount;
            else if (ageDays <= 90)
                buckets.b61_90 += demand.amount;
            else
                buckets.b90_plus += demand.amount;
        }
        return {
            buckets,
            demands,
            totalOutstanding: demands.reduce((sum, item) => sum + item.amount, 0),
        };
    }
    async getFeeDemandsForCurrentStudent(userId, companyId) {
        const student = await this.prisma.studentProfile.findFirst({
            where: {
                userId,
                companyId,
                isActive: true,
            },
        });
        if (!student) {
            throw new common_1.NotFoundException('Student profile not found');
        }
        const demands = await this.prisma.feeDemand.findMany({
            where: { studentId: student.id, companyId },
            orderBy: { dueDate: 'desc' },
        });
        const totalAmount = demands.reduce((sum, item) => sum + Number(item.amount || 0), 0);
        const pendingAmount = demands
            .filter((item) => ['PENDING', 'PARTIAL', 'OVERDUE'].includes(String(item.status).toUpperCase()))
            .reduce((sum, item) => sum + Number(item.amount || 0), 0);
        const hasOverdue = demands.some((item) => String(item.status).toUpperCase() === 'OVERDUE');
        const status = pendingAmount <= 0 ? 'PAID' : hasOverdue ? 'OVERDUE' : 'PARTIAL';
        return {
            data: demands,
            summary: {
                studentId: student.id,
                totalAmount,
                pendingAmount,
                status,
            },
        };
    }
    async createReportJob(companyId, userId, dto) {
        return this.prisma.reportJob.create({
            data: {
                id: (0, uuid_1.v4)(),
                companyId,
                type: dto.type,
                status: 'QUEUED',
                requestedByUserId: userId,
                payload: dto.payload ? JSON.stringify(dto.payload) : null,
            },
        });
    }
    async listReportJobs(companyId, status) {
        const where = { companyId };
        if (status) {
            where.status = status;
        }
        return this.prisma.reportJob.findMany({
            where,
            orderBy: { createdAt: 'desc' },
            take: 100,
        });
    }
    async refreshStudentDemandStatuses(studentId, companyId, tx) {
        const client = tx || this.prisma;
        const [demands, payments] = await Promise.all([
            client.feeDemand.findMany({
                where: { studentId, companyId },
                orderBy: [{ dueDate: 'asc' }, { createdAt: 'asc' }],
            }),
            client.feePayment.aggregate({
                where: { studentId, companyId, approvalStatus: 'APPROVED' },
                _sum: { amount: true },
            }),
        ]);
        let remainingPayment = Number(payments._sum.amount || 0);
        const now = new Date();
        for (const demand of demands) {
            let nextStatus = 'PENDING';
            if (remainingPayment <= 0) {
                nextStatus = demand.dueDate < now ? 'OVERDUE' : 'PENDING';
            }
            else if (remainingPayment >= demand.amount) {
                nextStatus = 'PAID';
                remainingPayment -= demand.amount;
            }
            else {
                nextStatus = 'PARTIAL';
                remainingPayment = 0;
            }
            if (demand.status !== nextStatus) {
                await client.feeDemand.update({
                    where: { id: demand.id },
                    data: { status: nextStatus },
                });
            }
        }
    }
    getFinancialYear(date) {
        const year = date.getFullYear();
        const month = date.getMonth();
        if (month >= 3) {
            return `${year}-${year + 1}`;
        }
        return `${year - 1}-${year}`;
    }
    buildReceiptNo(paymentDate, paymentId) {
        const yy = paymentDate.getFullYear();
        const mm = `${paymentDate.getMonth() + 1}`.padStart(2, '0');
        const dd = `${paymentDate.getDate()}`.padStart(2, '0');
        const suffix = paymentId.replace(/-/g, '').slice(-6).toUpperCase();
        return `RCPT-${yy}${mm}${dd}-${suffix}`;
    }
    async createOrGetGeneratedReceiptInTransaction(tx, payment, userId) {
        const latestGenerated = await tx.financeReceipt.findFirst({
            where: {
                paymentId: payment.id,
                companyId: payment.companyId,
                action: 'GENERATED',
            },
            orderBy: { createdAt: 'desc' },
        });
        const receiptNo = latestGenerated?.receiptNo ||
            this.buildReceiptNo(payment.paymentDate, payment.id);
        const financialYear = this.getFinancialYear(payment.paymentDate);
        if (latestGenerated) {
            return {
                receiptNo,
                financialYear,
                logId: latestGenerated.id,
            };
        }
        const created = await tx.financeReceipt.create({
            data: {
                receiptNo,
                companyId: payment.companyId,
                studentId: payment.studentId,
                paymentId: payment.id,
                action: 'GENERATED',
                copyType: 'BOTH',
                amount: payment.amount,
                paymentMethod: payment.paymentMethod,
                transactionId: payment.transactionId,
                financialYear,
                createdByUserId: userId,
            },
        });
        return {
            receiptNo,
            financialYear,
            logId: created.id,
        };
    }
    async createFeeDemand(companyId, createFeeDemandDto) {
        const student = await this.prisma.studentProfile.findUnique({
            where: { id: createFeeDemandDto.studentId },
        });
        if (!student || student.companyId !== companyId) {
            throw new common_1.NotFoundException('Student not found');
        }
        const demand = await this.prisma.$transaction(async (tx) => {
            const demandRecord = await tx.feeDemand.create({
                data: {
                    id: (0, uuid_1.v4)(),
                    studentId: createFeeDemandDto.studentId,
                    companyId,
                    amount: createFeeDemandDto.amount,
                    dueDate: new Date(createFeeDemandDto.dueDate),
                    description: createFeeDemandDto.description,
                },
                include: {
                    studentProfile: true,
                },
            });
            const ledgerAgg = await tx.studentLedger.aggregate({
                where: {
                    studentId: createFeeDemandDto.studentId,
                    companyId,
                },
                _sum: {
                    debit: true,
                    credit: true,
                },
            });
            const totalDebit = (ledgerAgg._sum.debit || 0) + createFeeDemandDto.amount;
            const totalCredit = ledgerAgg._sum.credit || 0;
            const newBalance = totalDebit - totalCredit;
            await tx.studentLedger.create({
                data: {
                    id: (0, uuid_1.v4)(),
                    studentId: createFeeDemandDto.studentId,
                    companyId,
                    debit: createFeeDemandDto.amount,
                    credit: 0,
                    balance: newBalance,
                    description: `Fee demand created: ${createFeeDemandDto.description || 'General fee'}`,
                    transactionType: 'DEMAND',
                },
            });
            return demandRecord;
        });
        await this.refreshStudentDemandStatuses(createFeeDemandDto.studentId, companyId);
        return demand;
    }
    async getFeeDemand(demandId, companyId) {
        const demand = await this.prisma.feeDemand.findUnique({
            where: { id: demandId },
            include: {
                studentProfile: {
                    include: {
                        user: true,
                    },
                },
            },
        });
        if (!demand || demand.companyId !== companyId) {
            throw new common_1.NotFoundException('Fee demand not found');
        }
        return demand;
    }
    async getFeeDemandsByStudent(studentId, companyId) {
        const student = await this.prisma.studentProfile.findUnique({
            where: { id: studentId },
        });
        if (!student || student.companyId !== companyId) {
            throw new common_1.NotFoundException('Student not found');
        }
        return this.prisma.feeDemand.findMany({
            where: { studentId, companyId },
            orderBy: { dueDate: 'desc' },
        });
    }
    async getFeeDemandsByCompany(companyId, skip = 0, take = 10) {
        return this.prisma.feeDemand.findMany({
            where: { companyId },
            include: {
                studentProfile: {
                    include: {
                        user: true,
                    },
                },
            },
            skip,
            take,
            orderBy: { createdAt: 'desc' },
        });
    }
    async getFeeDemandCountForCompany(companyId) {
        return this.prisma.feeDemand.count({
            where: { companyId },
        });
    }
    async updateFeeDemand(demandId, companyId, updateFeeDemandDto, userId) {
        const existing = await this.getFeeDemand(demandId, companyId);
        const requestedStatus = updateFeeDemandDto.status;
        const updatePayload = {
            amount: updateFeeDemandDto.amount,
            dueDate: updateFeeDemandDto.dueDate
                ? new Date(updateFeeDemandDto.dueDate)
                : undefined,
            description: updateFeeDemandDto.description,
        };
        if (requestedStatus && requestedStatus !== 'PAID') {
            updatePayload.status = requestedStatus;
        }
        const updated = await this.prisma.feeDemand.update({
            where: { id: demandId },
            data: updatePayload,
            include: {
                studentProfile: true,
            },
        });
        if (requestedStatus === 'PAID') {
            const outstandingForDemand = await this.getOutstandingForDemand(updated.id, updated.studentId, companyId);
            if (outstandingForDemand > 0) {
                await this.recordFeePayment(companyId, {
                    studentId: updated.studentId,
                    amount: outstandingForDemand,
                    paymentMethod: 'CASH',
                    remarks: `Auto-settled via demand status change (${updated.id})`,
                }, userId || 'SYSTEM');
            }
        }
        await this.refreshStudentDemandStatuses(updated.studentId, companyId);
        return this.getFeeDemand(existing.id, companyId);
    }
    async getOutstandingForDemand(demandId, studentId, companyId) {
        const [demands, payments] = await Promise.all([
            this.prisma.feeDemand.findMany({
                where: { studentId, companyId },
                orderBy: [{ dueDate: 'asc' }, { createdAt: 'asc' }],
            }),
            this.prisma.feePayment.aggregate({
                where: { studentId, companyId, approvalStatus: 'APPROVED' },
                _sum: { amount: true },
            }),
        ]);
        let remainingPaid = Number(payments._sum.amount || 0);
        for (const demand of demands) {
            const covered = Math.min(remainingPaid, demand.amount);
            const outstanding = Math.max(demand.amount - covered, 0);
            if (demand.id === demandId) {
                return outstanding;
            }
            remainingPaid = Math.max(remainingPaid - covered, 0);
        }
        return 0;
    }
    async deleteFeeDemand(demandId, companyId) {
        const demand = await this.getFeeDemand(demandId, companyId);
        const deleted = await this.prisma.feeDemand.delete({
            where: { id: demandId },
        });
        await this.refreshStudentDemandStatuses(demand.studentId, companyId);
        return deleted;
    }
    async recordFeePayment(companyId, createFeePaymentDto, userId, actorRoles = []) {
        const student = await this.prisma.studentProfile.findUnique({
            where: { id: createFeePaymentDto.studentId },
        });
        if (!student || student.companyId !== companyId) {
            throw new common_1.NotFoundException('Student not found');
        }
        const normalizedRoles = (actorRoles || []).map((role) => String(role).toUpperCase());
        const canInstantApprove = normalizedRoles.some((role) => ['ADMIN', 'HOD', 'FINANCE'].includes(role));
        if (!canInstantApprove && !createFeePaymentDto.transactionId) {
            throw new common_1.BadRequestException('Transaction ID is required for student/parent payment submissions');
        }
        try {
            const result = await this.prisma.$transaction(async (tx) => {
                await tx.$queryRaw `
          SELECT 1 FROM "fee_payments" 
          WHERE "studentId" = ${createFeePaymentDto.studentId} 
          AND "companyId" = ${companyId} 
          FOR UPDATE
        `;
                const totalFees = await tx.feeDemand.aggregate({
                    where: {
                        studentId: createFeePaymentDto.studentId,
                        companyId,
                    },
                    _sum: { amount: true },
                });
                const totalPayments = await tx.feePayment.aggregate({
                    where: {
                        studentId: createFeePaymentDto.studentId,
                        companyId,
                        approvalStatus: {
                            in: ['PENDING', 'APPROVED'],
                        },
                    },
                    _sum: { amount: true },
                });
                const totalDemanded = Number(totalFees._sum.amount || 0);
                const totalPaid = Number(totalPayments._sum.amount || 0);
                const outstanding = Math.max(totalDemanded - totalPaid, 0);
                if (createFeePaymentDto.amount > outstanding) {
                    throw new common_1.BadRequestException(`Payment amount (${createFeePaymentDto.amount}) exceeds outstanding amount (${outstanding})`);
                }
                const payment = await tx.feePayment.create({
                    data: {
                        id: (0, uuid_1.v4)(),
                        studentId: createFeePaymentDto.studentId,
                        companyId,
                        amount: createFeePaymentDto.amount,
                        paymentMethod: createFeePaymentDto.paymentMethod,
                        transactionId: createFeePaymentDto.transactionId,
                        approvalStatus: canInstantApprove ? 'APPROVED' : 'PENDING',
                        approvedAt: canInstantApprove ? new Date() : null,
                        approvedByUserId: canInstantApprove ? userId || 'SYSTEM' : null,
                        remarks: createFeePaymentDto.remarks,
                    },
                    include: {
                        studentProfile: true,
                    },
                });
                if (!canInstantApprove) {
                    return {
                        payment,
                        receiptInfo: null,
                    };
                }
                const ledgerAgg = await tx.studentLedger.aggregate({
                    where: {
                        studentId: createFeePaymentDto.studentId,
                        companyId,
                    },
                    _sum: {
                        debit: true,
                        credit: true,
                    },
                });
                const totalDebit = ledgerAgg._sum.debit || 0;
                const totalCredit = (ledgerAgg._sum.credit || 0) + createFeePaymentDto.amount;
                const newBalance = totalDebit - totalCredit;
                await tx.studentLedger.create({
                    data: {
                        id: (0, uuid_1.v4)(),
                        studentId: createFeePaymentDto.studentId,
                        companyId,
                        debit: 0,
                        credit: createFeePaymentDto.amount,
                        balance: newBalance,
                        description: `Payment received via ${createFeePaymentDto.paymentMethod}`,
                        transactionType: 'PAYMENT',
                    },
                });
                const receiptInfo = await this.createOrGetGeneratedReceiptInTransaction(tx, {
                    id: payment.id,
                    companyId,
                    studentId: payment.studentId,
                    paymentDate: payment.paymentDate,
                    amount: payment.amount,
                    paymentMethod: payment.paymentMethod,
                    transactionId: payment.transactionId,
                }, userId || 'SYSTEM');
                await this.refreshStudentDemandStatuses(createFeePaymentDto.studentId, companyId, tx);
                return {
                    payment,
                    receiptInfo,
                };
            });
            if (!canInstantApprove) {
                return {
                    ...result.payment,
                    message: 'Payment submitted and pending finance approval',
                };
            }
            if (!result.receiptInfo) {
                throw new common_1.BadRequestException('Receipt generation failed for approved payment');
            }
            this.eventEmitter.emit('finance.receipt.dispatch', {
                paymentId: result.payment.id,
                companyId,
                receiptNo: result.receiptInfo.receiptNo,
            });
            return {
                ...result.payment,
                receiptNo: result.receiptInfo.receiptNo,
                receiptFinancialYear: result.receiptInfo.financialYear,
                emailDispatch: {
                    queued: true,
                },
            };
        }
        catch (error) {
            if (error.code === 'P2002' &&
                error.meta?.target?.includes('transactionId')) {
                throw new common_1.BadRequestException('Payment with this transaction ID already exists (duplicate submission)');
            }
            throw error;
        }
    }
    async sendEmailIfConfigured(to, subject, html) {
        const host = process.env.SMTP_HOST;
        const port = Number(process.env.SMTP_PORT || 587);
        const user = process.env.SMTP_USER;
        const pass = process.env.SMTP_PASS;
        const from = process.env.SMTP_FROM || 'no-reply@education-erp.local';
        if (!host || !user || !pass) {
            return {
                sent: false,
                reason: 'SMTP not configured',
            };
        }
        const transporter = nodemailer.createTransport({
            host,
            port,
            secure: port === 465,
            auth: {
                user,
                pass,
            },
        });
        await transporter.sendMail({
            from,
            to,
            subject,
            html,
        });
        return {
            sent: true,
        };
    }
    async dispatchReceiptEmails(paymentId, companyId, receiptNo) {
        const payment = await this.prisma.feePayment.findUnique({
            where: { id: paymentId },
            include: {
                studentProfile: {
                    include: {
                        user: true,
                    },
                },
            },
        });
        if (!payment || payment.companyId !== companyId) {
            throw new common_1.NotFoundException('Payment not found for receipt email dispatch');
        }
        const parentMaps = await this.prisma.studentParentMap.findMany({
            where: {
                studentId: payment.studentId,
            },
            include: {
                parent: {
                    include: {
                        user: true,
                    },
                },
            },
        });
        const recipients = [
            {
                userId: payment.studentProfile.userId,
                email: payment.studentProfile.user.email,
                name: `${payment.studentProfile.user.firstName} ${payment.studentProfile.user.lastName}`,
                role: 'STUDENT',
            },
            ...parentMaps
                .filter((m) => m.parent?.user?.email)
                .map((m) => ({
                userId: m.parent.user.id,
                email: m.parent.user.email,
                name: `${m.parent.user.firstName} ${m.parent.user.lastName}`,
                role: 'PARENT',
            })),
        ];
        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3001';
        const receiptUrl = `${frontendUrl}/student/fees/receipts/${payment.id}`;
        let emailSentCount = 0;
        const emailFailures = [];
        for (const recipient of recipients) {
            if (!recipient.email)
                continue;
            const subject = `Fee Receipt ${receiptNo}`;
            const html = `
        <div style="font-family: Arial, sans-serif; line-height: 1.5;">
          <h2>Fee Payment Receipt</h2>
          <p>Dear ${recipient.name},</p>
          <p>Your fee payment has been recorded successfully.</p>
          <p><strong>Receipt No:</strong> ${receiptNo}</p>
          <p><strong>Amount:</strong> ${payment.amount}</p>
          <p><strong>Payment Method:</strong> ${payment.paymentMethod}</p>
          <p><strong>Transaction ID:</strong> ${payment.transactionId || '-'}</p>
          <p>You can download your receipt here:</p>
          <p><a href="${receiptUrl}">${receiptUrl}</a></p>
          <p>Regards,<br/>Accounts Department</p>
        </div>
      `;
            try {
                const result = await this.sendEmailIfConfigured(recipient.email, subject, html);
                if (result.sent) {
                    emailSentCount += 1;
                }
                else {
                    emailFailures.push(`${recipient.email}: ${result.reason}`);
                }
            }
            catch (err) {
                emailFailures.push(`${recipient.email}: ${err?.message || 'Unknown error'}`);
            }
            await this.prisma.notification.create({
                data: {
                    userId: recipient.userId,
                    companyId,
                    type: 'FEE',
                    title: 'Fee Receipt Available',
                    message: `Receipt ${receiptNo} is available for download.`,
                    metadata: JSON.stringify({
                        paymentId: payment.id,
                        receiptNo,
                        receiptUrl,
                    }),
                },
            });
        }
        return {
            recipientCount: recipients.length,
            emailSentCount,
            emailFailures,
            receiptUrl,
        };
    }
    async getFeePayment(paymentId, companyId) {
        const payment = await this.prisma.feePayment.findUnique({
            where: { id: paymentId },
            include: {
                studentProfile: {
                    include: {
                        user: true,
                    },
                },
            },
        });
        if (!payment || payment.companyId !== companyId) {
            throw new common_1.NotFoundException('Fee payment not found');
        }
        return payment;
    }
    async approveFeePayment(paymentId, companyId, approverUserId, dto) {
        const payment = await this.prisma.feePayment.findUnique({
            where: { id: paymentId },
            include: {
                studentProfile: true,
            },
        });
        if (!payment || payment.companyId !== companyId) {
            throw new common_1.NotFoundException('Fee payment not found');
        }
        if (payment.approvalStatus === 'APPROVED') {
            return { message: 'Payment already approved', paymentId };
        }
        if (payment.approvalStatus === 'REJECTED') {
            throw new common_1.BadRequestException('Rejected payments cannot be approved');
        }
        if (dto?.transactionId &&
            payment.transactionId &&
            dto.transactionId !== payment.transactionId) {
            throw new common_1.BadRequestException('Provided transaction ID does not match payment record');
        }
        const txResult = await this.prisma.$transaction(async (tx) => {
            const updatedPayment = await tx.feePayment.update({
                where: { id: paymentId },
                data: {
                    approvalStatus: 'APPROVED',
                    approvedAt: new Date(),
                    approvedByUserId: approverUserId,
                    approvalRemarks: dto?.approvalRemarks || null,
                },
            });
            const ledgerAgg = await tx.studentLedger.aggregate({
                where: {
                    studentId: payment.studentId,
                    companyId,
                },
                _sum: {
                    debit: true,
                    credit: true,
                },
            });
            const totalDebit = ledgerAgg._sum.debit || 0;
            const totalCredit = (ledgerAgg._sum.credit || 0) + Number(payment.amount || 0);
            const newBalance = totalDebit - totalCredit;
            await tx.studentLedger.create({
                data: {
                    id: (0, uuid_1.v4)(),
                    studentId: payment.studentId,
                    companyId,
                    debit: 0,
                    credit: Number(payment.amount || 0),
                    balance: newBalance,
                    description: `Payment approved via ${payment.paymentMethod}`,
                    transactionType: 'PAYMENT',
                },
            });
            const receiptInfo = await this.createOrGetGeneratedReceiptInTransaction(tx, {
                id: updatedPayment.id,
                companyId,
                studentId: updatedPayment.studentId,
                paymentDate: updatedPayment.paymentDate,
                amount: updatedPayment.amount,
                paymentMethod: updatedPayment.paymentMethod,
                transactionId: updatedPayment.transactionId,
            }, approverUserId);
            await this.refreshStudentDemandStatuses(payment.studentId, companyId, tx);
            return receiptInfo;
        });
        this.eventEmitter.emit('finance.receipt.dispatch', {
            paymentId,
            companyId,
            receiptNo: txResult.receiptNo,
        });
        return {
            message: 'Payment approved and receipt generated',
            paymentId,
            receiptNo: txResult.receiptNo,
            emailDispatch: {
                queued: true,
            },
        };
    }
    async rejectFeePayment(paymentId, companyId, reviewerUserId, dto) {
        const payment = await this.prisma.feePayment.findUnique({
            where: { id: paymentId },
        });
        if (!payment || payment.companyId !== companyId) {
            throw new common_1.NotFoundException('Fee payment not found');
        }
        if (payment.approvalStatus === 'APPROVED') {
            throw new common_1.BadRequestException('Approved payment cannot be rejected');
        }
        if (dto?.transactionId &&
            payment.transactionId &&
            dto.transactionId !== payment.transactionId) {
            throw new common_1.BadRequestException('Provided transaction ID does not match payment record');
        }
        return this.prisma.feePayment.update({
            where: { id: paymentId },
            data: {
                approvalStatus: 'REJECTED',
                approvedAt: new Date(),
                approvedByUserId: reviewerUserId,
                approvalRemarks: dto?.approvalRemarks || null,
            },
        });
    }
    async getFeePaymentsByStudent(studentId, companyId) {
        const student = await this.prisma.studentProfile.findUnique({
            where: { id: studentId },
        });
        if (!student || student.companyId !== companyId) {
            throw new common_1.NotFoundException('Student not found');
        }
        const payments = await this.prisma.feePayment.findMany({
            where: { studentId, companyId },
            include: {
                financeReceipts: {
                    where: { action: 'GENERATED' },
                    orderBy: { createdAt: 'desc' },
                    take: 1,
                },
            },
            orderBy: { paymentDate: 'desc' },
        });
        return payments.map((payment) => ({
            ...payment,
            receiptNo: payment.financeReceipts?.[0]?.receiptNo || null,
        }));
    }
    async getFeePaymentsForCurrentStudent(userId, companyId) {
        const student = await this.prisma.studentProfile.findFirst({
            where: {
                userId,
                companyId,
                isActive: true,
            },
        });
        if (!student) {
            throw new common_1.NotFoundException('Student profile not found');
        }
        return this.getFeePaymentsByStudent(student.id, companyId);
    }
    async getFeePaymentsByCompany(companyId, skip = 0, take = 10, approvalStatus) {
        const payments = await this.prisma.feePayment.findMany({
            where: {
                companyId,
                approvalStatus: approvalStatus || undefined,
            },
            include: {
                studentProfile: {
                    include: {
                        user: true,
                    },
                },
                financeReceipts: {
                    where: { action: 'GENERATED' },
                    orderBy: { createdAt: 'desc' },
                    take: 1,
                },
            },
            skip,
            take,
            orderBy: { paymentDate: 'desc' },
        });
        return payments.map((payment) => ({
            ...payment,
            receiptNo: payment.financeReceipts?.[0]?.receiptNo || null,
        }));
    }
    async getFeePaymentsCountForCompany(companyId, approvalStatus) {
        return this.prisma.feePayment.count({
            where: {
                companyId,
                approvalStatus: approvalStatus || undefined,
            },
        });
    }
    async generateReceipt(paymentId, companyId, userId) {
        const payment = await this.prisma.feePayment.findUnique({
            where: { id: paymentId },
            include: {
                studentProfile: {
                    include: {
                        user: true,
                    },
                },
            },
        });
        if (!payment || payment.companyId !== companyId) {
            throw new common_1.NotFoundException('Payment not found');
        }
        if (payment.approvalStatus !== 'APPROVED') {
            throw new common_1.BadRequestException('Receipt can be generated only for approved payments');
        }
        const latestGenerated = await this.prisma.financeReceipt.findFirst({
            where: {
                paymentId,
                companyId,
                action: 'GENERATED',
            },
            orderBy: { createdAt: 'desc' },
        });
        const receiptNo = latestGenerated?.receiptNo ||
            this.buildReceiptNo(payment.paymentDate, payment.id);
        const financialYear = this.getFinancialYear(payment.paymentDate);
        const receiptLog = await this.prisma.financeReceipt.create({
            data: {
                receiptNo,
                companyId,
                studentId: payment.studentId,
                paymentId: payment.id,
                action: 'GENERATED',
                copyType: 'BOTH',
                amount: payment.amount,
                paymentMethod: payment.paymentMethod,
                transactionId: payment.transactionId,
                financialYear,
                createdByUserId: userId,
            },
        });
        return {
            message: 'Receipt generated',
            receiptNo,
            financialYear,
            logId: receiptLog.id,
        };
    }
    async logReceiptDownload(paymentId, companyId, userId, receiptNo, copyType = 'BOTH', metadata) {
        const payment = await this.prisma.feePayment.findUnique({
            where: { id: paymentId },
        });
        if (!payment || payment.companyId !== companyId) {
            throw new common_1.NotFoundException('Payment not found');
        }
        if (payment.approvalStatus !== 'APPROVED') {
            throw new common_1.BadRequestException('Receipt download is available only after payment approval');
        }
        const latestGenerated = await this.prisma.financeReceipt.findFirst({
            where: {
                paymentId,
                companyId,
                action: 'GENERATED',
            },
            orderBy: { createdAt: 'desc' },
        });
        const finalReceiptNo = receiptNo ||
            latestGenerated?.receiptNo ||
            this.buildReceiptNo(payment.paymentDate, payment.id);
        const financialYear = this.getFinancialYear(payment.paymentDate);
        const log = await this.prisma.financeReceipt.create({
            data: {
                receiptNo: finalReceiptNo,
                companyId,
                studentId: payment.studentId,
                paymentId: payment.id,
                action: 'DOWNLOADED',
                copyType,
                amount: payment.amount,
                paymentMethod: payment.paymentMethod,
                transactionId: payment.transactionId,
                financialYear,
                createdByUserId: userId,
                metadata,
            },
        });
        return {
            message: 'Receipt download logged',
            receiptNo: finalReceiptNo,
            logId: log.id,
        };
    }
    async getReceiptViewByPayment(paymentId, companyId) {
        const payment = await this.prisma.feePayment.findUnique({
            where: { id: paymentId },
            include: {
                studentProfile: {
                    include: {
                        user: true,
                    },
                },
            },
        });
        if (!payment || payment.companyId !== companyId) {
            throw new common_1.NotFoundException('Payment not found');
        }
        if (payment.approvalStatus !== 'APPROVED') {
            throw new common_1.BadRequestException('Receipt is not available until payment is approved');
        }
        const company = await this.prisma.company.findUnique({
            where: { id: companyId },
        });
        if (!company) {
            throw new common_1.NotFoundException('Company not found');
        }
        const latestGenerated = await this.prisma.financeReceipt.findFirst({
            where: {
                paymentId,
                companyId,
                action: 'GENERATED',
            },
            orderBy: { createdAt: 'desc' },
        });
        const downloadCount = await this.prisma.financeReceipt.count({
            where: {
                paymentId,
                companyId,
                action: 'DOWNLOADED',
            },
        });
        const latestDemand = await this.prisma.feeDemand.findFirst({
            where: {
                studentId: payment.studentId,
                companyId,
            },
            orderBy: {
                dueDate: 'desc',
            },
        });
        return {
            receiptNo: latestGenerated?.receiptNo ||
                this.buildReceiptNo(payment.paymentDate, payment.id),
            financialYear: this.getFinancialYear(payment.paymentDate),
            generatedAt: latestGenerated?.createdAt || payment.paymentDate,
            downloadCount,
            company: {
                id: company.id,
                name: company.name,
                email: company.email,
                phone: company.phone,
                address: company.address,
                city: company.city,
                state: company.state,
                country: company.country,
                postalCode: company.postalCode,
                logo: company.logo,
                receiptSealUrl: company.receiptSealUrl,
                receiptSignUrl: company.receiptSignUrl,
                receiptAccountantName: company.receiptAccountantName,
                receiptFooterNote: company.receiptFooterNote,
            },
            student: {
                id: payment.studentProfile.id,
                name: `${payment.studentProfile.user.firstName} ${payment.studentProfile.user.lastName}`,
                email: payment.studentProfile.user.email,
                phone: payment.studentProfile.user.phone,
                registrationNo: payment.studentProfile.registrationNo,
                class: payment.studentProfile.studentClass,
            },
            payment: {
                id: payment.id,
                amount: payment.amount,
                paymentDate: payment.paymentDate,
                paymentMethod: payment.paymentMethod,
                transactionId: payment.transactionId,
                remarks: payment.remarks,
            },
            feeDetails: {
                description: latestDemand?.description || 'Fee Payment',
                dueDate: latestDemand?.dueDate,
                status: latestDemand?.status,
            },
        };
    }
    async getReceiptBranding(companyId) {
        const company = await this.prisma.company.findUnique({
            where: { id: companyId },
            select: {
                id: true,
                name: true,
                receiptSealUrl: true,
                receiptSignUrl: true,
                receiptAccountantName: true,
                receiptFooterNote: true,
            },
        });
        if (!company) {
            throw new common_1.NotFoundException('Company not found');
        }
        return company;
    }
    async updateReceiptBranding(companyId, dto) {
        const company = await this.prisma.company.findUnique({
            where: { id: companyId },
        });
        if (!company) {
            throw new common_1.NotFoundException('Company not found');
        }
        return this.prisma.company.update({
            where: { id: companyId },
            data: {
                receiptSealUrl: dto.receiptSealUrl,
                receiptSignUrl: dto.receiptSignUrl,
                receiptAccountantName: dto.receiptAccountantName,
                receiptFooterNote: dto.receiptFooterNote,
            },
        });
    }
    async getReceiptLogs(companyId, financialYear, skip = 0, take = 50) {
        const where = { companyId };
        if (financialYear)
            where.financialYear = financialYear;
        const logs = await this.prisma.financeReceipt.findMany({
            where,
            include: {
                studentProfile: {
                    include: {
                        user: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
            skip,
            take,
        });
        const total = await this.prisma.financeReceipt.count({ where });
        return {
            data: logs,
            pagination: {
                total,
                skip,
                take,
            },
        };
    }
    async exportReceiptLogs(companyId, financialYear, format = 'csv') {
        const where = { companyId };
        if (financialYear)
            where.financialYear = financialYear;
        const logs = await this.prisma.financeReceipt.findMany({
            where,
            include: {
                studentProfile: {
                    include: {
                        user: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
        const rows = logs.map((log) => ({
            Date: new Date(log.createdAt).toISOString(),
            ReceiptNo: log.receiptNo,
            PaymentId: log.paymentId,
            Action: log.action,
            CopyType: log.copyType,
            StudentName: `${log.studentProfile?.user?.firstName || ''} ${log.studentProfile?.user?.lastName || ''}`.trim(),
            RegistrationNo: log.studentProfile?.registrationNo || '',
            Amount: log.amount,
            PaymentMethod: log.paymentMethod,
            TransactionId: log.transactionId || '',
            FinancialYear: log.financialYear,
            CreatedByUserId: log.createdByUserId || '',
        }));
        const yearLabel = financialYear || 'all-years';
        if (format === 'xlsx') {
            const ws = XLSX.utils.json_to_sheet(rows);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, 'receipt_logs');
            const buffer = XLSX.write(wb, {
                type: 'buffer',
                bookType: 'xlsx',
            });
            return {
                fileName: `finance-receipts-${yearLabel}.xlsx`,
                contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                base64: buffer.toString('base64'),
                totalRows: rows.length,
            };
        }
        const headers = Object.keys(rows[0] || {
            Date: '',
            ReceiptNo: '',
            PaymentId: '',
            Action: '',
            CopyType: '',
            StudentName: '',
            RegistrationNo: '',
            Amount: '',
            PaymentMethod: '',
            TransactionId: '',
            FinancialYear: '',
            CreatedByUserId: '',
        });
        const csvEscape = (value) => {
            const str = value === null || value === undefined ? '' : String(value);
            if (str.includes(',') || str.includes('"') || str.includes('\n')) {
                return `"${str.replace(/"/g, '""')}"`;
            }
            return str;
        };
        const body = rows.map((row) => headers.map((h) => csvEscape(row[h])).join(','));
        const csvContent = [headers.join(','), ...body].join('\n');
        return {
            fileName: `finance-receipts-${yearLabel}.csv`,
            contentType: 'text/csv',
            base64: Buffer.from(csvContent, 'utf8').toString('base64'),
            totalRows: rows.length,
        };
    }
    async addLedgerEntry(studentId, companyId, entryData) {
        const student = await this.prisma.studentProfile.findUnique({
            where: { id: studentId },
        });
        if (!student || student.companyId !== companyId) {
            throw new common_1.NotFoundException('Student not found');
        }
        return this.prisma.$transaction(async (tx) => {
            const ledgerAgg = await tx.studentLedger.aggregate({
                where: { studentId, companyId },
                _sum: {
                    debit: true,
                    credit: true,
                },
            });
            const debit = entryData.debit || 0;
            const credit = entryData.credit || 0;
            const totalDebit = (ledgerAgg._sum.debit || 0) + debit;
            const totalCredit = (ledgerAgg._sum.credit || 0) + credit;
            const newBalance = totalDebit - totalCredit;
            return tx.studentLedger.create({
                data: {
                    id: (0, uuid_1.v4)(),
                    studentId,
                    companyId,
                    debit,
                    credit,
                    balance: newBalance,
                    description: entryData.description,
                    transactionType: entryData.transactionType,
                },
            });
        });
    }
    async getStudentLedger(studentId, companyId) {
        const student = await this.prisma.studentProfile.findUnique({
            where: { id: studentId },
        });
        if (!student || student.companyId !== companyId) {
            throw new common_1.NotFoundException('Student not found');
        }
        const entries = await this.prisma.studentLedger.findMany({
            where: { studentId, companyId },
            orderBy: { createdAt: 'desc' },
        });
        const currentBalance = entries.length > 0 ? entries[0].balance : 0;
        return {
            studentId,
            currentBalance,
            entries,
        };
    }
    async getStudentFinancialSummary(studentId, companyId) {
        const student = await this.prisma.studentProfile.findUnique({
            where: { id: studentId },
        });
        if (!student || student.companyId !== companyId) {
            throw new common_1.NotFoundException('Student not found');
        }
        const demands = await this.prisma.feeDemand.findMany({
            where: { studentId, companyId },
        });
        const payments = await this.prisma.feePayment.findMany({
            where: { studentId, companyId, approvalStatus: 'APPROVED' },
        });
        const pendingPayments = await this.prisma.feePayment.count({
            where: { studentId, companyId, approvalStatus: 'PENDING' },
        });
        const totalDemanded = demands.reduce((sum, d) => sum + d.amount, 0);
        const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
        const balance = totalDemanded - totalPaid;
        const pendingDemands = demands.filter((d) => d.status === 'PENDING' || d.status === 'PARTIAL');
        const pendingAmount = Math.max(balance, 0);
        const overpaidAmount = Math.max(totalPaid - totalDemanded, 0);
        return {
            studentId,
            totalDemanded,
            totalPaid,
            balance,
            totalPendingDemands: pendingDemands.length,
            pendingAmount,
            overpaidAmount,
            demands: demands.length,
            payments: payments.length,
            pendingApprovals: pendingPayments,
        };
    }
    async deleteFeePayment(paymentId, companyId) {
        const payment = await this.getFeePayment(paymentId, companyId);
        const deleted = await this.prisma.feePayment.delete({
            where: { id: paymentId },
        });
        await this.refreshStudentDemandStatuses(payment.studentId, companyId);
        return deleted;
    }
    async recalculateLedgerBalances(studentId, companyId) {
        const student = await this.prisma.studentProfile.findUnique({
            where: { id: studentId },
        });
        if (!student || student.companyId !== companyId) {
            throw new common_1.NotFoundException('Student not found');
        }
        const entries = await this.prisma.studentLedger.findMany({
            where: { studentId, companyId },
            orderBy: { createdAt: 'asc' },
        });
        if (entries.length === 0) {
            return { message: 'No ledger entries to recalculate', processed: 0 };
        }
        let runningBalance = 0;
        let processed = 0;
        for (const entry of entries) {
            const newBalance = runningBalance + entry.debit - entry.credit;
            if (newBalance !== entry.balance) {
                await this.prisma.studentLedger.update({
                    where: { id: entry.id },
                    data: { balance: newBalance },
                });
                processed++;
            }
            runningBalance = newBalance;
        }
        return {
            message: 'Ledger balances recalculated',
            processed,
            currentBalance: runningBalance,
        };
    }
    async clearCorruptedLedger(studentId, companyId) {
        const student = await this.prisma.studentProfile.findUnique({
            where: { id: studentId },
        });
        if (!student || student.companyId !== companyId) {
            throw new common_1.NotFoundException('Student not found');
        }
        const result = await this.prisma.studentLedger.deleteMany({
            where: { studentId, companyId },
        });
        return {
            message: 'Corrupted ledger entries cleared',
            deletedCount: result.count,
        };
    }
};
exports.FinanceService = FinanceService;
exports.FinanceService = FinanceService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        event_emitter_1.EventEmitter2])
], FinanceService);
//# sourceMappingURL=finance.service.js.map