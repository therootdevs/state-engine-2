import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { PlatformAnalyticsService } from '@/modules/platform/platform-analytics/platform-analytics.service';

@Controller('platform/analytics')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('SUPER_ADMIN')
export class PlatformAnalyticsController {
  constructor(
    private readonly platformAnalyticsService: PlatformAnalyticsService,
  ) {}

  @Get('summary')
  async getSummary() {
    return this.platformAnalyticsService.getPlatformSummary();
  }

  @Get('tenant/:companyId/usage')
  async getTenantUsage(@Param('companyId') companyId: string) {
    return this.platformAnalyticsService.getTenantUsage(companyId);
  }
}
