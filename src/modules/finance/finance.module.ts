import { Module } from '@nestjs/common';
import { FinanceService } from '@/modules/finance/services/finance.service';
import { FinanceController } from '@/modules/finance/controllers/finance.controller';
import { FinanceDefaultersService } from '@/modules/finance/services/finance-defaulters.service';
import { FinanceDefaultersController } from '@/modules/finance/controllers/finance-defaulters.controller';
import { FinanceLedgerService } from '@/modules/finance/services/finance-ledger.service';
import { FinanceLedgerController } from '@/modules/finance/controllers/finance-ledger.controller';
import { FinanceBootstrapService } from '@/modules/finance/services/finance-bootstrap.service';
import { FinanceReconciliationService } from '@/modules/finance/services/finance-reconciliation.service';
import { FinanceReportJobProcessorService } from '@/modules/finance/services/finance-report-job-processor.service';
import { StudentCreatedListener } from '@/modules/finance/listeners/student-created.listener';
import { ReceiptDispatchListener } from '@/modules/finance/listeners/receipt-dispatch.listener';
import { CommonModule } from '@/common/common.module';

@Module({
  imports: [CommonModule],
  controllers: [
    FinanceController,
    FinanceDefaultersController,
    FinanceLedgerController,
  ],
  providers: [
    FinanceService,
    FinanceDefaultersService,
    FinanceLedgerService,
    FinanceBootstrapService,
    FinanceReconciliationService,
    FinanceReportJobProcessorService,
    StudentCreatedListener,
    ReceiptDispatchListener,
  ],
  exports: [
    FinanceService,
    FinanceDefaultersService,
    FinanceLedgerService,
    FinanceBootstrapService,
  ],
})
export class FinanceModule {}
