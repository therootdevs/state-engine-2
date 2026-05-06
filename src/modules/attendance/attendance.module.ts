import { Module } from '@nestjs/common';
import { AttendanceService } from '@/modules/attendance/services/attendance.service';
import { AttendanceController } from '@/modules/attendance/controllers/attendance.controller';
import { AttendanceMarkingService } from '@/modules/attendance/services/attendance-marking.service';
import { AttendanceMarkingController } from '@/modules/attendance/controllers/attendance-marking.controller';
import { AttendanceHeatmapService } from '@/modules/attendance/services/attendance-heatmap.service';
import { AttendanceHeatmapController } from '@/modules/attendance/controllers/attendance-heatmap.controller';
import { CommonModule } from '@/common/common.module';

@Module({
  imports: [CommonModule],
  controllers: [
    AttendanceController,
    AttendanceMarkingController,
    AttendanceHeatmapController,
  ],
  providers: [
    AttendanceService,
    AttendanceMarkingService,
    AttendanceHeatmapService,
  ],
  exports: [
    AttendanceService,
    AttendanceMarkingService,
    AttendanceHeatmapService,
  ],
})
export class AttendanceModule {}
