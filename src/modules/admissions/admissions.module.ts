import { Module } from '@nestjs/common';
import { AdmissionsService } from '@/modules/admissions/services/admissions.service';
import { AdmissionsController } from '@/modules/admissions/controllers/admissions.controller';
import { AdmissionsPublicController } from '@/modules/admissions/controllers/admissions-public.controller';
import { CommonModule } from '@/common/common.module';

@Module({
  imports: [CommonModule],
  controllers: [AdmissionsController, AdmissionsPublicController],
  providers: [AdmissionsService],
  exports: [AdmissionsService],
})
export class AdmissionsModule {}
