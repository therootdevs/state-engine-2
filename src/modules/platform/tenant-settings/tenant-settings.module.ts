import { Module } from '@nestjs/common';
import { CommonModule } from '@/common/common.module';
import { TenantSettingsController } from '@/modules/platform/tenant-settings/tenant-settings.controller';
import { TenantSettingsService } from '@/modules/platform/tenant-settings/tenant-settings.service';

@Module({
  imports: [CommonModule],
  controllers: [TenantSettingsController],
  providers: [TenantSettingsService],
  exports: [TenantSettingsService],
})
export class TenantSettingsModule {}
