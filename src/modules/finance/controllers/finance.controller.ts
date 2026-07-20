import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  UseGuards,
  Query,
  Req,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { PermissionGuard } from '@/common/guards/permission.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { GetCompanyId } from '@/common/decorators/company-id.decorator';
import { GetUserId } from '@/common/decorators/user-id.decorator';
import { FinanceService } from '@/modules/finance/services/finance.service';
import {
  CreateFeeDemandDto,
  UpdateFeeDemandDto,
  CreateFeePaymentDto,
  ReviewFeePaymentDto,
  LogReceiptDownloadDto,
  UpdateReceiptBrandingDto,
  UpdateFeePolicyDto,
  CreateFeeComponentDto,
  UpdateFeeComponentDto,
  CreateFeeInvoiceDto,
  CreateReportJobDto,
  CreateFeeStructureDto,
  ListFeeStructuresQueryDto,
  CreateFeeDiscountDto,
  ListFeeDiscountsQueryDto,
  CreateFeeAllocationDto,
  ListFeeAllocationsQueryDto,
  CreateFeeCreditNoteDto,
  ListFeeCreditNotesQueryDto,
  CreateScholarshipDisbursementDto,
  CreateWaiverRequestDto,
  ReviewWaiverRequestDto,
  AllocatePaymentToInstallmentDto,
  ChequeBounceDto,
  GatewayCallbackDto,
  CreateRefundDto,
  BulkCreateFeeDemandDto,
  ConfigureReceiptSequenceDto,
  ImportBankStatementDto,
} from '@/modules/finance/dtos/finance.dto';

type FeeCategory = 'GENERAL' | 'SC_ST' | 'OBC';

@Controller('finance')
@UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
export class FinanceController {
  constructor(private financeService: FinanceService) {}

  @Get('fee-policies')
  @Roles('ADMIN', 'HOD')
  async getFeePolicies(@GetCompanyId() companyId: string) {
    return this.financeService.getFeePolicies(companyId);
  }

  @Put('fee-policies/:category')
  @Roles('ADMIN', 'HOD')
  async updateFeePolicy(
    @GetCompanyId() companyId: string,
    @Param('category') category: FeeCategory,
    @Body() dto: UpdateFeePolicyDto,
  ) {
    return this.financeService.updateFeePolicy(companyId, category, dto);
  }

  @Post('fee-components')
  @Roles('ADMIN', 'HOD')
  @HttpCode(HttpStatus.CREATED)
  async createFeeComponent(
    @GetCompanyId() companyId: string,
    @Body() dto: CreateFeeComponentDto,
  ) {
    return this.financeService.createFeeComponent(companyId, dto);
  }

  @Get('fee-components')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  async getFeeComponents(@GetCompanyId() companyId: string) {
    return this.financeService.getFeeComponents(companyId);
  }

  @Put('fee-components/:id')
  @Roles('ADMIN', 'HOD')
  async updateFeeComponent(
    @GetCompanyId() companyId: string,
    @Param('id') componentId: string,
    @Body() dto: UpdateFeeComponentDto,
  ) {
    return this.financeService.updateFeeComponent(companyId, componentId, dto);
  }

  @Post('fee-structures')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  @HttpCode(HttpStatus.CREATED)
  async createFeeStructure(
    @GetCompanyId() companyId: string,
    @Body() dto: CreateFeeStructureDto,
  ) {
    return this.financeService.createFeeStructure(companyId, dto);
  }

  @Get('fee-structures')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  async listFeeStructures(
    @GetCompanyId() companyId: string,
    @Query() query: ListFeeStructuresQueryDto,
  ) {
    return this.financeService.listFeeStructures(companyId, query);
  }

  @Post('fee-discounts')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  @HttpCode(HttpStatus.CREATED)
  async createFeeDiscount(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: CreateFeeDiscountDto,
  ) {
    return this.financeService.createFeeDiscount(companyId, userId, dto);
  }

  @Get('fee-discounts')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  async listFeeDiscounts(
    @GetCompanyId() companyId: string,
    @Query() query: ListFeeDiscountsQueryDto,
  ) {
    return this.financeService.listFeeDiscounts(companyId, query);
  }

  @Post('invoices')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  @HttpCode(HttpStatus.CREATED)
  async createFeeInvoice(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: CreateFeeInvoiceDto,
  ) {
    return this.financeService.createFeeInvoice(companyId, dto, userId);
  }

