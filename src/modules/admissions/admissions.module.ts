import { Module } from '@nestjs/common';
import { AdmissionsService } from '@/modules/admissions/services/admissions.service';
import { AdmissionsController } from '@/modules/admissions/controllers/admissions.controller';
import { AdmissionsPublicController } from '@/modules/admissions/controllers/admissions-public.controller';
import { PrismaService } from '@/common/database/prisma.service';

@Module({
  controllers: [AdmissionsController, AdmissionsPublicController],
  providers: [AdmissionsService, PrismaService],
  exports: [AdmissionsService, PrismaService],
})
export class AdmissionsModule {}
