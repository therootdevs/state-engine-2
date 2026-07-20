'use strict';
var __decorate =
  (this && this.__decorate) ||
  function (decorators, target, key, desc) {
    var c = arguments.length,
      r =
        c < 3
          ? target
          : desc === null
            ? (desc = Object.getOwnPropertyDescriptor(target, key))
            : desc,
      d;
    if (typeof Reflect === 'object' && typeof Reflect.decorate === 'function')
      r = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i = decorators.length - 1; i >= 0; i--)
        if ((d = decorators[i]))
          r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return (c > 3 && r && Object.defineProperty(target, key, r), r);
  };
var __metadata =
  (this && this.__metadata) ||
  function (k, v) {
    if (typeof Reflect === 'object' && typeof Reflect.metadata === 'function')
      return Reflect.metadata(k, v);
  };
var PaymentNotificationListener_1;
Object.defineProperty(exports, '__esModule', { value: true });
exports.PaymentNotificationListener = void 0;
const common_1 = require('@nestjs/common');
const event_emitter_1 = require('@nestjs/event-emitter');
const notifications_service_1 = require('@/modules/notifications/services/notifications.service');
let PaymentNotificationListener =
  (PaymentNotificationListener_1 = class PaymentNotificationListener {
    constructor(notificationsService) {
      this.notificationsService = notificationsService;
      this.logger = new common_1.Logger(PaymentNotificationListener_1.name);
    }
    async handlePaymentCreated(payload) {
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
          error.message,
        );
      }
    }
    async handlePaymentReceived(payload) {
      this.logger.log(`Payment received event: ${payload.id}`);
      try {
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
          error.message,
        );
      }
    }
    async handlePaymentOverdue(payload) {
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
          error.message,
        );
      }
    }
  });
exports.PaymentNotificationListener = PaymentNotificationListener;
__decorate(
  [
    (0, event_emitter_1.OnEvent)('payment.created'),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object]),
    __metadata('design:returntype', Promise),
  ],
  PaymentNotificationListener.prototype,
  'handlePaymentCreated',
  null,
);
__decorate(
  [
    (0, event_emitter_1.OnEvent)('payment.received'),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object]),
    __metadata('design:returntype', Promise),
  ],
  PaymentNotificationListener.prototype,
  'handlePaymentReceived',
  null,
);
__decorate(
  [
    (0, event_emitter_1.OnEvent)('payment.overdue'),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object]),
    __metadata('design:returntype', Promise),
  ],
  PaymentNotificationListener.prototype,
  'handlePaymentOverdue',
  null,
);
exports.PaymentNotificationListener =
  PaymentNotificationListener =
  PaymentNotificationListener_1 =
    __decorate(
      [
        (0, common_1.Injectable)(),
        __metadata('design:paramtypes', [
          notifications_service_1.NotificationsService,
        ]),
      ],
      PaymentNotificationListener,
    );
//# sourceMappingURL=payment-notification.listener.js.map
