import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { PrismaService } from '@/common/database/prisma.service';
import * as XLSX from 'xlsx';
import { join } from 'path';
import { promises as fs } from 'fs';

@Injectable()
export class FinanceReportJobProcessorService {
  private readonly logger = new Logger(FinanceReportJobProcessorService.name);

  constructor(private prisma: PrismaService) {}

  // Poll queued report jobs every minute and process in small batches.
  @Cron('0 * * * * *')
  async processQueuedReportJobs() {
    const jobs = await this.prisma.reportJob.findMany({
      where: {
        status: 'QUEUED',
      },
      orderBy: { createdAt: 'asc' },
      take: 10,
    });

    if (jobs.length === 0) return;

    for (const job of jobs) {
      try {
        await this.prisma.reportJob.update({
          where: { id: job.id },
          data: {
            status: 'RUNNING',
            startedAt: new Date(),
          },
        });

        const completedAt = new Date();
        const dateToken = completedAt
          .toISOString()
          .slice(0, 10)
          .replace(/-/g, '');
        const rows = await this.buildRows(
          job.companyId,
          job.type,
          job.payload ? JSON.parse(job.payload) : {},
        );
        const ws = XLSX.utils.json_to_sheet(rows);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'report');
        const buffer = XLSX.write(wb, {
          type: 'buffer',
          bookType: 'xlsx',
        }) as Buffer;
        const dir = join(process.cwd(), 'uploads', 'reports', job.companyId);
        await fs.mkdir(dir, { recursive: true });
        const fileName = `${job.type.toLowerCase()}-${dateToken}-${job.id.slice(0, 8)}.xlsx`;
        await fs.writeFile(join(dir, fileName), buffer);
        const fileUrl = `/uploads/reports/${job.companyId}/${fileName}`;

        await this.prisma.reportJob.update({
          where: { id: job.id },
          data: {
            status: 'COMPLETED',
            completedAt,
            fileName,
            fileUrl,
            errorMessage: null,
          },
        });
      } catch (error) {
        await this.prisma.reportJob.update({
          where: { id: job.id },
          data: {
            status: 'FAILED',
            completedAt: new Date(),
            errorMessage: (error as Error).message,
          },
        });

        this.logger.error(
          `Failed processing report job ${job.id}: ${(error as Error).message}`,
        );
      }
    }
  }

  private async buildRows(
    companyId: string,
    type: string,
    payload: any = {},
  ): Promise<any[]> {
    if (type === 'FINANCE_COLLECTION') {
      const rows = await this.prisma.feePayment.findMany({
        where: { companyId, approvalStatus: 'APPROVED' },
        select: {
          id: true,
          studentId: true,
          amount: true,
          paymentDate: true,
          paymentMethod: true,
        },
        take: 5000,
        orderBy: { paymentDate: 'desc' },
      });
      return rows.map((r) => ({
        paymentId: r.id,
        studentId: r.studentId,
        amount: r.amount,
        paymentDate: r.paymentDate.toISOString(),
        method: r.paymentMethod,
      }));
    }
    if (type === 'FINANCE_OUTSTANDING') {
      const rows = await this.prisma.feeDemand.findMany({
        where: { companyId, status: { in: ['PENDING', 'PARTIAL'] } as any },
        select: {
          id: true,
          studentId: true,
          amount: true,
          dueDate: true,
          status: true,
        },
        take: 5000,
        orderBy: { dueDate: 'asc' },
      });
      return rows.map((r) => ({
        demandId: r.id,
        studentId: r.studentId,
        amount: r.amount,
        dueDate: r.dueDate.toISOString(),
        status: r.status,
      }));
    }
    if (type === 'ATTENDANCE_SUMMARY') {
      const from = payload.fromDate ? new Date(payload.fromDate) : new Date(0);
      const to = payload.toDate ? new Date(payload.toDate) : new Date();
      const rows = await this.prisma.attendanceRecord.findMany({
        where: {
          companyId,
          session: { sessionDate: { gte: from, lte: to } },
        },
        include: { session: true, studentProfile: true },
        take: 10000,
      });
      return rows.map((r) => ({
        sessionDate: r.session.sessionDate.toISOString().slice(0, 10),
        studentId: r.studentId,
        sectionId: r.session.sectionId,
        status: r.status,
      }));
    }
    if (type === 'EXAM_RESULT_SUMMARY') {
      const rows = await this.prisma.result.findMany({
        where: { companyId },
        include: { exam: true, studentProfile: true },
        take: 10000,
      });
      return rows.map((r) => ({
        examId: r.examId,
        subjectId: r.exam.subjectId,
        studentId: r.studentId,
        marksObtained: r.marksObtained,
        maxMarks: r.exam.totalMarks,
        percentage:
          Number(r.exam.totalMarks || 0) > 0
            ? Number(
                (
                  (Number(r.marksObtained || 0) /
                    Number(r.exam.totalMarks || 1)) *
                  100
                ).toFixed(2),
              )
            : 0,
        grade: r.grade,
        passed: r.grade === 'F' ? 'NO' : 'YES',
      }));
    }
    if (type === 'CUSTOM') {
      const entity = String(payload.entity || 'students');
      if (entity === 'students') {
        return this.prisma.studentProfile.findMany({
          where: { companyId },
          take: 10000,
        });
      }
      if (entity === 'payments') {
        return this.prisma.feePayment.findMany({
          where: { companyId },
          take: 10000,
        });
      }
      if (entity === 'inventory') {
        return (this.prisma as any).inventoryLog.findMany({
          where: { companyId },
          take: 10000,
        });
      }
      return [{ message: `Unsupported custom entity ${entity}` }];
    }
    return [{ message: `No specialized dataset for ${type}`, companyId }];
  }
}
