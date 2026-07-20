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
Object.defineProperty(exports, '__esModule', { value: true });
exports.FinanceModule = void 0;
const common_1 = require('@nestjs/common');
const finance_service_1 = require('@/modules/finance/services/finance.service');
const finance_controller_1 = require('@/modules/finance/controllers/finance.controller');
const finance_defaulters_service_1 = require('@/modules/finance/services/finance-defaulters.service');
const finance_defaulters_controller_1 = require('@/modules/finance/controllers/finance-defaulters.controller');
const finance_ledger_service_1 = require('@/modules/finance/services/finance-ledger.service');
const finance_ledger_controller_1 = require('@/modules/finance/controllers/finance-ledger.controller');
const finance_bootstrap_service_1 = require('@/modules/finance/services/finance-bootstrap.service');
const finance_reconciliation_service_1 = require('@/modules/finance/services/finance-reconciliation.service');
const finance_report_job_processor_service_1 = require('@/modules/finance/services/finance-report-job-processor.service');
const student_created_listener_1 = require('@/modules/finance/listeners/student-created.listener');
const receipt_dispatch_listener_1 = require('@/modules/finance/listeners/receipt-dispatch.listener');
const common_module_1 = require('@/common/common.module');
let FinanceModule = class FinanceModule {};
exports.FinanceModule = FinanceModule;
exports.FinanceModule = FinanceModule = __decorate(
  [
    (0, common_1.Module)({
      imports: [common_module_1.CommonModule],
      controllers: [
        finance_controller_1.FinanceController,
        finance_defaulters_controller_1.FinanceDefaultersController,
        finance_ledger_controller_1.FinanceLedgerController,
      ],
      providers: [
        finance_service_1.FinanceService,
        finance_defaulters_service_1.FinanceDefaultersService,
        finance_ledger_service_1.FinanceLedgerService,
        finance_bootstrap_service_1.FinanceBootstrapService,
        finance_reconciliation_service_1.FinanceReconciliationService,
        finance_report_job_processor_service_1.FinanceReportJobProcessorService,
        student_created_listener_1.StudentCreatedListener,
        receipt_dispatch_listener_1.ReceiptDispatchListener,
      ],
      exports: [
        finance_service_1.FinanceService,
        finance_defaulters_service_1.FinanceDefaultersService,
        finance_ledger_service_1.FinanceLedgerService,
        finance_bootstrap_service_1.FinanceBootstrapService,
      ],
    }),
  ],
  FinanceModule,
);
//# sourceMappingURL=finance.module.js.map
