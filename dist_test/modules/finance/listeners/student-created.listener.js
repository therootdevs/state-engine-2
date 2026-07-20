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
var StudentCreatedListener_1;
Object.defineProperty(exports, '__esModule', { value: true });
exports.StudentCreatedListener = void 0;
const common_1 = require('@nestjs/common');
const event_emitter_1 = require('@nestjs/event-emitter');
const finance_bootstrap_service_1 = require('@/modules/finance/services/finance-bootstrap.service');
let StudentCreatedListener =
  (StudentCreatedListener_1 = class StudentCreatedListener {
    constructor(bootstrapService) {
      this.bootstrapService = bootstrapService;
      this.logger = new common_1.Logger(StudentCreatedListener_1.name);
    }
    async handleStudentCreated(payload) {
      this.logger.log(
        `Student created event: ${payload.studentId} - creating fee demand and ledger entries`,
      );
      try {
        const result =
          await this.bootstrapService.ensureStudentFinanceBootstrap({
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
          `Error handling student.created event: ${error.message}`,
          error.stack,
        );
      }
    }
  });
exports.StudentCreatedListener = StudentCreatedListener;
__decorate(
  [
    (0, event_emitter_1.OnEvent)('student.created'),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object]),
    __metadata('design:returntype', Promise),
  ],
  StudentCreatedListener.prototype,
  'handleStudentCreated',
  null,
);
exports.StudentCreatedListener =
  StudentCreatedListener =
  StudentCreatedListener_1 =
    __decorate(
      [
        (0, common_1.Injectable)(),
        __metadata('design:paramtypes', [
          finance_bootstrap_service_1.FinanceBootstrapService,
        ]),
      ],
      StudentCreatedListener,
    );
//# sourceMappingURL=student-created.listener.js.map
