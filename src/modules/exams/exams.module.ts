import { Module } from '@nestjs/common';
import { ExamsService } from '@/modules/exams/services/exams.service';
import { ExamsController } from '@/modules/exams/controllers/exams.controller';
import { PrismaService } from '@/common/database/prisma.service';

@Module({
  controllers: [ExamsController],
  providers: [ExamsService, PrismaService],
  exports: [ExamsService, PrismaService],
})
export class ExamsModule {}