  @Post('allocations')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  @HttpCode(HttpStatus.CREATED)
  async createFeeAllocation(
    @GetCompanyId() companyId: string,
    @Body() dto: CreateFeeAllocationDto,
  ) {
    return this.financeService.createFeeAllocation(companyId, dto);
  }

  @Get('allocations')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  async listFeeAllocations(
    @GetCompanyId() companyId: string,
    @Query() query: ListFeeAllocationsQueryDto,
  ) {
    return this.financeService.listFeeAllocations(companyId, query);
  }

  @Post('credit-notes')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  @HttpCode(HttpStatus.CREATED)
  async createFeeCreditNote(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: CreateFeeCreditNoteDto,
  ) {
    return this.financeService.createFeeCreditNote(companyId, userId, dto);
  }

  @Get('credit-notes')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  async listFeeCreditNotes(
    @GetCompanyId() companyId: string,
    @Query() query: ListFeeCreditNotesQueryDto,
  ) {
    return this.financeService.listFeeCreditNotes(companyId, query);
  }

  @Get('invoices')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  async getFeeInvoices(
    @GetCompanyId() companyId: string,
    @Query('skip') skip = 0,
    @Query('take') take = 20,
  ) {
    return this.financeService.getFeeInvoices(
      companyId,
      Number(skip),
      Number(take),
    );
  }

  @Get('aging/outstanding')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  async getOutstandingAging(@GetCompanyId() companyId: string) {
    return this.financeService.getOutstandingAging(companyId);
  }

  @Post('reports/jobs')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  @HttpCode(HttpStatus.CREATED)
  async createReportJob(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: CreateReportJobDto,
  ) {
    return this.financeService.createReportJob(companyId, userId, dto);
  }

  @Get('reports/jobs')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  async listReportJobs(
    @GetCompanyId() companyId: string,
    @Query('status') status?: string,
  ) {
    return this.financeService.listReportJobs(companyId, status);
  }

  // FEE DEMAND ENDPOINTS
  @Post('fee-demands')
  @Roles('ADMIN', 'HOD')
  @HttpCode(HttpStatus.CREATED)
  async createFeeDemand(
    @GetCompanyId() companyId: string,
    @Body() createFeeDemandDto: CreateFeeDemandDto,
  ) {
    return this.financeService.createFeeDemand(companyId, createFeeDemandDto);
  }

  @Get('fee-demands')
  @Roles('ADMIN', 'HOD', 'STUDENT', 'PARENT')
  async getFeeDemands(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Req() req: any,
    @Query('skip') skip = 0,
    @Query('take') take = 10,
    @Query('studentId') studentId?: string,
  ) {
    const roleNames = ((req.user?.roles || []) as string[]).map((role) =>
      String(role).toUpperCase(),
    );

    if (roleNames.includes('STUDENT') || studentId === 'me') {
      return this.financeService.getFeeDemandsForCurrentStudent(
        userId,
        companyId,
      );
    }

    if (studentId) {
      return this.financeService.getFeeDemandsByStudent(studentId, companyId);
    }

    const demands = await this.financeService.getFeeDemandsByCompany(
      companyId,
      Number(skip),
      Number(take),
    );
    const count =
      await this.financeService.getFeeDemandCountForCompany(companyId);

    return {
      data: demands,
      pagination: {
        total: count,
        skip: Number(skip),
        take: Number(take),
      },
    };
  }

  @Get('fee-demands/:id')
  @Roles('ADMIN', 'HOD', 'STUDENT', 'PARENT')
  async getFeeDemand(
    @Param('id') demandId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.financeService.getFeeDemand(demandId, companyId);
  }

  @Get('fee-demands/student/:studentId')
  @Roles('ADMIN', 'HOD', 'STUDENT', 'PARENT')
  async getStudentFeeDemands(
    @Param('studentId') studentId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.financeService.getFeeDemandsByStudent(studentId, companyId);
  }

  @Put('fee-demands/:id')
  @Roles('ADMIN', 'HOD')
  async updateFeeDemand(
    @Param('id') demandId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() updateFeeDemandDto: UpdateFeeDemandDto,
  ) {
    return this.financeService.updateFeeDemand(
      demandId,
      companyId,
      updateFeeDemandDto,
      userId,
    );
  }

  @Delete('fee-demands/:id')
  @Roles('ADMIN')
  async deleteFeeDemand(
    @Param('id') demandId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.financeService.deleteFeeDemand(demandId, companyId);
  }

