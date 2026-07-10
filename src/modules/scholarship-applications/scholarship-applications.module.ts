import { Module } from '@nestjs/common';
import { ScholarshipApplicationsController } from './scholarship-applications.controller';
import { ScholarshipApplicationsService } from './scholarship-applications.service';
import { PrismaService } from '@/common/database/prisma.service';

@Module({
  controllers: [ScholarshipApplicationsController],
  providers: [
    ScholarshipApplicationsService,
    PrismaService,
  ],
})
export class ScholarshipApplicationsModule {}