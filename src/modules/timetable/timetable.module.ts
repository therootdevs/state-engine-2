import { Module } from '@nestjs/common';
import { TimetableService } from '@/modules/timetable/services/timetable.service';
import { TimetableController } from '@/modules/timetable/controllers/timetable.controller';
import { PrismaService } from '@/common/database/prisma.service';

@Module({
  controllers: [TimetableController],
  providers: [TimetableService, PrismaService],
  exports: [TimetableService, PrismaService],
})
export class TimetableModule {}