  // FEE PAYMENT ENDPOINTS
  @Post('payments')
  @Roles('ADMIN', 'HOD', 'STUDENT', 'PARENT')
  @HttpCode(HttpStatus.CREATED)
  async recordFeePaymentCanonical(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Req() req: any,
    @Body() createFeePaymentDto: CreateFeePaymentDto,
  ) {
    const roleNames = ((req.user?.roles || []) as string[]).map((role) =>
      String(role).toUpperCase(),
    );
    return this.financeService.recordFeePayment(
      companyId,
      createFeePaymentDto,
      userId,
      roleNames,
    );
  }

  @Post('fee-payments')
  @Roles('ADMIN', 'HOD', 'STUDENT', 'PARENT')
  @HttpCode(HttpStatus.CREATED)
  async recordFeePayment(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Req() req: any,
    @Body() createFeePaymentDto: CreateFeePaymentDto,
  ) {
    const roleNames = ((req.user?.roles || []) as string[]).map((role) =>
      String(role).toUpperCase(),
    );
    return this.financeService.recordFeePayment(
      companyId,
      createFeePaymentDto,
      userId,
      roleNames,
    );
  }

  @Post('payments/:id/approve')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  async approveFeePaymentCanonical(
    @Param('id') paymentId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: ReviewFeePaymentDto,
  ) {
    return this.financeService.approveFeePayment(
      paymentId,
      companyId,
      userId,
      dto,
    );
  }

  @Post('fee-payments/:id/approve')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  async approveFeePayment(
    @Param('id') paymentId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: ReviewFeePaymentDto,
  ) {
    return this.financeService.approveFeePayment(
      paymentId,
      companyId,
      userId,
      dto,
    );
  }

  @Post('payments/:id/reject')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  async rejectFeePaymentCanonical(
    @Param('id') paymentId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: ReviewFeePaymentDto,
  ) {
    return this.financeService.rejectFeePayment(
      paymentId,
      companyId,
      userId,
      dto,
    );
  }

  @Post('fee-payments/:id/reject')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  async rejectFeePayment(
    @Param('id') paymentId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: ReviewFeePaymentDto,
  ) {
    return this.financeService.rejectFeePayment(
      paymentId,
      companyId,
      userId,
      dto,
    );
  }

  @Get('payments')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  async getFeePaymentsCanonical(
    @GetCompanyId() companyId: string,
    @Query('skip') skip = 0,
    @Query('take') take = 10,
    @Query('approvalStatus')
    approvalStatus?: 'PENDING' | 'APPROVED' | 'REJECTED',
  ) {
    const payments = await this.financeService.getFeePaymentsByCompany(
      companyId,
      Number(skip),
      Number(take),
      approvalStatus,
    );
    const count = await this.financeService.getFeePaymentsCountForCompany(
      companyId,
      approvalStatus,
    );

    return {
      data: payments,
      pagination: {
        total: count,
        skip: Number(skip),
        take: Number(take),
      },
    };
  }

  @Get('fee-payments')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  async getFeePayments(
    @GetCompanyId() companyId: string,
    @Query('skip') skip = 0,
    @Query('take') take = 10,
    @Query('approvalStatus')
    approvalStatus?: 'PENDING' | 'APPROVED' | 'REJECTED',
  ) {
    const payments = await this.financeService.getFeePaymentsByCompany(
      companyId,
      Number(skip),
      Number(take),
      approvalStatus,
    );
    const count = await this.financeService.getFeePaymentsCountForCompany(
      companyId,
      approvalStatus,
    );

    return {
      data: payments,
      pagination: {
        total: count,
        skip: Number(skip),
        take: Number(take),
      },
    };
  }

  @Get('payments/:id')
  @Roles('ADMIN', 'HOD', 'FINANCE', 'STUDENT', 'PARENT')
  async getFeePaymentCanonical(
    @Param('id') paymentId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.financeService.getFeePayment(paymentId, companyId);
  }

  @Get('fee-payments/:id')
  @Roles('ADMIN', 'HOD', 'FINANCE', 'STUDENT', 'PARENT')
  async getFeePayment(
    @Param('id') paymentId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.financeService.getFeePayment(paymentId, companyId);
  }

