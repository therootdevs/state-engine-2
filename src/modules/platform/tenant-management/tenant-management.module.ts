import { Module } from '@nestjs/common';
import { CommonModule } from '@/common/common.module';
import { TenantManagementController } from '@/modules/platform/tenant-management/tenant-management.controller';
import { TenantManagementService } from '@/modules/platform/tenant-management/tenant-management.service';

@Module({
  imports: [CommonModule],
  controllers: [TenantManagementController],
  providers: [TenantManagementService],
  exports: [TenantManagementService],
})
export class TenantManagementModule {}
