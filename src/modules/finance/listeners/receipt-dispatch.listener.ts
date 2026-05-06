import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { FinanceService } from '@/modules/finance/services/finance.service';

@Injectable()
export class ReceiptDispatchListener {
  private logger = new Logger(ReceiptDispatchListener.name);

  constructor(private financeService: FinanceService) {}

  @OnEvent('finance.receipt.dispatch', { async: true })
  async handleReceiptDispatch(payload: {
    paymentId: string;
    companyId: string;
    receiptNo: string;
  }) {
    try {
      await this.financeService.dispatchReceiptEmails(
        payload.paymentId,
        payload.companyId,
        payload.receiptNo,
      );
      this.logger.log(
        `Receipt email dispatch completed for payment ${payload.paymentId}`,
      );
    } catch (error) {
      this.logger.error(
        `Receipt email dispatch failed for payment ${payload.paymentId}: ${(error as Error).message}`,
      );
    }
  }
}
