import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '@/common/database/prisma.service';
import { v4 as uuidv4 } from 'uuid';

interface BootstrapInput {
  studentId: string;
  companyId: string;
  category: 'GENERAL' | 'SC_ST' | 'OBC';
  admissionDate: Date;
  defaultFeeAmount?: number;
  initialFeePayment?: number;
}

@Injectable()
export class FinanceBootstrapService {
  private readonly logger = new Logger(FinanceBootstrapService.name);

  constructor(private prisma: PrismaService) {}

  async ensureStudentFinanceBootstrap(
    input: BootstrapInput,
  ): Promise<{ created: boolean; reason?: string }> {
    return this.prisma.$transaction(async (tx) => {
      await tx.$queryRaw`
        SELECT id
        FROM "student_profiles"
        WHERE id = ${input.studentId}
        FOR UPDATE
      `;

      const initialFeePayment = Number(input.initialFeePayment || 0);
      const defaultFeeAmount =
        typeof input.defaultFeeAmount === 'number'
          ? Number(input.defaultFeeAmount)
          : await this.resolveDefaultFeeAmount(
              tx,
              input.companyId,
              input.category,
            );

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

      const fullyBootstrapped =
        !!existingDemand &&
        !!existingDemandLedger &&
        (initialFeePayment <= 0 ||
          (!!existingPayment && !!existingPaymentLedger));

      if (fullyBootstrapped) {
        return { created: false, reason: 'already_bootstrapped' };
      }

      const demandStatus =
        initialFeePayment === 0
          ? 'PENDING'
          : initialFeePayment >= defaultFeeAmount
            ? 'PAID'
            : 'PARTIAL';

      if (!existingDemand) {
        await tx.feeDemand.create({
          data: {
            id: uuidv4(),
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
            id: uuidv4(),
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
              id: uuidv4(),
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
              id: uuidv4(),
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

      this.logger.log(
        `Student finance bootstrapped for student=${input.studentId}, company=${input.companyId}`,
      );

      return { created: true };
    });
  }

  private async resolveDefaultFeeAmount(
    tx: any,
    companyId: string,
    category: 'GENERAL' | 'SC_ST' | 'OBC',
  ): Promise<number> {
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
}
