import {
  Controller,
  Get,
  Post,
  Query,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { GetCompanyId } from '@/common/decorators/company-id.decorator';
import { GetUserId } from '@/common/decorators/user-id.decorator';
import { AttendanceMarkingService } from '@/modules/attendance/services/attendance-marking.service';

@Controller('attendance')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AttendanceMarkingController {
  constructor(private attendanceMarkingService: AttendanceMarkingService) {}

  /**
   * GET /attendance/marking?sectionId=&date=
   * Get students for attendance marking (1-screen interface)
   */
  @Get('marking')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async getStudentsForMarking(
    @Query('sectionId') sectionId: string,
    @Query('date') date: string,
    @GetCompanyId() companyId: string,
  ) {
    const records = await this.attendanceMarkingService.getStudentsForMarking(
      sectionId,
      date,
      companyId,
    );

    return {
      data: records,
      meta: {
        sectionId,
        date,
        totalStudents: records.length,
        markedCount: records.filter((r) => r.status !== null).length,
      },
    };
  }

  /**
   * POST /attendance/mark
   * Mark attendance for multiple students
   */
  @Post('mark')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  @HttpCode(HttpStatus.OK)
  async markAttendance(
    @Body()
    body: {
      sectionId: string;
      date: string;
      records: Array<{
        studentId: string;
        status: 'PRESENT' | 'ABSENT' | 'LATE' | 'LEAVE';
        remarks?: string;
      }>;
    },
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
  ) {
    return this.attendanceMarkingService.markAttendance(
      body,
      companyId,
      userId,
    );
  }

  /**
   * GET /attendance/history?sectionId=&startDate=&endDate=
   * Get attendance history for section
   */
  @Get('history')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async getAttendanceHistory(
    @Query('sectionId') sectionId: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @GetCompanyId() companyId?: string,
  ) {
    const sessions = await this.attendanceMarkingService.getAttendanceHistory(
      sectionId,
      startDate,
      endDate,
      companyId,
    );

    return {
      data: sessions,
      meta: {
        sectionId,
        startDate,
        endDate,
        totalSessions: sessions.length,
      },
    };
  }
}
