import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { GetCompanyId } from '@/common/decorators/company-id.decorator';
import { PlatformService } from '@/modules/platform/platform.service';

@Controller('platform')
@UseGuards(JwtAuthGuard)
export class PlatformController {
  constructor(private readonly platformService: PlatformService) {}

  @Get('/tenant-context')
  async tenantContext(@GetCompanyId() companyId: string) {
    return this.platformService.tenantContext(companyId);
  }
}
