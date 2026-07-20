import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { PrismaService } from '@/common/database/prisma.service';
import { v4 as uuidv4 } from 'uuid';
import * as XLSX from 'xlsx';
import * as nodemailer from 'nodemailer';
import {
  CreateFeeDemandDto,
  UpdateFeeDemandDto,
  CreateFeePaymentDto,
  CreateFeeComponentDto,
  UpdateFeeComponentDto,
  CreateFeeInvoiceDto,
  ReviewFeePaymentDto,
  CreateReportJobDto,
  CreateFeeStructureDto,
  ListFeeStructuresQueryDto,
  CreateFeeDiscountDto,
  ListFeeDiscountsQueryDto,
  CreateFeeAllocationDto,
  ListFeeAllocationsQueryDto,
  CreateFeeCreditNoteDto,
  ListFeeCreditNotesQueryDto,
  StudentLedgerEntryDto,
  UpdateReceiptBrandingDto,
  UpdateFeePolicyDto,
  CreateScholarshipDisbursementDto,
  CreateWaiverRequestDto,
  ReviewWaiverRequestDto,
  AllocatePaymentToInstallmentDto,
  ChequeBounceDto,
  GatewayCallbackDto,
  CreateRefundDto,
  BulkCreateFeeDemandDto,
  ConfigureReceiptSequenceDto,
  ImportBankStatementDto,
} from '@/modules/finance/dtos/finance.dto';
import { join } from 'path';
import { promises as fs } from 'fs';
import { IdentityGeneratorService } from '@/common/services/identity-generator.service';

type FeeCategory = 'GENERAL' | 'SC_ST' | 'OBC';

@Injectable()
export class FinanceService {
  constructor(
    private prisma: PrismaService,
    private eventEmitter: EventEmitter2,
    private identityGenerator: IdentityGeneratorService,
  ) {}

  private readonly defaultPolicyByCategory: Record<FeeCategory, number> = {
    GENERAL: 140000,
    SC_ST: 0,
    OBC: 70000,
  };

  private async ensureDefaultFeePolicies(companyId: string, tx?: any) {
    const client = tx || this.prisma;
    const categories = Object.keys(
      this.defaultPolicyByCategory,
    ) as FeeCategory[];

    await Promise.all(
      categories.map((category) =>
        client.feePolicy.upsert({
          where: {
            companyId_category: {
              companyId,
              category,
            },
          },
          update: {},
          create: {
            id: uuidv4(),
            companyId,
            category,
            defaultAmount: this.defaultPolicyByCategory[category],
            isActive: true,
          },
        }),
      ),
    );
  }

  async getFeePolicies(companyId: string) {
    await this.ensureDefaultFeePolicies(companyId);

    return this.prisma.feePolicy.findMany({
      where: { companyId },
      orderBy: { category: 'asc' },
    });
  }

