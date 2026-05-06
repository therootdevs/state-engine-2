import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { FinanceBootstrapService } from '@/modules/finance/services/finance-bootstrap.service';

@Injectable()
export class StudentCreatedListener {
  private logger = new Logger(StudentCreatedListener.name);

  constructor(private bootstrapService: FinanceBootstrapService) {}

  /**
   * CRITICAL: Handles student creation fee demand + ledger in its own transaction.
   * This DECOUPLES the finance module from students module, preventing connection pool exhaustion.
   */
  @OnEvent('student.created')
  async handleStudentCreated(payload: any) {
    this.logger.log(
      `Student created event: ${payload.studentId} - creating fee demand and ledger entries`,
    );

    try {
      const result = await this.bootstrapService.ensureStudentFinanceBootstrap({
        studentId: payload.studentId,
        companyId: payload.companyId,
        category: payload.category,
        admissionDate: new Date(payload.admissionDate),
        defaultFeeAmount: payload.defaultFeeAmount,
        initialFeePayment: Number(payload.initialFeePayment || 0),
      });

      if (result.created) {
        this.logger.log(
          `Fee demand and ledger created for student: ${payload.studentId}`,
        );
      } else {
        this.logger.log(
          `Student finance bootstrap skipped for student=${payload.studentId} (reason=${result.reason || 'unknown'})`,
        );
      }
    } catch (error) {
      this.logger.error(
        `Error handling student.created event: ${(error as Error).message}`,
        (error as Error).stack,
      );
    }
  }
}
