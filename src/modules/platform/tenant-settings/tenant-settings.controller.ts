import { Body, Controller, Get, Param, Put, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { UpdateTenantSettingsDto } from '@/modules/platform/tenant-settings/dto/tenant-settings.dto';
import { TenantSettingsService } from '@/modules/platform/tenant-settings/tenant-settings.service';

@Controller('platform/tenant-settings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TenantSettingsController {
  constructor(private readonly tenantSettingsService: TenantSettingsService) {}

  @Get(':companyId')
  @Roles('SUPER_ADMIN', 'ADMIN')
  async getSettings(@Param('companyId') companyId: string) {
    return this.tenantSettingsService.getSettings(companyId);
  }

  @Put(':companyId')
  @Roles('SUPER_ADMIN', 'ADMIN')
  async updateSettings(
    @Param('companyId') companyId: string,
    @Body() dto: UpdateTenantSettingsDto,
  ) {
    return this.tenantSettingsService.updateSettings(companyId, dto);
  }
}
