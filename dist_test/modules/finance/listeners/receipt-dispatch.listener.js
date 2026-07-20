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
var ReceiptDispatchListener_1;
Object.defineProperty(exports, '__esModule', { value: true });
exports.ReceiptDispatchListener = void 0;
const common_1 = require('@nestjs/common');
const event_emitter_1 = require('@nestjs/event-emitter');
const finance_service_1 = require('@/modules/finance/services/finance.service');
let ReceiptDispatchListener =
  (ReceiptDispatchListener_1 = class ReceiptDispatchListener {
    constructor(financeService) {
      this.financeService = financeService;
      this.logger = new common_1.Logger(ReceiptDispatchListener_1.name);
    }
    async handleReceiptDispatch(payload) {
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
          `Receipt email dispatch failed for payment ${payload.paymentId}: ${error.message}`,
        );
      }
    }
  });
exports.ReceiptDispatchListener = ReceiptDispatchListener;
__decorate(
  [
    (0, event_emitter_1.OnEvent)('finance.receipt.dispatch', { async: true }),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object]),
    __metadata('design:returntype', Promise),
  ],
  ReceiptDispatchListener.prototype,
  'handleReceiptDispatch',
  null,
);
exports.ReceiptDispatchListener =
  ReceiptDispatchListener =
  ReceiptDispatchListener_1 =
    __decorate(
      [
        (0, common_1.Injectable)(),
        __metadata('design:paramtypes', [finance_service_1.FinanceService]),
      ],
      ReceiptDispatchListener,
    );
//# sourceMappingURL=receipt-dispatch.listener.js.map