  @Get('payments/student/:studentId')
  @Roles('ADMIN', 'HOD', 'FINANCE', 'STUDENT', 'PARENT')
  async getStudentFeePaymentsCanonical(
    @Param('studentId') studentId: string,
    @GetUserId() userId: string,
    @GetCompanyId() companyId: string,
    @Req() req: any,
  ) {
    const roleNames = ((req.user?.roles || []) as string[]).map((role) =>
      String(role).toUpperCase(),
    );

    if (roleNames.includes('STUDENT') || studentId === 'me') {
      return this.financeService.getFeePaymentsForCurrentStudent(
        userId,
        companyId,
      );
    }

    return this.financeService.getFeePaymentsByStudent(studentId, companyId);
  }

  @Get('fee-payments/student/:studentId')
  @Roles('ADMIN', 'HOD', 'FINANCE', 'STUDENT', 'PARENT')
  async getStudentFeePayments(
    @Param('studentId') studentId: string,
    @GetUserId() userId: string,
    @GetCompanyId() companyId: string,
    @Req() req: any,
  ) {
    const roleNames = ((req.user?.roles || []) as string[]).map((role) =>
      String(role).toUpperCase(),
    );

    if (roleNames.includes('STUDENT') || studentId === 'me') {
      return this.financeService.getFeePaymentsForCurrentStudent(
        userId,
        companyId,
      );
    }

    return this.financeService.getFeePaymentsByStudent(studentId, companyId);
  }

  @Delete('payments/:id')
  @Roles('ADMIN')
  async deleteFeePaymentCanonical(
    @Param('id') paymentId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.financeService.deleteFeePayment(paymentId, companyId);
  }

  @Delete('fee-payments/:id')
  @Roles('ADMIN')
  async deleteFeePayment(
    @Param('id') paymentId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.financeService.deleteFeePayment(paymentId, companyId);
  }

  // LEDGER ENDPOINTS
  @Get('ledger/student/:studentId')
  @Roles('ADMIN', 'HOD', 'STUDENT', 'PARENT')
  async getStudentLedger(
    @Param('studentId') studentId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.financeService.getStudentLedger(studentId, companyId);
  }

  @Get('summary/student/:studentId')
  @Roles('ADMIN', 'HOD', 'STUDENT', 'PARENT')
  async getStudentFinancialSummary(
    @Param('studentId') studentId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.financeService.getStudentFinancialSummary(studentId, companyId);
  }

  // LEDGER MAINTENANCE ENDPOINTS
  @Post('ledger/student/:studentId/recalculate')
  @Roles('ADMIN')
  async recalculateLedgerBalances(
    @Param('studentId') studentId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.financeService.recalculateLedgerBalances(studentId, companyId);
  }

  @Delete('ledger/student/:studentId/clear')
  @Roles('ADMIN')
  async clearCorruptedLedger(
    @Param('studentId') studentId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.financeService.clearCorruptedLedger(studentId, companyId);
  }

  // RECEIPT ENDPOINTS
  @Get('receipts')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  async listReceiptLogs(
    @GetCompanyId() companyId: string,
    @Query('financialYear') financialYear?: string,
    @Query('skip') skip = 0,
    @Query('take') take = 50,
  ) {
    return this.financeService.getReceiptLogs(
      companyId,
      financialYear,
      Number(skip),
      Number(take),
    );
  }

  @Get('receipts/payment/:paymentId')
  @Roles('ADMIN', 'HOD', 'FINANCE', 'STUDENT', 'PARENT')
  async getReceiptByPayment(
    @Param('paymentId') paymentId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.financeService.getReceiptViewByPayment(paymentId, companyId);
  }

  @Post('receipts/payment/:paymentId/generate')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  @HttpCode(HttpStatus.CREATED)
  async generateReceipt(
    @Param('paymentId') paymentId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
  ) {
    return this.financeService.generateReceipt(paymentId, companyId, userId);
  }

  @Post('receipts/payment/:paymentId/download')
  @Roles('ADMIN', 'HOD', 'FINANCE', 'STUDENT', 'PARENT')
  @HttpCode(HttpStatus.CREATED)
  async logReceiptDownload(
    @Param('paymentId') paymentId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() body: LogReceiptDownloadDto,
  ) {
    return this.financeService.logReceiptDownload(
      paymentId,
      companyId,
      userId,
      body.receiptNo,
      body.copyType,
      body.metadata,
    );
  }

  @Get('receipts/export')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  async exportReceiptLogs(
    @GetCompanyId() companyId: string,
    @Query('financialYear') financialYear?: string,
    @Query('format') format: 'csv' | 'xlsx' = 'csv',
  ) {
    return this.financeService.exportReceiptLogs(
      companyId,
      financialYear,
      format,
    );
  }

