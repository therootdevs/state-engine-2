import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { NotificationsService } from '@/modules/notifications/services/notifications.service';

@Injectable()
export class PaymentNotificationListener {
  private logger = new Logger(PaymentNotificationListener.name);

  constructor(private notificationsService: NotificationsService) {}

  @OnEvent('payment.created')
  async handlePaymentCreated(payload: any) {
    this.logger.log(`Payment created event received: ${payload.id}`);

    try {
      await this.notificationsService.createNotification(payload.companyId, {
        userId: payload.userId,
        type: 'FEE',
        title: 'New Fee Demand Created',
        message: `New fee demand of ₹${payload.amount} created for ${payload.studentName}`,
        metadata: JSON.stringify({
          paymentId: payload.id,
          studentId: payload.studentId,
          amount: payload.amount,
        }),
      });
    } catch (error) {
      this.logger.error(
        'Error creating payment notification:',
        (error as Error).message,
      );
    }
  }

  @OnEvent('payment.received')
  async handlePaymentReceived(payload: any) {
    this.logger.log(`Payment received event: ${payload.id}`);

    try {
      // Notify accounting
      await this.notificationsService.createBulkNotifications(
        payload.companyId,
        {
          userIds: payload.accountingUserIds || [],
          type: 'FEE',
          title: 'Payment Received',
          message: `Payment of ₹${payload.amount} received from ${payload.studentName}`,
          metadata: JSON.stringify({
            paymentId: payload.id,
            studentId: payload.studentId,
            amount: payload.amount,
          }),
        },
      );
    } catch (error) {
      this.logger.error(
        'Error creating payment received notification:',
        (error as Error).message,
      );
    }
  }

  @OnEvent('payment.overdue')
  async handlePaymentOverdue(payload: any) {
    this.logger.log(`Payment overdue event: ${payload.feeId}`);

    try {
      await this.notificationsService.createNotification(payload.companyId, {
        userId: payload.userId,
        type: 'FEE',
        title: 'Payment Overdue',
        message: `Fee of ₹${payload.amount} is now overdue for ${payload.studentName}`,
        metadata: JSON.stringify({
          feeId: payload.feeId,
          studentId: payload.studentId,
          daysOverdue: payload.daysOverdue,
        }),
      });
    } catch (error) {
      this.logger.error(
        'Error creating payment overdue notification:',
        (error as Error).message,
      );
    }
  }
}
