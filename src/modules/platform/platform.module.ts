import { Module } from '@nestjs/common';
import { CommonModule } from '@/common/common.module';
import { PlatformController } from '@/modules/platform/platform.controller';
import { PlatformService } from '@/modules/platform/platform.service';
import { SuperAdminModule } from '@/modules/platform/super-admin/super-admin.module';
import { TenantManagementModule } from '@/modules/platform/tenant-management/tenant-management.module';
import { OrganizationManagementModule } from '@/modules/platform/organization-management/organization-management.module';
import { PlatformAnalyticsModule } from '@/modules/platform/platform-analytics/platform-analytics.module';
import { TenantSettingsModule } from '@/modules/platform/tenant-settings/tenant-settings.module';

@Module({
  imports: [
    CommonModule,
    SuperAdminModule,
    TenantManagementModule,
    OrganizationManagementModule,
    PlatformAnalyticsModule,
    TenantSettingsModule,
  ],
  controllers: [PlatformController],
  providers: [PlatformService],
  exports: [PlatformService],
})
export class PlatformModule {}