  @Get('receipts/branding')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  async getReceiptBranding(@GetCompanyId() companyId: string) {
    return this.financeService.getReceiptBranding(companyId);
  }

  @Put('receipts/branding')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  async updateReceiptBranding(
    @GetCompanyId() companyId: string,
    @Body() dto: UpdateReceiptBrandingDto,
  ) {
    return this.financeService.updateReceiptBranding(companyId, dto);
  }

  @Post('scholarships/disburse')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  async disburseScholarship(
    @GetCompanyId() companyId: string,
    @Body() dto: CreateScholarshipDisbursementDto,
  ) {
    return this.financeService.disburseScholarship(companyId, dto);
  }

  @Post('waivers')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  async createWaiver(
    @GetCompanyId() companyId: string,
    @Body() dto: CreateWaiverRequestDto,
  ) {
    return this.financeService.createWaiverRequest(companyId, dto);
  }

  @Post('waivers/:id/review')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  async reviewWaiver(
    @Param('id') waiverId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: ReviewWaiverRequestDto,
  ) {
    return this.financeService.reviewWaiverRequest(
      waiverId,
      companyId,
      userId,
      dto,
    );
  }

  @Post('allocations/installment')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  async allocateToInstallment(
    @GetCompanyId() companyId: string,
    @Body() dto: AllocatePaymentToInstallmentDto,
  ) {
    return this.financeService.allocatePaymentToInstallment(companyId, dto);
  }

  @Post('payments/:id/cheque-bounce')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  async handleChequeBounce(
    @Param('id') paymentId: string,
    @GetCompanyId() companyId: string,
    @Body() dto: ChequeBounceDto,
  ) {
    return this.financeService.handleChequeBounce(paymentId, companyId, dto);
  }

  @Post('gateway/callback')
  async gatewayCallback(
    @GetCompanyId() companyId: string,
    @Body() dto: GatewayCallbackDto,
  ) {
    return this.financeService.handleGatewayCallback(companyId, dto);
  }

  @Post('refunds')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  async createRefund(
    @GetCompanyId() companyId: string,
    @Body() dto: CreateRefundDto,
  ) {
    return this.financeService.createRefund(companyId, dto);
  }

  @Get('demand-letter/student/:studentId')
  @Roles('ADMIN', 'HOD', 'FINANCE', 'STUDENT', 'PARENT')
  async generateDemandLetter(
    @Param('studentId') studentId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.financeService.generateDemandLetter(studentId, companyId);
  }

  @Post('fee-demands/bulk')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  async bulkCreateDemands(
    @GetCompanyId() companyId: string,
    @Body() dto: BulkCreateFeeDemandDto,
  ) {
    return this.financeService.bulkCreateFeeDemand(companyId, dto);
  }

  @Post('financial-year/close')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  async closeFinancialYear(
    @GetCompanyId() companyId: string,
    @Body() body: { financialYear: string },
  ) {
    return this.financeService.closeFinancialYear(
      companyId,
      body.financialYear,
    );
  }

  @Put('receipt-sequence')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  async configureReceiptSequence(
    @GetCompanyId() companyId: string,
    @Body() dto: ConfigureReceiptSequenceDto,
  ) {
    return this.financeService.configureReceiptSequence(companyId, dto);
  }

  @Get('day-book')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  async dayBook(
    @GetCompanyId() companyId: string,
    @Query('date') date?: string,
  ) {
    return this.financeService.getDayBook(
      companyId,
      date ? new Date(date) : new Date(),
    );
  }

  @Get('day-book/export')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  async exportDayBook(
    @GetCompanyId() companyId: string,
    @Query('date') date?: string,
    @Query('format') format: 'xlsx' | 'pdf' = 'xlsx',
  ) {
    return this.financeService.exportDayBook(
      companyId,
      date ? new Date(date) : new Date(),
      format,
    );
  }

  @Post('bank-reconciliation/import')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  async importBankStatement(
    @GetCompanyId() companyId: string,
    @Body() dto: ImportBankStatementDto,
  ) {
    return this.financeService.importBankStatement(companyId, dto);
  }

  @Post('bank-reconciliation/match')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  async runBankReconciliation(@GetCompanyId() companyId: string) {
    return this.financeService.runBankReconciliation(companyId);
  }
}
