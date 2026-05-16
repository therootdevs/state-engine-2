import { Module } from '@nestjs/common';
import { CommonModule } from '@/common/common.module';
import { SuperAdminController } from '@/modules/platform/super-admin/super-admin.controller';
import { SuperAdminService } from '@/modules/platform/super-admin/super-admin.service';

@Module({
  imports: [CommonModule],
  controllers: [SuperAdminController],
  providers: [SuperAdminService],
  exports: [SuperAdminService],
})
export class SuperAdminModule {}
