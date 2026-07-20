import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import {
  MapTenantDomainDto,
  UpdateTenantModuleDto,
} from '@/modules/platform/tenant-management/dto/tenant-management.dto';
import { TenantManagementService } from '@/modules/platform/tenant-management/tenant-management.service';

@Controller('platform/tenants')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('SUPER_ADMIN')
export class TenantManagementController {
  constructor(
    private readonly tenantManagementService: TenantManagementService,
  ) {}

  @Patch(':companyId/suspend')
  async suspendTenant(@Param('companyId') companyId: string) {
    return this.tenantManagementService.suspendTenant(companyId);
  }

  @Patch(':companyId/activate')
  async activateTenant(@Param('companyId') companyId: string) {
    return this.tenantManagementService.activateTenant(companyId);
  }

  @Get(':companyId/modules')
  async listTenantModules(@Param('companyId') companyId: string) {
    return this.tenantManagementService.listTenantModules(companyId);
  }

  @Patch(':companyId/modules/:moduleKey')
  async updateTenantModule(
    @Param('companyId') companyId: string,
    @Param('moduleKey') moduleKey: string,
    @Body() dto: UpdateTenantModuleDto,
  ) {
    return this.tenantManagementService.updateTenantModule(
      companyId,
      moduleKey,
      dto,
    );
  }

  @Post(':companyId/domains')
  async mapTenantDomain(
    @Param('companyId') companyId: string,
    @Body() dto: MapTenantDomainDto,
  ) {
    return this.tenantManagementService.mapTenantDomain(companyId, dto);
  }
}