  async updateFeePolicy(
    companyId: string,
    category: FeeCategory,
    dto: UpdateFeePolicyDto,
  ) {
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
        id: uuidv4(),
        companyId,
        category,
        defaultAmount: dto.amount,
        isActive: dto.isActive ?? true,
      },
    });
  }

  async getDefaultFeeAmountForCategory(
    companyId: string,
    category: FeeCategory,
    tx?: any,
  ): Promise<number> {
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

  private async ensureFinanceUnlocked(companyId: string) {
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
      throw new BadRequestException(
        `Finance operations are locked for session ${activeSession.code}`,
      );
    }
  }

  async createFeeComponent(companyId: string, dto: CreateFeeComponentDto) {
    await this.ensureFinanceUnlocked(companyId);

    return this.prisma.feeComponent.create({
      data: {
        id: uuidv4(),
        companyId,
        code: dto.code.trim().toUpperCase(),
        name: dto.name.trim(),
        description: dto.description,
        isMandatory: dto.isMandatory ?? true,
        isActive: dto.isActive ?? true,
      },
    });
  }

  async getFeeComponents(companyId: string) {
    return this.prisma.feeComponent.findMany({
      where: { companyId },
      orderBy: [{ isActive: 'desc' }, { name: 'asc' }],
    });
  }

  async updateFeeComponent(
    companyId: string,
    componentId: string,
    dto: UpdateFeeComponentDto,
  ) {
    await this.ensureFinanceUnlocked(companyId);

    const component = await this.prisma.feeComponent.findUnique({
      where: { id: componentId },
    });

    if (!component || component.companyId !== companyId) {
      throw new NotFoundException('Fee component not found');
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

  async createFeeStructure(companyId: string, dto: CreateFeeStructureDto) {
    await this.ensureFinanceUnlocked(companyId);

    if (dto.academicYearId) {
      const year = await this.prisma.academicYear.findUnique({
        where: { id: dto.academicYearId },
      });

      if (!year || year.companyId !== companyId) {
        throw new NotFoundException('Academic year not found');
      }
    }

    if (dto.installments?.length) {
      const numberSet = new Set(
        dto.installments.map((item) => item.installmentNumber),
      );
      if (numberSet.size !== dto.installments.length) {
        throw new BadRequestException('Installment numbers must be unique');
      }

      const installmentTotal = dto.installments.reduce(
        (sum, item) => sum + Number(item.amount || 0),
        0,
      );
      if (Math.abs(installmentTotal - Number(dto.totalAmount || 0)) > 0.01) {
        throw new BadRequestException(
          'Installment total must match fee structure total amount',
        );
      }
    }

    return this.prisma.$transaction(async (tx) => {
      const structure = await (tx as any).feeStructure.create({
        data: {
          id: uuidv4(),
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
        await (tx as any).feeInstallment.createMany({
          data: dto.installments.map((item) => ({
            id: uuidv4(),
            feeStructureId: structure.id,
            installmentNumber: item.installmentNumber,
            amount: Number(item.amount),
            dueDate: new Date(item.dueDate),
            label: item.label,
          })),
        });
      }

      return (tx as any).feeStructure.findUnique({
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

  async listFeeStructures(companyId: string, query: ListFeeStructuresQueryDto) {
    return (this.prisma as any).feeStructure.findMany({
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

  async createFeeDiscount(
    companyId: string,
    userId: string,
    dto: CreateFeeDiscountDto,
  ) {
    await this.ensureFinanceUnlocked(companyId);

    const student = await this.prisma.studentProfile.findUnique({
      where: { id: dto.studentId },
    });

    if (!student || student.companyId !== companyId || !student.isActive) {
      throw new NotFoundException('Student not found');
    }

    if (dto.academicYearId) {
      const year = await this.prisma.academicYear.findUnique({
        where: { id: dto.academicYearId },
      });

      if (!year || year.companyId !== companyId) {
        throw new NotFoundException('Academic year not found');
      }
    }

    if (dto.discountType === 'PERCENT' && dto.amount > 100) {
      throw new BadRequestException('Percentage discount cannot exceed 100');
    }

    const duplicate = await (this.prisma as any).feeDiscount.findFirst({
      where: {
        companyId,
        studentId: dto.studentId,
        academicYearId: dto.academicYearId ?? null,
        name: dto.name.trim(),
      },
    });

    if (duplicate) {
      throw new ConflictException(
        'A discount with this name already exists for the student',
      );
    }

    return (this.prisma as any).feeDiscount.create({
      data: {
        id: uuidv4(),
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

  async listFeeDiscounts(companyId: string, query: ListFeeDiscountsQueryDto) {
    return (this.prisma as any).feeDiscount.findMany({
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

  async createFeeInvoice(
    companyId: string,
    dto: CreateFeeInvoiceDto,
    userId: string,
  ) {
    await this.ensureFinanceUnlocked(companyId);

    const student = await this.prisma.studentProfile.findUnique({
      where: { id: dto.studentId },
    });

    if (!student || student.companyId !== companyId) {
      throw new NotFoundException('Student not found');
    }

    if (!dto.lines?.length) {
      throw new BadRequestException('At least one invoice line is required');
    }

    const componentIds = dto.lines.map((line) => line.componentId);
    const components = await this.prisma.feeComponent.findMany({
      where: {
        companyId,
        id: { in: componentIds },
      },
    });

    if (components.length !== componentIds.length) {
      throw new BadRequestException('One or more fee components are invalid');
    }

    const totalAmount = dto.lines.reduce(
      (sum, line) => sum + Number(line.amount || 0),
      0,
    );
    const invoice = await this.prisma.$transaction(async (tx) => {
      const invoiceNo = await this.identityGenerator.generateInvoiceNumber(
        companyId,
        new Date(),
        tx,
      );
      const createdInvoice = await tx.feeInvoice.create({
        data: {
          id: uuidv4(),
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
            id: uuidv4(),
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
          id: uuidv4(),
          studentId: dto.studentId,
          companyId,
          amount: totalAmount,
          dueDate: new Date(dto.dueDate),
          status: 'PENDING',
          description: `Invoice ${invoiceNo}`,
        },
      });

      // CRITICAL: Compute balance as SUM(debit) - SUM(credit) within transaction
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
          id: uuidv4(),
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

  async getFeeInvoices(companyId: string, skip = 0, take = 20) {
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

  async createFeeAllocation(companyId: string, dto: CreateFeeAllocationDto) {
    await this.ensureFinanceUnlocked(companyId);

    const [payment, invoice] = await Promise.all([
      this.prisma.feePayment.findUnique({ where: { id: dto.paymentId } }),
      this.prisma.feeInvoice.findUnique({ where: { id: dto.invoiceId } }),
    ]);

    if (!payment || payment.companyId !== companyId) {
      throw new NotFoundException('Fee payment not found');
    }

    if (!invoice || invoice.companyId !== companyId) {
      throw new NotFoundException('Fee invoice not found');
    }

    if (payment.approvalStatus !== 'APPROVED') {
      throw new BadRequestException('Only approved payments can be allocated');
    }

    if (payment.studentId !== invoice.studentId) {
      throw new BadRequestException(
        'Payment and invoice must belong to the same student',
      );
    }

    let invoiceLine: any = null;
    if (dto.invoiceLineId) {
      invoiceLine = await this.prisma.feeInvoiceLine.findUnique({
        where: { id: dto.invoiceLineId },
      });

      if (!invoiceLine || invoiceLine.invoiceId !== invoice.id) {
        throw new BadRequestException(
          'Invoice line is invalid for this invoice',
        );
      }
    }

    const allocatedSum = await this.prisma.feeAllocation.aggregate({
      where: {
        companyId,
        paymentId: payment.id,
      },
      _sum: {
        allocatedAmount: true,
      },
    });

    const alreadyAllocated = Number(allocatedSum._sum.allocatedAmount || 0);
    const availablePaymentAmount =
      Number(payment.amount || 0) - alreadyAllocated;

    if (dto.allocatedAmount > availablePaymentAmount) {
      throw new BadRequestException(
        'Allocation exceeds unallocated payment amount',
      );
    }

    if (dto.allocatedAmount > Number(invoice.balanceAmount || 0)) {
      throw new BadRequestException('Allocation exceeds invoice balance');
    }

    if (
      invoiceLine &&
      dto.allocatedAmount > Number(invoiceLine.balanceAmount || 0)
    ) {
      throw new BadRequestException('Allocation exceeds invoice line balance');
    }

    return this.prisma.$transaction(async (tx) => {
      const allocation = await tx.feeAllocation.create({
        data: {
          id: uuidv4(),
          companyId,
          paymentId: payment.id,
          invoiceId: invoice.id,
          invoiceLineId: dto.invoiceLineId,
          allocatedAmount: Number(dto.allocatedAmount),
        },
        include: {
          feePayment: true,
          invoice: true,
          invoiceLine: true,
        },
      });

      const nextInvoicePaid =
        Number(invoice.paidAmount || 0) + Number(dto.allocatedAmount);
      const nextInvoiceBalance = Math.max(
        Number(invoice.balanceAmount || 0) - Number(dto.allocatedAmount),
        0,
      );

      await tx.feeInvoice.update({
        where: { id: invoice.id },
        data: {
          paidAmount: nextInvoicePaid,
          balanceAmount: nextInvoiceBalance,
          status: nextInvoiceBalance <= 0 ? 'PAID' : 'PARTIALLY_PAID',
        },
      });

      if (invoiceLine) {
        const nextLinePaid =
          Number(invoiceLine.paidAmount || 0) + Number(dto.allocatedAmount);
        const nextLineBalance = Math.max(
          Number(invoiceLine.balanceAmount || 0) - Number(dto.allocatedAmount),
          0,
        );

        await tx.feeInvoiceLine.update({
          where: { id: invoiceLine.id },
          data: {
            paidAmount: nextLinePaid,
            balanceAmount: nextLineBalance,
          },
        });
      }

      return allocation;
    });
  }

  async listFeeAllocations(
    companyId: string,
    query: ListFeeAllocationsQueryDto,
  ) {
    return this.prisma.feeAllocation.findMany({
      where: {
        companyId,
        paymentId: query.paymentId,
        invoiceId: query.invoiceId,
        invoice: query.studentId
          ? {
              studentId: query.studentId,
            }
          : undefined,
      },
      include: {
        feePayment: true,
        invoice: {
          include: {
            studentProfile: {
              include: {
                user: true,
              },
            },
          },
        },
        invoiceLine: {
          include: {
            component: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createFeeCreditNote(
    companyId: string,
    userId: string,
    dto: CreateFeeCreditNoteDto,
  ) {
    await this.ensureFinanceUnlocked(companyId);

    const invoice = await this.prisma.feeInvoice.findUnique({
      where: { id: dto.invoiceId },
      include: {
        studentProfile: true,
      },
    });

    if (!invoice || invoice.companyId !== companyId) {
      throw new NotFoundException('Fee invoice not found');
    }

    if (dto.amount > Number(invoice.balanceAmount || 0)) {
      throw new BadRequestException(
        'Credit note amount exceeds invoice balance',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      const creditNote = await tx.feeCreditNote.create({
        data: {
          id: uuidv4(),
          companyId,
          invoiceId: invoice.id,
          amount: Number(dto.amount),
          reason: dto.reason.trim(),
          createdByUserId: userId,
        },
      });

      const nextTotal = Math.max(
        Number(invoice.totalAmount || 0) - Number(dto.amount),
        0,
      );
      const nextBalance = Math.max(
        Number(invoice.balanceAmount || 0) - Number(dto.amount),
        0,
      );

      await tx.feeInvoice.update({
        where: { id: invoice.id },
        data: {
          totalAmount: nextTotal,
          balanceAmount: nextBalance,
          status: nextBalance <= 0 ? 'PAID' : invoice.status,
        },
      });

      const ledgerAgg = await tx.studentLedger.aggregate({
        where: {
          companyId,
          studentId: invoice.studentId,
        },
        _sum: {
          debit: true,
          credit: true,
        },
      });

      const totalDebit = Number(ledgerAgg._sum.debit || 0);
      const totalCredit =
        Number(ledgerAgg._sum.credit || 0) + Number(dto.amount);
      const nextLedgerBalance = totalDebit - totalCredit;

      await tx.studentLedger.create({
        data: {
          id: uuidv4(),
          studentId: invoice.studentId,
          companyId,
          debit: 0,
          credit: Number(dto.amount),
          balance: nextLedgerBalance,
          description: `Credit note applied on invoice ${invoice.invoiceNo}: ${dto.reason.trim()}`,
          transactionType: 'ADJUSTMENT',
        },
      });

      return creditNote;
    });
  }

  async listFeeCreditNotes(
    companyId: string,
    query: ListFeeCreditNotesQueryDto,
  ) {
    return this.prisma.feeCreditNote.findMany({
      where: {
        companyId,
        invoiceId: query.invoiceId,
        invoice: query.studentId
          ? {
              studentId: query.studentId,
            }
          : undefined,
      },
      include: {
        invoice: {
          include: {
            studentProfile: {
              include: {
                user: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getOutstandingAging(companyId: string) {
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
      const ageDays = Math.max(
        0,
        Math.floor(
          (now.getTime() - new Date(demand.dueDate).getTime()) /
            (1000 * 60 * 60 * 24),
        ),
      );

      if (ageDays <= 30) buckets.b0_30 += demand.amount;
      else if (ageDays <= 60) buckets.b31_60 += demand.amount;
      else if (ageDays <= 90) buckets.b61_90 += demand.amount;
      else buckets.b90_plus += demand.amount;
    }

    return {
      buckets,
      demands,
      totalOutstanding: demands.reduce((sum, item) => sum + item.amount, 0),
    };
  }

  async getFeeDemandsForCurrentStudent(userId: string, companyId: string) {
    const student = await this.prisma.studentProfile.findFirst({
      where: {
        userId,
        companyId,
        isActive: true,
      },
    });

    if (!student) {
      throw new NotFoundException('Student profile not found');
    }

    const demands = await this.prisma.feeDemand.findMany({
      where: { studentId: student.id, companyId },
      orderBy: { dueDate: 'desc' },
    });

    const totalAmount = demands.reduce(
      (sum, item) => sum + Number(item.amount || 0),
      0,
    );
    const pendingAmount = demands
      .filter((item) =>
        ['PENDING', 'PARTIAL', 'OVERDUE'].includes(
          String(item.status).toUpperCase(),
        ),
      )
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);

    const hasOverdue = demands.some(
      (item) => String(item.status).toUpperCase() === 'OVERDUE',
    );
    const status =
      pendingAmount <= 0 ? 'PAID' : hasOverdue ? 'OVERDUE' : 'PARTIAL';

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

  async createReportJob(
    companyId: string,
    userId: string,
    dto: CreateReportJobDto,
  ) {
    return this.prisma.reportJob.create({
      data: {
        id: uuidv4(),
        companyId,
        type: dto.type,
        status: 'QUEUED',
        requestedByUserId: userId,
        payload: dto.payload ? JSON.stringify(dto.payload) : null,
      },
    });
  }

  async listReportJobs(companyId: string, status?: string) {
    const where: any = { companyId };
    if (status) {
      where.status = status as any; // Status comes from query parameter, validate at endpoint
    }

    return this.prisma.reportJob.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  async refreshStudentDemandStatuses(
    studentId: string,
    companyId: string,
    tx?: any,
  ) {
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
      let nextStatus: 'PENDING' | 'PAID' | 'PARTIAL' | 'OVERDUE' = 'PENDING';

      if (remainingPayment <= 0) {
        nextStatus = demand.dueDate < now ? 'OVERDUE' : 'PENDING';
      } else if (remainingPayment >= demand.amount) {
        nextStatus = 'PAID';
        remainingPayment -= demand.amount;
      } else {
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

  private getFinancialYear(date: Date): string {
    const year = date.getFullYear();
    const month = date.getMonth(); // 0-indexed
    if (month >= 3) {
      return `${year}-${year + 1}`;
    }
    return `${year - 1}-${year}`;
  }

  private async createOrGetGeneratedReceiptInTransaction(
    tx: any,
    payment: {
      id: string;
      companyId: string;
      studentId: string;
      paymentDate: Date;
      amount: number;
      paymentMethod: string;
      transactionId?: string | null;
    },
    userId: string,
  ) {
    const latestGenerated = await tx.financeReceipt.findFirst({
      where: {
        paymentId: payment.id,
        companyId: payment.companyId,
        action: 'GENERATED',
      },
      orderBy: { createdAt: 'desc' },
    });

    const receiptNo =
      latestGenerated?.receiptNo ||
      (await this.identityGenerator.generateReceiptNumber(
        payment.companyId,
        payment.paymentDate,
        tx,
      ));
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

  // FEE DEMAND METHODS
  async createFeeDemand(
    companyId: string,
    createFeeDemandDto: CreateFeeDemandDto,
  ) {
    // Verify student exists
    const student = await this.prisma.studentProfile.findUnique({
      where: { id: createFeeDemandDto.studentId },
    });

    if (!student || student.companyId !== companyId) {
      throw new NotFoundException('Student not found');
    }

    // CRITICAL: Wrap feeDemand creation and ledger entry in atomic transaction
    // Compute balance as SUM(debit) - SUM(credit) inside transaction
    const demand = await this.prisma.$transaction(async (tx) => {
      const demandRecord = await tx.feeDemand.create({
        data: {
          id: uuidv4(),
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

      // CRITICAL: Compute balance as SUM(debit) - SUM(credit) within transaction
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

      const totalDebit =
        (ledgerAgg._sum.debit || 0) + createFeeDemandDto.amount;
      const totalCredit = ledgerAgg._sum.credit || 0;
      const newBalance = totalDebit - totalCredit;

      // Add ledger entry within same transaction
      await tx.studentLedger.create({
        data: {
          id: uuidv4(),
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

    await this.refreshStudentDemandStatuses(
      createFeeDemandDto.studentId,
      companyId,
    );

    return demand;
  }

  async getFeeDemand(demandId: string, companyId: string) {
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
      throw new NotFoundException('Fee demand not found');
    }

    return demand;
  }

  async getFeeDemandsByStudent(studentId: string, companyId: string) {
    const student = await this.prisma.studentProfile.findUnique({
      where: { id: studentId },
    });

    if (!student || student.companyId !== companyId) {
      throw new NotFoundException('Student not found');
    }

    return this.prisma.feeDemand.findMany({
      where: { studentId, companyId },
      orderBy: { dueDate: 'desc' },
    });
  }

  async getFeeDemandsByCompany(companyId: string, skip = 0, take = 10) {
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

  async getFeeDemandCountForCompany(companyId: string): Promise<number> {
    return this.prisma.feeDemand.count({
      where: { companyId },
    });
  }

  async updateFeeDemand(
    demandId: string,
    companyId: string,
    updateFeeDemandDto: UpdateFeeDemandDto,
    userId?: string,
  ) {
    // Validate demand exists
    const existing = await this.getFeeDemand(demandId, companyId);

    const requestedStatus = updateFeeDemandDto.status;
    const updatePayload: any = {
      amount: updateFeeDemandDto.amount,
      dueDate: updateFeeDemandDto.dueDate
        ? new Date(updateFeeDemandDto.dueDate)
        : undefined,
      description: updateFeeDemandDto.description,
    };

    // For non-PAID status edits, allow explicit status updates.
    // PAID status is derived from payment allocation and handled below.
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
      const outstandingForDemand = await this.getOutstandingForDemand(
        updated.id,
        updated.studentId,
        companyId,
      );

      if (outstandingForDemand > 0) {
        await this.recordFeePayment(
          companyId,
          {
            studentId: updated.studentId,
            amount: outstandingForDemand,
            paymentMethod: 'CASH',
            remarks: `Auto-settled via demand status change (${updated.id})`,
          },
          userId || 'SYSTEM',
        );
      }
    }

    await this.refreshStudentDemandStatuses(updated.studentId, companyId);
    return this.getFeeDemand(existing.id, companyId);
  }

  private async getOutstandingForDemand(
    demandId: string,
    studentId: string,
    companyId: string,
  ): Promise<number> {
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

  async deleteFeeDemand(demandId: string, companyId: string) {
    // Validate demand exists
    const demand = await this.getFeeDemand(demandId, companyId);

    const deleted = await this.prisma.feeDemand.delete({
      where: { id: demandId },
    });

    await this.refreshStudentDemandStatuses(demand.studentId, companyId);
    return deleted;
  }

  // FEE PAYMENT METHODS
  async recordFeePayment(
    companyId: string,
    createFeePaymentDto: CreateFeePaymentDto,
    userId?: string,
    actorRoles: string[] = [],
  ) {
    // Verify student exists
    const student = await this.prisma.studentProfile.findUnique({
      where: { id: createFeePaymentDto.studentId },
    });

    if (!student || student.companyId !== companyId) {
      throw new NotFoundException('Student not found');
    }

    const normalizedRoles = (actorRoles || []).map((role) =>
      String(role).toUpperCase(),
    );
    const canInstantApprove = normalizedRoles.some((role) =>
      ['ADMIN', 'HOD', 'FINANCE'].includes(role),
    );

    if (!canInstantApprove && !createFeePaymentDto.transactionId) {
      throw new BadRequestException(
        'Transaction ID is required for student/parent payment submissions',
      );
    }

    // Use transaction to ensure atomicity with row-level locking
    try {
      const result = await this.prisma.$transaction(async (tx) => {
        // CRITICAL: Acquire row-level lock on feePayment for this student to prevent race conditions
        // SELECT FOR UPDATE via $queryRaw ensures serialization of concurrent payments
        await tx.$queryRaw`
          SELECT 1 FROM "fee_payments" 
          WHERE "studentId" = ${createFeePaymentDto.studentId} 
          AND "companyId" = ${companyId} 
          FOR UPDATE
        `;

        // CRITICAL: Overpayment check MUST be inside transaction with lock acquired above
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
          throw new BadRequestException(
            `Payment amount (${createFeePaymentDto.amount}) exceeds outstanding amount (${outstanding})`,
          );
        }

        const payment = await tx.feePayment.create({
          data: {
            id: uuidv4(),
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

        // CRITICAL: Compute balance as SUM(debit) - SUM(credit) within transaction, not from last entry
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
        const totalCredit =
          (ledgerAgg._sum.credit || 0) + createFeePaymentDto.amount;
        const newBalance = totalDebit - totalCredit;

        // Add ledger entry within same transaction
        await tx.studentLedger.create({
          data: {
            id: uuidv4(),
            studentId: createFeePaymentDto.studentId,
            companyId,
            debit: 0,
            credit: createFeePaymentDto.amount,
            balance: newBalance,
            description: `Payment received via ${createFeePaymentDto.paymentMethod}`,
            transactionType: 'PAYMENT',
          },
        });

        const receiptInfo = await this.createOrGetGeneratedReceiptInTransaction(
          tx,
          {
            id: payment.id,
            companyId,
            studentId: payment.studentId,
            paymentDate: payment.paymentDate,
            amount: payment.amount,
            paymentMethod: payment.paymentMethod,
            transactionId: payment.transactionId,
          },
          userId || 'SYSTEM',
        );

        await this.refreshStudentDemandStatuses(
          createFeePaymentDto.studentId,
          companyId,
          tx,
        );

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
        throw new BadRequestException(
          'Receipt generation failed for approved payment',
        );
      }

      // Dispatch emails asynchronously to avoid blocking payment API on SMTP latency.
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
    } catch (error: any) {
      // Handle unique constraint violation on transactionId (idempotency)
      if (
        error.code === 'P2002' &&
        error.meta?.target?.includes('transactionId')
      ) {
        throw new BadRequestException(
          'Payment with this transaction ID already exists (duplicate submission)',
        );
      }
      throw error;
    }
  }

  private async sendEmailIfConfigured(
    to: string,
    subject: string,
    html: string,
  ) {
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

  async dispatchReceiptEmails(
    paymentId: string,
    companyId: string,
    receiptNo: string,
  ) {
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
      throw new NotFoundException(
        'Payment not found for receipt email dispatch',
      );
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
        .filter((m: any) => m.parent?.user?.email)
        .map((m: any) => ({
          userId: m.parent.user.id,
          email: m.parent.user.email,
          name: `${m.parent.user.firstName} ${m.parent.user.lastName}`,
          role: 'PARENT',
        })),
    ];

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3001';
    const receiptUrl = `${frontendUrl}/student/fees/receipts/${payment.id}`;

    let emailSentCount = 0;
    const emailFailures: string[] = [];

    for (const recipient of recipients) {
      if (!recipient.email) continue;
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
        const result = await this.sendEmailIfConfigured(
          recipient.email,
          subject,
          html,
        );
        if (result.sent) {
          emailSentCount += 1;
        } else {
          emailFailures.push(`${recipient.email}: ${result.reason}`);
        }
      } catch (err: any) {
        emailFailures.push(
          `${recipient.email}: ${err?.message || 'Unknown error'}`,
        );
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

  async getFeePayment(paymentId: string, companyId: string) {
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
      throw new NotFoundException('Fee payment not found');
    }

    return payment;
  }

  async approveFeePayment(
    paymentId: string,
    companyId: string,
    approverUserId: string,
    dto: ReviewFeePaymentDto,
  ) {
    const payment = await this.prisma.feePayment.findUnique({
      where: { id: paymentId },
      include: {
        studentProfile: true,
      },
    });

    if (!payment || payment.companyId !== companyId) {
      throw new NotFoundException('Fee payment not found');
    }

    if ((payment as any).approvalStatus === 'APPROVED') {
      return { message: 'Payment already approved', paymentId };
    }

    if ((payment as any).approvalStatus === 'REJECTED') {
      throw new BadRequestException('Rejected payments cannot be approved');
    }

    if (
      dto?.transactionId &&
      payment.transactionId &&
      dto.transactionId !== payment.transactionId
    ) {
      throw new BadRequestException(
        'Provided transaction ID does not match payment record',
      );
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

      // CRITICAL: Compute balance as SUM(debit) - SUM(credit) within transaction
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
      const totalCredit =
        (ledgerAgg._sum.credit || 0) + Number(payment.amount || 0);
      const newBalance = totalDebit - totalCredit;

      await tx.studentLedger.create({
        data: {
          id: uuidv4(),
          studentId: payment.studentId,
          companyId,
          debit: 0,
          credit: Number(payment.amount || 0),
          balance: newBalance,
          description: `Payment approved via ${payment.paymentMethod}`,
          transactionType: 'PAYMENT',
        },
      });

      const receiptInfo = await this.createOrGetGeneratedReceiptInTransaction(
        tx,
        {
          id: updatedPayment.id,
          companyId,
          studentId: updatedPayment.studentId,
          paymentDate: updatedPayment.paymentDate,
          amount: updatedPayment.amount,
          paymentMethod: updatedPayment.paymentMethod,
          transactionId: updatedPayment.transactionId,
        },
        approverUserId,
      );

      await this.refreshStudentDemandStatuses(payment.studentId, companyId, tx);

      return receiptInfo;
    });

    // Dispatch emails asynchronously to avoid blocking payment API on SMTP latency.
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

  async rejectFeePayment(
    paymentId: string,
    companyId: string,
    reviewerUserId: string,
    dto: ReviewFeePaymentDto,
  ) {
    const payment = await this.prisma.feePayment.findUnique({
      where: { id: paymentId },
    });

    if (!payment || payment.companyId !== companyId) {
      throw new NotFoundException('Fee payment not found');
    }

    if ((payment as any).approvalStatus === 'APPROVED') {
      throw new BadRequestException('Approved payment cannot be rejected');
    }

    if (
      dto?.transactionId &&
      payment.transactionId &&
      dto.transactionId !== payment.transactionId
    ) {
      throw new BadRequestException(
        'Provided transaction ID does not match payment record',
      );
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

  async getFeePaymentsByStudent(studentId: string, companyId: string) {
    const student = await this.prisma.studentProfile.findUnique({
      where: { id: studentId },
    });

    if (!student || student.companyId !== companyId) {
      throw new NotFoundException('Student not found');
    }

    const payments = await (this.prisma as any).feePayment.findMany({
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

    return payments.map((payment: any) => ({
      ...payment,
      receiptNo: payment.financeReceipts?.[0]?.receiptNo || null,
    }));
  }

  async getFeePaymentsForCurrentStudent(userId: string, companyId: string) {
    const student = await this.prisma.studentProfile.findFirst({
      where: {
        userId,
        companyId,
        isActive: true,
      },
    });

    if (!student) {
      throw new NotFoundException('Student profile not found');
    }

    return this.getFeePaymentsByStudent(student.id, companyId);
  }

  async getFeePaymentsByCompany(
    companyId: string,
    skip = 0,
    take = 10,
    approvalStatus?: 'PENDING' | 'APPROVED' | 'REJECTED',
  ) {
    const payments = await (this.prisma as any).feePayment.findMany({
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

    return payments.map((payment: any) => ({
      ...payment,
      receiptNo: payment.financeReceipts?.[0]?.receiptNo || null,
    }));
  }

  async getFeePaymentsCountForCompany(
    companyId: string,
    approvalStatus?: 'PENDING' | 'APPROVED' | 'REJECTED',
  ): Promise<number> {
    return this.prisma.feePayment.count({
      where: {
        companyId,
        approvalStatus: approvalStatus || undefined,
      },
    });
  }

  // RECEIPT METHODS
  async generateReceipt(paymentId: string, companyId: string, userId: string) {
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
      throw new NotFoundException('Payment not found');
    }

    if ((payment as any).approvalStatus !== 'APPROVED') {
      throw new BadRequestException(
        'Receipt can be generated only for approved payments',
      );
    }

    const latestGenerated = await (this.prisma as any).financeReceipt.findFirst(
      {
        where: {
          paymentId,
          companyId,
          action: 'GENERATED',
        },
        orderBy: { createdAt: 'desc' },
      },
    );

    const receiptNo =
      latestGenerated?.receiptNo ||
      (await this.identityGenerator.generateReceiptNumber(
        companyId,
        payment.paymentDate,
      ));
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

  async logReceiptDownload(
    paymentId: string,
    companyId: string,
    userId: string,
    receiptNo?: string,
    copyType: 'COLLEGE' | 'STUDENT' | 'BOTH' = 'BOTH',
    metadata?: string,
  ) {
    const payment = await this.prisma.feePayment.findUnique({
      where: { id: paymentId },
    });

    if (!payment || payment.companyId !== companyId) {
      throw new NotFoundException('Payment not found');
    }

    if ((payment as any).approvalStatus !== 'APPROVED') {
      throw new BadRequestException(
        'Receipt download is available only after payment approval',
      );
    }

    const latestGenerated = await (this.prisma as any).financeReceipt.findFirst(
      {
        where: {
          paymentId,
          companyId,
          action: 'GENERATED',
        },
        orderBy: { createdAt: 'desc' },
      },
    );

    const finalReceiptNo =
      receiptNo ||
      latestGenerated?.receiptNo ||
      (await this.identityGenerator.generateReceiptNumber(
        companyId,
        payment.paymentDate,
      ));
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

  async getReceiptViewByPayment(paymentId: string, companyId: string) {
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
      throw new NotFoundException('Payment not found');
    }

    if ((payment as any).approvalStatus !== 'APPROVED') {
      throw new BadRequestException(
        'Receipt is not available until payment is approved',
      );
    }

    const company = await this.prisma.company.findUnique({
      where: { id: companyId },
    });

    if (!company) {
      throw new NotFoundException('Company not found');
    }

    const latestGenerated = await (this.prisma as any).financeReceipt.findFirst(
      {
        where: {
          paymentId,
          companyId,
          action: 'GENERATED',
        },
        orderBy: { createdAt: 'desc' },
      },
    );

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
      receiptNo:
        latestGenerated?.receiptNo ||
        (await this.identityGenerator.generateReceiptNumber(
          companyId,
          payment.paymentDate,
        )),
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
        receiptSealUrl: (company as any).receiptSealUrl,
        receiptSignUrl: (company as any).receiptSignUrl,
        receiptAccountantName: (company as any).receiptAccountantName,
        receiptFooterNote: (company as any).receiptFooterNote,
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

  async getReceiptBranding(companyId: string) {
    const company = await this.prisma.company.findUnique({
      where: { id: companyId },
      select: {
        id: true,
        name: true,
        receiptSealUrl: true,
        receiptSignUrl: true,
        receiptAccountantName: true,
        receiptFooterNote: true,
      } as any,
    });

    if (!company) {
      throw new NotFoundException('Company not found');
    }

    return company;
  }

  async updateReceiptBranding(
    companyId: string,
    dto: UpdateReceiptBrandingDto,
  ) {
    const company = await this.prisma.company.findUnique({
      where: { id: companyId },
    });

    if (!company) {
      throw new NotFoundException('Company not found');
    }

    return this.prisma.company.update({
      where: { id: companyId },
      data: {
        receiptSealUrl: dto.receiptSealUrl,
        receiptSignUrl: dto.receiptSignUrl,
        receiptAccountantName: dto.receiptAccountantName,
        receiptFooterNote: dto.receiptFooterNote,
      } as any,
    });
  }

  async getReceiptLogs(
    companyId: string,
    financialYear?: string,
    skip = 0,
    take = 50,
  ) {
    const where: any = { companyId };
    if (financialYear) where.financialYear = financialYear;

    const logs = await (this.prisma as any).financeReceipt.findMany({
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

  async exportReceiptLogs(
    companyId: string,
    financialYear?: string,
    format: 'csv' | 'xlsx' = 'csv',
  ) {
    const where: any = { companyId };
    if (financialYear) where.financialYear = financialYear;

    const logs = await (this.prisma as any).financeReceipt.findMany({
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

    const rows = logs.map((log: any) => ({
      Date: new Date(log.createdAt).toISOString(),
      ReceiptNo: log.receiptNo,
      PaymentId: log.paymentId,
      Action: log.action,
      CopyType: log.copyType,
      StudentName:
        `${log.studentProfile?.user?.firstName || ''} ${log.studentProfile?.user?.lastName || ''}`.trim(),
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
      }) as Buffer;

      return {
        fileName: `finance-receipts-${yearLabel}.xlsx`,
        contentType:
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        base64: buffer.toString('base64'),
        totalRows: rows.length,
      };
    }

    const headers = Object.keys(
      rows[0] || {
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
      },
    );

    const csvEscape = (value: any) => {
      const str = value === null || value === undefined ? '' : String(value);
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const body = rows.map((row) =>
      headers.map((h) => csvEscape((row as any)[h])).join(','),
    );
    const csvContent = [headers.join(','), ...body].join('\n');

    return {
      fileName: `finance-receipts-${yearLabel}.csv`,
      contentType: 'text/csv',
      base64: Buffer.from(csvContent, 'utf8').toString('base64'),
      totalRows: rows.length,
    };
  }

  // STUDENT LEDGER METHODS
  async addLedgerEntry(
    studentId: string,
    companyId: string,
    entryData: StudentLedgerEntryDto,
  ) {
    const student = await this.prisma.studentProfile.findUnique({
      where: { id: studentId },
    });

    if (!student || student.companyId !== companyId) {
      throw new NotFoundException('Student not found');
    }

    return this.prisma.$transaction(async (tx) => {
      // CRITICAL: Compute balance as SUM(debit) - SUM(credit) within transaction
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
          id: uuidv4(),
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

  async getStudentLedger(studentId: string, companyId: string) {
    const student = await this.prisma.studentProfile.findUnique({
      where: { id: studentId },
    });

    if (!student || student.companyId !== companyId) {
      throw new NotFoundException('Student not found');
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

  async getStudentFinancialSummary(studentId: string, companyId: string) {
    const student = await this.prisma.studentProfile.findUnique({
      where: { id: studentId },
    });

    if (!student || student.companyId !== companyId) {
      throw new NotFoundException('Student not found');
    }

    const demands = await this.prisma.feeDemand.findMany({
      where: { studentId, companyId },
    });

    const payments = await (this.prisma as any).feePayment.findMany({
      where: { studentId, companyId, approvalStatus: 'APPROVED' },
    });

    const pendingPayments = await this.prisma.feePayment.count({
      where: { studentId, companyId, approvalStatus: 'PENDING' },
    });

    const totalDemanded = demands.reduce((sum, d) => sum + d.amount, 0);
    const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
    const balance = totalDemanded - totalPaid;

    const pendingDemands = demands.filter(
      (d) => d.status === 'PENDING' || d.status === 'PARTIAL',
    );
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

  async deleteFeePayment(paymentId: string, companyId: string) {
    // Validate payment exists
    const payment = await this.getFeePayment(paymentId, companyId);

    const deleted = await this.prisma.feePayment.delete({
      where: { id: paymentId },
    });

    await this.refreshStudentDemandStatuses(payment.studentId, companyId);
    return deleted;
  }

  // BALANCE RECALCULATION METHOD - Fix corrupted ledger data
  async recalculateLedgerBalances(studentId: string, companyId: string) {
    const student = await this.prisma.studentProfile.findUnique({
      where: { id: studentId },
    });

    if (!student || student.companyId !== companyId) {
      throw new NotFoundException('Student not found');
    }

    // Get all ledger entries in chronological order (oldest first)
    const entries = await this.prisma.studentLedger.findMany({
      where: { studentId, companyId },
      orderBy: { createdAt: 'asc' },
    });

    if (entries.length === 0) {
      return { message: 'No ledger entries to recalculate', processed: 0 };
    }

    let runningBalance = 0;
    let processed = 0;

    // Recalculate each entry's balance
    for (const entry of entries) {
      const newBalance = runningBalance + entry.debit - entry.credit;

      // Only update if balance changed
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

  // CLEAR CORRUPTED LEDGER - Remove test/invalid entries
  async clearCorruptedLedger(studentId: string, companyId: string) {
    const student = await this.prisma.studentProfile.findUnique({
      where: { id: studentId },
    });

    if (!student || student.companyId !== companyId) {
      throw new NotFoundException('Student not found');
    }

    // Delete all ledger entries for this student
    const result = await this.prisma.studentLedger.deleteMany({
      where: { studentId, companyId },
    });

    return {
      message: 'Corrupted ledger entries cleared',
      deletedCount: result.count,
    };
  }

  async disburseScholarship(
    companyId: string,
    dto: CreateScholarshipDisbursementDto,
  ) {
    const student = await this.prisma.studentProfile.findUnique({
      where: { id: dto.studentId },
    });
    if (!student || student.companyId !== companyId)
      throw new NotFoundException('Student not found');
    const disb = await (
      this.prisma as any
    ).financeScholarshipDisbursement.create({
      data: { id: uuidv4(), companyId, ...dto },
    });
    await this.addLedgerEntry(dto.studentId, companyId, {
      studentId: dto.studentId,
      debit: 0,
      credit: dto.amount,
      description: `Scholarship ${dto.schemeType}`,
      transactionType: 'SCHOLARSHIP',
    });
    return disb;
  }

  async createWaiverRequest(companyId: string, dto: CreateWaiverRequestDto) {
    return (this.prisma as any).financeWaiverRequest.create({
      data: { id: uuidv4(), companyId, ...dto, status: 'PENDING' },
    });
  }

  async reviewWaiverRequest(
    waiverId: string,
    companyId: string,
    userId: string,
    dto: ReviewWaiverRequestDto,
  ) {
    const req = await (this.prisma as any).financeWaiverRequest.findFirst({
      where: { id: waiverId, companyId },
    });
    if (!req) throw new NotFoundException('Waiver request not found');
    if (req.status !== 'PENDING')
      throw new ConflictException('Waiver already reviewed');
    const updated = await (this.prisma as any).financeWaiverRequest.update({
      where: { id: waiverId },
      data: {
        status: dto.status,
        approverLevel: dto.approverLevel ?? null,
        approvedByUserId: userId,
      },
    });
    if (dto.status === 'APPROVED' && req.invoiceId) {
      await this.prisma.$transaction(async (tx) => {
        const invoice = await tx.feeInvoice.findUnique({
          where: { id: req.invoiceId },
        });
        if (!invoice) return;
        const reduceBy = Math.min(
          Number(req.requestedAmount),
          Number(invoice.balanceAmount),
        );
        await tx.feeInvoice.update({
          where: { id: req.invoiceId },
          data: {
            balanceAmount: Math.max(
              0,
              Number(invoice.balanceAmount) - reduceBy,
            ),
            status:
              Math.max(0, Number(invoice.balanceAmount) - reduceBy) <= 0
                ? 'PAID'
                : 'PARTIALLY_PAID',
          },
        });
        await (tx as any).feeDiscount.create({
          data: {
            id: uuidv4(),
            companyId,
            studentId: req.studentId,
            name: 'Waiver Approved',
            discountType: 'FLAT',
            amount: reduceBy,
            approvedByUserId: userId,
            remarks: `Waiver ${waiverId}`,
          },
        });
      });
    }
    return updated;
  }

  async allocatePaymentToInstallment(
    companyId: string,
    dto: AllocatePaymentToInstallmentDto,
  ) {
    const line = await this.prisma.feeInvoiceLine.findFirst({
      where: {
        companyId,
        invoiceId: dto.invoiceId,
        invoice: { installmentNumber: dto.installmentNumber },
      },
    });
    if (!line)
      throw new NotFoundException('Installment line not found for invoice');
    return this.createFeeAllocation(companyId, {
      paymentId: dto.paymentId,
      invoiceId: dto.invoiceId,
      invoiceLineId: line.id,
      allocatedAmount: dto.allocatedAmount,
    });
  }

  async handleChequeBounce(
    paymentId: string,
    companyId: string,
    dto: ChequeBounceDto,
  ) {
    const payment = await this.prisma.feePayment.findUnique({
      where: { id: paymentId },
    });
    if (!payment || payment.companyId !== companyId)
      throw new NotFoundException('Payment not found');
    if (String(payment.paymentMethod).toUpperCase() !== 'CHEQUE') {
      throw new BadRequestException(
        'Cheque bounce flow only for CHEQUE payments',
      );
    }
    return this.prisma.$transaction(async (tx) => {
      await tx.feePayment.update({
        where: { id: paymentId },
        data: {
          approvalStatus: 'REJECTED',
          approvalRemarks: `CHEQUE_BOUNCE: ${dto.reason}`,
        },
      });
      const penalty = Number(dto.penaltyAmount || 0);
      const demand = await tx.feeDemand.create({
        data: {
          id: uuidv4(),
          studentId: payment.studentId,
          companyId,
          amount: penalty,
          dueDate: new Date(),
          status: 'PENDING',
          description: `Cheque bounce penalty for payment ${paymentId}`,
        },
      });
      await tx.studentLedger.create({
        data: {
          id: uuidv4(),
          studentId: payment.studentId,
          companyId,
          debit: penalty,
          credit: 0,
          balance: 0,
          description: `Cheque bounce penalty`,
          transactionType: 'PENALTY',
        },
      });
      return { message: 'Cheque bounce handled', penaltyDemand: demand };
    });
  }

  async handleGatewayCallback(companyId: string, dto: GatewayCallbackDto) {
    const event = await (this.prisma as any).financeGatewayEvent.upsert({
      where: {
        companyId_gateway_transactionId: {
          companyId,
          gateway: dto.gateway,
          transactionId: dto.transactionId,
        },
      },
      update: { payload: dto.payload || {}, status: dto.status },
      create: {
        id: uuidv4(),
        companyId,
        gateway: dto.gateway,
        transactionId: dto.transactionId,
        payload: dto.payload || {},
        status: dto.status,
      },
    });
    if (dto.status === 'SUCCESS') {
      const payment = await this.prisma.feePayment.findFirst({
        where: { companyId, transactionId: dto.transactionId },
      });
      if (payment) {
        await this.prisma.feePayment.update({
          where: { id: payment.id },
          data: { approvalStatus: 'APPROVED', approvedAt: new Date() },
        });
      }
    }
    return event;
  }

  async createRefund(companyId: string, dto: CreateRefundDto) {
    const refund = await (this.prisma as any).financeRefund.create({
      data: { id: uuidv4(), companyId, ...dto, status: 'APPROVED' },
    });
    const receiptNo = await this.identityGenerator.generateRefundReceiptNumber(
      companyId,
      new Date(),
    );
    await (this.prisma as any).financeRefund.update({
      where: { id: refund.id },
      data: { receiptNo },
    });
    await this.addLedgerEntry(dto.studentId, companyId, {
      studentId: dto.studentId,
      debit: 0,
      credit: dto.amount,
      description: `Refund ${dto.reasonType}`,
      transactionType: 'REFUND',
    });
    return { ...refund, receiptNo };
  }

  async generateDemandLetter(studentId: string, companyId: string) {
    const [student, demands] = await Promise.all([
      this.prisma.studentProfile.findUnique({
        where: { id: studentId },
        include: { user: true },
      }),
      this.prisma.feeDemand.findMany({
        where: {
          studentId,
          companyId,
          status: { in: ['PENDING', 'PARTIAL'] },
        } as any,
      }),
    ]);
    if (!student || student.companyId !== companyId)
      throw new NotFoundException('Student not found');
    const total = demands.reduce((s, d) => s + Number(d.amount), 0);
    const text = `Demand Letter\nStudent: ${student.user.firstName} ${student.user.lastName}\nRegistration: ${student.registrationNo}\nOutstanding: ${total}\nPenalty clause: Late fee applicable after due date.\n`;
    const dir = join(process.cwd(), 'uploads', 'finance-demand-letters');
    await fs.mkdir(dir, { recursive: true });
    const fileName = `demand-letter-${studentId}-${Date.now()}.pdf`;
    await fs.writeFile(join(dir, fileName), text, 'utf-8');
    return { fileUrl: `/uploads/finance-demand-letters/${fileName}`, total };
  }

  async bulkCreateFeeDemand(companyId: string, dto: BulkCreateFeeDemandDto) {
    const students = await this.prisma.studentProfile.findMany({
      where: {
        companyId,
        isActive: true,
        studyYear: dto.studyYear as any,
        departmentId: dto.departmentId,
        enrollments: dto.sectionId
          ? { some: { sectionId: dto.sectionId, isActive: true } }
          : undefined,
      } as any,
      select: { id: true },
    });
    const created: string[] = [];
    for (const s of students) {
      const d = await this.prisma.feeDemand.create({
        data: {
          id: uuidv4(),
          studentId: s.id,
          companyId,
          amount: dto.amount,
          dueDate: new Date(dto.dueDate),
          status: 'PENDING',
          description: dto.description || 'Bulk demand',
        },
      });
      created.push(d.id);
    }
    return {
      targetedStudents: students.length,
      createdDemandCount: created.length,
      demandIds: created,
    };
  }

  async closeFinancialYear(companyId: string, financialYear: string) {
    const students = await this.prisma.studentProfile.findMany({
      where: { companyId, isActive: true },
      select: { id: true },
    });
    let carryForwardEntries = 0;
    for (const s of students) {
      const summary = await this.getStudentFinancialSummary(s.id, companyId);
      if (Number(summary.balance) !== 0) {
        await this.addLedgerEntry(s.id, companyId, {
          studentId: s.id,
          debit: summary.balance > 0 ? summary.balance : 0,
          credit: summary.balance < 0 ? Math.abs(summary.balance) : 0,
          description: `Carry forward opening for FY ${financialYear}`,
          transactionType: 'CARRY_FORWARD',
        });
        carryForwardEntries += 1;
      }
    }
    return { financialYear, carryForwardEntries };
  }

  async configureReceiptSequence(
    companyId: string,
    dto: ConfigureReceiptSequenceDto,
  ) {
    return (this.prisma as any).financeReceiptSequenceConfig.upsert({
      where: {
        companyId_financialYear: {
          companyId,
          financialYear: dto.financialYear,
        },
      },
      update: {
        prefix: dto.prefix,
        suffix: dto.suffix,
        nextNumber: dto.nextNumber,
      },
      create: {
        id: uuidv4(),
        companyId,
        financialYear: dto.financialYear,
        prefix: dto.prefix,
        suffix: dto.suffix,
        nextNumber: dto.nextNumber || 1,
      },
    });
  }

  async getDayBook(companyId: string, date: Date) {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);
    const payments = await this.prisma.feePayment.findMany({
      where: {
        companyId,
        paymentDate: { gte: start, lte: end },
        approvalStatus: 'APPROVED',
      },
    });
    const cash = payments
      .filter((p) => p.paymentMethod === 'CASH')
      .reduce((s, p) => s + Number(p.amount), 0);
    const online = payments
      .filter((p) => p.paymentMethod !== 'CASH')
      .reduce((s, p) => s + Number(p.amount), 0);
    return {
      date: start.toISOString().slice(0, 10),
      total: cash + online,
      cash,
      online,
      count: payments.length,
    };
  }

  async exportDayBook(
    companyId: string,
    date: Date,
    format: 'xlsx' | 'pdf' = 'xlsx',
  ) {
    const dayBook = await this.getDayBook(companyId, date);
    const dir = join(process.cwd(), 'uploads', 'finance-daybook', companyId);
    await fs.mkdir(dir, { recursive: true });
    if (format === 'pdf') {
      const fileName = `daybook-${dayBook.date}-${Date.now()}.pdf`;
      const text = `Day Book ${dayBook.date}\nTotal: ${dayBook.total}\nCash: ${dayBook.cash}\nOnline: ${dayBook.online}\nTransactions: ${dayBook.count}`;
      await fs.writeFile(join(dir, fileName), text, 'utf-8');
      return {
        ...dayBook,
        fileUrl: `/uploads/finance-daybook/${companyId}/${fileName}`,
      };
    }
    const ws = XLSX.utils.json_to_sheet([dayBook]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'day_book');
    const buffer = XLSX.write(wb, {
      type: 'buffer',
      bookType: 'xlsx',
    }) as Buffer;
    const fileName = `daybook-${dayBook.date}-${Date.now()}.xlsx`;
    await fs.writeFile(join(dir, fileName), buffer);
    return {
      ...dayBook,
      fileUrl: `/uploads/finance-daybook/${companyId}/${fileName}`,
    };
  }

  async importBankStatement(companyId: string, dto: ImportBankStatementDto) {
    const ids: string[] = [];
    for (const row of dto.rows) {
      const e = await (
        this.prisma as any
      ).financeBankReconciliationEntry.create({
        data: {
          id: uuidv4(),
          companyId,
          statementDate: new Date(row.statementDate),
          amount: row.amount,
          transactionRef: row.transactionRef ?? null,
          status: 'UNMATCHED',
        },
      });
      ids.push(e.id);
    }
    return { imported: ids.length, entryIds: ids };
  }

  async runBankReconciliation(companyId: string) {
    const entries = await (
      this.prisma as any
    ).financeBankReconciliationEntry.findMany({
      where: { companyId, status: 'UNMATCHED' },
    });
    let matched = 0;
    for (const e of entries) {
      const payment = await this.prisma.feePayment.findFirst({
        where: {
          companyId,
          transactionId: e.transactionRef || undefined,
          amount: e.amount,
          approvalStatus: 'APPROVED',
        },
      });
      if (payment) {
        await (this.prisma as any).financeBankReconciliationEntry.update({
          where: { id: e.id },
          data: { status: 'MATCHED', matchedPaymentId: payment.id },
        });
        matched += 1;
      }
    }
    return { scanned: entries.length, matched };
  }
}
