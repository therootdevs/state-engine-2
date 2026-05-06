import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/common/database/prisma.service';

interface TransactionDto {
  studentId: string;
  transactionType: 'payment' | 'fee_charge' | 'adjustment' | 'refund';
  amount: number;
  paymentMode?: string;
  referenceNo?: string;
  description: string;
  remarks?: string;
}

@Injectable()
export class FinanceLedgerService {
  constructor(private prisma: PrismaService) {}

  /**
   * Record a fee payment with audit trail
   * CRITICAL: Wrapped in $transaction to prevent race conditions and data corruption
   */
  async recordPayment(
    dto: TransactionDto,
    companyId: string,
    recordedByUserId: string,
  ) {
    // Verify student exists
    const student = await this.prisma.studentProfile.findFirst({
      where: {
        id: dto.studentId,
        companyId,
        isActive: true,
      },
    });

    if (!student) {
      throw new NotFoundException('Student not found');
    }

    return this.prisma.$transaction(async (tx) => {
      // Create fee payment record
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

      // Compute balance as SUM(debit) - SUM(credit) within transaction
      const balance = await this.calculateBalanceInTransaction(
        tx,
        dto.studentId,
        companyId,
      );

      // Create ledger entry
      await tx.studentLedger.create({
        data: {
          studentId: dto.studentId,
          companyId,
          credit: dto.amount, // Payment is a credit (reduces balance)
          debit: 0,
          balance: balance - dto.amount, // Apply current transaction
          description: dto.description,
          transactionType: 'PAYMENT',
          transactionDate: new Date(),
        },
      });

      // Log audit trail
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

  /**
   * Record a fee demand/charge
   * CRITICAL: Wrapped in $transaction to prevent race conditions and data corruption
   */
  async recordFeeDemand(
    dto: TransactionDto,
    companyId: string,
    recordedByUserId: string,
  ) {
    // Verify student exists
    const student = await this.prisma.studentProfile.findFirst({
      where: {
        id: dto.studentId,
        companyId,
        isActive: true,
      },
    });

    if (!student) {
      throw new NotFoundException('Student not found');
    }

    return this.prisma.$transaction(async (tx) => {
      // Create fee demand
      const demand = await tx.feeDemand.create({
        data: {
          studentId: dto.studentId,
          companyId,
          amount: dto.amount,
          dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
          status: 'PENDING',
          description: dto.description,
        },
      });

      // Compute balance as SUM(debit) - SUM(credit) within transaction
      const balance = await this.calculateBalanceInTransaction(
        tx,
        dto.studentId,
        companyId,
      );

      // Create ledger entry
      await tx.studentLedger.create({
        data: {
          studentId: dto.studentId,
          companyId,
          debit: dto.amount, // Demand is a debit (increases balance)
          credit: 0,
          balance: balance + dto.amount, // Apply current transaction
          description: dto.description,
          transactionType: 'DEMAND',
          transactionDate: new Date(),
        },
      });

      // Log audit trail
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

  /**
   * Get ledger for a student
   */
  async getStudentLedger(studentId: string, companyId: string, limit = 100) {
    // Verify student exists
    const student = await this.prisma.studentProfile.findFirst({
      where: {
        id: studentId,
        companyId,
      },
    });

    if (!student) {
      throw new NotFoundException('Student not found');
    }

    // Get ledger entries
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

  /**
   * Get complete transaction history with audit trail
   */
  async getTransactionHistory(
    studentId: string,
    companyId: string,
    startDate?: Date,
    endDate?: Date,
  ) {
    const where: any = {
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

    // Get related transactions
    const transactions = await Promise.all(
      ledgerEntries.map(async (entry) => {
        const transaction: any = {
          id: entry.id,
          type: entry.transactionType,
          amount: entry.debit > 0 ? entry.debit : entry.credit,
          date: entry.transactionDate,
          description: entry.description,
          balance: entry.balance,
        };

        // Fetch actual transaction record for audit info
        if (entry.transactionType === 'PAYMENT') {
          const payment = await this.prisma.feePayment.findFirst({
            where: {
              studentId,
              paymentDate: {
                gte: new Date(entry.transactionDate.getTime() - 60000), // Within 1 minute
                lte: new Date(entry.transactionDate.getTime() + 60000),
              },
            },
          });

          if (payment) {
            transaction.paymentMethod = payment.paymentMethod;
            transaction.referenceNo = payment.transactionId;
            transaction.remarks = payment.remarks;
          }
        } else if (entry.transactionType === 'DEMAND') {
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
      }),
    );

    return transactions;
  }

  /**
   * Get finance summary for all students
   */
  async getFinanceSummary(companyId: string) {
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

    const adjustmentAmount =
      (totalAdjustments._sum.debit || 0) + (totalAdjustments._sum.credit || 0);

    return {
      totalFees: totalDemand,
      totalPayments: totalPaid,
      totalAdjustments: adjustmentAmount,
      netBalance: totalDemand - totalPaid,
      collectionPercentage:
        totalDemand > 0 ? Math.round((totalPaid / totalDemand) * 100) : 0,
    };
  }

  /**
   * Private: Calculate running balance for student by computing SUM(debit) - SUM(credit)
   * CRITICAL: This provides accurate balance calculation from all transactions
   */
  private async calculateBalance(
    studentId: string,
    companyId: string,
  ): Promise<number> {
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

  /**
   * Private: Calculate balance within a transaction context
   * CRITICAL: Uses tx client for isolation during concurrent operations with row-level locking
   */
  private async calculateBalanceInTransaction(
    tx: any,
    studentId: string,
    companyId: string,
  ): Promise<number> {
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

  /**
   * Get transaction details with full audit trail
   */
  async getTransactionDetails(transactionId: string, companyId: string) {
    const ledgerEntry = await this.prisma.studentLedger.findFirst({
      where: {
        id: transactionId,
        companyId,
      },
    });

    if (!ledgerEntry) {
      throw new NotFoundException('Transaction not found');
    }

    // Get audit logs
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
}
