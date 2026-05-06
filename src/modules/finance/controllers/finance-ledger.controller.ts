import {
  Controller,
  Get,
  Post,
  Param,
  Query,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { GetCompanyId } from '@/common/decorators/company-id.decorator';
import { GetUserId } from '@/common/decorators/user-id.decorator';
import { FinanceLedgerService } from '@/modules/finance/services/finance-ledger.service';

@Controller('finance/ledger')
@UseGuards(JwtAuthGuard, RolesGuard)
export class FinanceLedgerController {
  constructor(private ledgerService: FinanceLedgerService) {}

  /**
   * GET /finance/ledger?search=&type=&status=&startDate=&endDate=
   * Get finance ledger with advanced filtering
   */
  @Get()
  @Roles('ADMIN', 'HOD', 'FINANCE')
  async getLedger(
    @GetCompanyId() companyId: string,
    @Query('studentId') studentId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    if (!studentId) {
      // Return company-wide summary if no student specified
      const summary = await this.ledgerService.getFinanceSummary(companyId);
      return {
        data: summary,
        meta: {
          companyId,
          type: 'summary',
        },
      };
    }

    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;

    const transactions = await this.ledgerService.getTransactionHistory(
      studentId,
      companyId,
      start,
      end,
    );

    return {
      data: {
        transactions,
        balances: {
          totalFees: transactions.reduce((sum, t) => {
            if (t.type === 'DEMAND') sum += t.amount;
            return sum;
          }, 0),
          totalPayments: transactions.reduce((sum, t) => {
            if (t.type === 'PAYMENT') sum += t.amount;
            return sum;
          }, 0),
          netBalance: transactions[0]?.balance || 0,
        },
      },
      meta: {
        studentId,
        startDate,
        endDate,
        totalTransactions: transactions.length,
      },
    };
  }

  /**
   * POST /finance/ledger/payment
   * Record a fee payment with audit trail
   */
  @Post('payment')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  @HttpCode(HttpStatus.CREATED)
  async recordPayment(
    @Body()
    body: {
      studentId: string;
      amount: number;
      paymentMode: string;
      referenceNo?: string;
      remarks?: string;
    },
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
  ) {
    return this.ledgerService.recordPayment(
      {
        studentId: body.studentId,
        transactionType: 'payment',
        amount: body.amount,
        paymentMode: body.paymentMode,
        referenceNo: body.referenceNo,
        description: `Payment received: ${body.paymentMode}`,
        remarks: body.remarks,
      },
      companyId,
      userId,
    );
  }

  /**
   * POST /finance/ledger/fee-demand
   * Record a fee charge/demand
   */
  @Post('fee-demand')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  @HttpCode(HttpStatus.CREATED)
  async recordFeeDemand(
    @Body()
    body: {
      studentId: string;
      amount: number;
      description: string;
      remarks?: string;
    },
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
  ) {
    return this.ledgerService.recordFeeDemand(
      {
        studentId: body.studentId,
        transactionType: 'fee_charge',
        amount: body.amount,
        description: body.description,
        remarks: body.remarks,
      },
      companyId,
      userId,
    );
  }

  /**
   * GET /finance/ledger/:transactionId/audit-trail
   * Get full audit trail for a transaction
   */
  @Get(':transactionId/audit-trail')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  async getAuditTrail(
    @Param('transactionId') transactionId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.ledgerService.getTransactionDetails(transactionId, companyId);
  }

  /**
   * GET /finance/ledger/summary
   * Get finance summary for company
   */
  @Get('summary')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  async getFinanceSummary(@GetCompanyId() companyId: string) {
    const summary = await this.ledgerService.getFinanceSummary(companyId);

    return {
      data: summary,
      meta: {
        companyId,
        generatedAt: new Date(),
      },
    };
  }
}
