import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { GetCompanyId } from '@/common/decorators/company-id.decorator';
import { FinanceDefaultersService } from '@/modules/finance/services/finance-defaulters.service';

@Controller('finance/defaulters')
@UseGuards(JwtAuthGuard, RolesGuard)
export class FinanceDefaultersController {
  constructor(private defaultersService: FinanceDefaultersService) {}

  /**
   * GET /finance/defaulters
   * Get all students with pending fees (defaulters)
   */
  @Get()
  @Roles('ADMIN', 'HOD', 'FINANCE')
  async getDefaulters(@GetCompanyId() companyId: string) {
    const { defaulters, stats } =
      await this.defaultersService.getDefaultersWithStats(companyId);

    return {
      data: {
        defaulters,
        stats,
      },
      meta: {
        totalDefaulters: defaulters.length,
        criticalCount: stats.criticalDefaulters,
        warningCount: stats.warningDefaulters,
      },
    };
  }

  /**
   * GET /finance/defaulters/report
   * Get defaulters analysis report
   */
  @Get('report')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  async getDefaultersReport(@GetCompanyId() companyId: string) {
    return this.defaultersService.getDefaultersReport(companyId);
  }

  /**
   * POST /finance/send-reminder
   * Send payment reminder to student
   */
  @Post('send-reminder')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  @HttpCode(HttpStatus.OK)
  async sendReminder(
    @Body() body: { email: string; studentName: string; pendingAmount: number },
  ) {
    return this.defaultersService.sendPaymentReminder(
      body.email,
      body.studentName,
      body.pendingAmount,
    );
  }
}
