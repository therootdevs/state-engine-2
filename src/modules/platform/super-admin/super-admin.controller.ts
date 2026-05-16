import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { GetUserId } from '@/common/decorators/user-id.decorator';
import { GetCompanyId } from '@/common/decorators/company-id.decorator';
import { SuperAdminService } from '@/modules/platform/super-admin/super-admin.service';

@Controller('platform/super-admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('SUPER_ADMIN')
export class SuperAdminController {
  constructor(private readonly superAdminService: SuperAdminService) {}

  @Get('auth-context')
  async authContext(
    @GetUserId() userId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.superAdminService.getAuthContext(userId, companyId);
  }
}
