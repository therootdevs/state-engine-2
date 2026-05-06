import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { PrismaService } from '@/common/database/prisma.service';
import { FinanceBootstrapService } from '@/modules/finance/services/finance-bootstrap.service';

@Injectable()
export class FinanceReconciliationService {
  private readonly logger = new Logger(FinanceReconciliationService.name);

  constructor(
    private prisma: PrismaService,
    private bootstrapService: FinanceBootstrapService,
  ) {}

  // Every 15 minutes: reconcile students missing admission finance artifacts.
  @Cron('0 */15 * * * *')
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
    const failures: string[] = [];

    for (const student of students) {
      try {
        const result =
          await this.bootstrapService.ensureStudentFinanceBootstrap({
            studentId: student.id,
            companyId: student.companyId,
            category: student.category as 'GENERAL' | 'SC_ST' | 'OBC',
            admissionDate: student.admissionDate,
            initialFeePayment: 0,
          });

        if (result.created) {
          repaired += 1;
        } else {
          skipped += 1;
        }
      } catch (error) {
        failures.push(`${student.id}: ${(error as Error).message}`);
      }
    }

    this.logger.log(
      `Finance reconciliation complete: scanned=${students.length}, repaired=${repaired}, skipped=${skipped}, failures=${failures.length}`,
    );

    if (failures.length > 0) {
      this.logger.warn(
        `Finance reconciliation failures: ${failures.slice(0, 20).join(' | ')}`,
      );
    }
  }
}
