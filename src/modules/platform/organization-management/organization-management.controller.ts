import {
  Body,
  Controller,
  Delete,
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
  CreateOrganizationDto,
  UpdateOrganizationCodeDto,
  UpdateOrganizationStatusDto,
} from '@/modules/platform/organization-management/dto/organization.dto';
import { OrganizationManagementService } from '@/modules/platform/organization-management/organization-management.service';

@Controller('platform/organizations')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('SUPER_ADMIN')
export class OrganizationManagementController {
  constructor(
    private readonly organizationManagementService: OrganizationManagementService,
  ) {}

  @Get()
  async listOrganizations() {
    return this.organizationManagementService.listOrganizations();
  }

  @Post()
  async createOrganization(@Body() dto: CreateOrganizationDto) {
    return this.organizationManagementService.createOrganization(dto);
  }

  @Patch(':organizationId/code')
  async updateOrganizationCode(
    @Param('organizationId') organizationId: string,
    @Body() dto: UpdateOrganizationCodeDto,
  ) {
    return this.organizationManagementService.updateOrganizationCode(
      organizationId,
      dto,
    );
  }

  @Patch(':organizationId/status')
  async updateOrganizationStatus(
    @Param('organizationId') organizationId: string,
    @Body() dto: UpdateOrganizationStatusDto,
  ) {
    return this.organizationManagementService.updateOrganizationStatus(
      organizationId,
      dto,
    );
  }

  @Delete(':organizationId')
  async deleteOrganization(@Param('organizationId') organizationId: string) {
    return this.organizationManagementService.deleteOrganization(
      organizationId,
    );
  }
}
