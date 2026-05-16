import { Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { CommonModule } from '@/common/common.module';
import { OrganizationManagementController } from '@/modules/platform/organization-management/organization-management.controller';
import { OrganizationManagementService } from '@/modules/platform/organization-management/organization-management.service';

@Module({
  imports: [CommonModule, EventEmitterModule],
  controllers: [OrganizationManagementController],
  providers: [OrganizationManagementService],
  exports: [OrganizationManagementService],
})
export class OrganizationManagementModule {}
