import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { GetCompanyId } from '@/common/decorators/company-id.decorator';
import { AttendanceHeatmapService } from '@/modules/attendance/services/attendance-heatmap.service';

@Controller('attendance/heatmap')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AttendanceHeatmapController {
  constructor(private heatmapService: AttendanceHeatmapService) {}

  /**
   * GET /attendance/heatmap?sectionId=&month=YYYY-MM
   * Get attendance heatmap for a section in a given month
   */
  @Get()
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async getHeatmapData(
    @Query('sectionId') sectionId: string,
    @Query('month') month: string, // Format: YYYY-MM
    @GetCompanyId() companyId: string,
  ) {
    const data = await this.heatmapService.getHeatmapData(
      sectionId,
      month,
      companyId,
    );

    return {
      data,
      meta: {
        sectionId,
        month,
        totalDays: data.heatmapDays.length,
        totalStudents: data.stats.totalStudents,
      },
    };
  }

  /**
   * GET /attendance/heatmap/summary?month=YYYY-MM
   * Get monthly attendance summary for all sections
   */
  @Get('summary')
  @Roles('ADMIN', 'HOD')
  async getMonthlyAttendanceSummary(
    @Query('month') month: string,
    @GetCompanyId() companyId: string,
  ) {
    const summary = await this.heatmapService.getMonthlyAttendanceSummary(
      month,
      companyId,
    );

    return {
      data: summary,
      meta: {
        month,
        totalSections: summary.length,
        averageCompanyAttendance: Math.round(
          summary.reduce((sum, s) => sum + s.averageAttendance, 0) /
            (summary.length || 1),
        ),
      },
    };
  }

  @Get('export')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async exportHeatmap(
    @Query('sectionId') sectionId: string,
    @Query('month') month: string,
    @Query('format') format: 'xlsx' | 'pdf' = 'xlsx',
    @GetCompanyId() companyId: string,
  ) {
    return this.heatmapService.exportHeatmap(
      sectionId,
      month,
      companyId,
      format,
    );
  }
}
