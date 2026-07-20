import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  UseGuards,
  Query,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { PermissionGuard } from '@/common/guards/permission.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { GetCompanyId } from '@/common/decorators/company-id.decorator';
import { GetUserId } from '@/common/decorators/user-id.decorator';
import { AttendanceService } from '@/modules/attendance/services/attendance.service';
import {
  CreateAttendanceSessionDto,
  CreateAttendancePolicyDto,
  CreateAttendanceCorrectionRequestDto,
  ReviewAttendanceCorrectionRequestDto,
  MarkAttendanceDto,
  MarkBulkAttendanceDto,
  FreezeAttendanceMonthDto,
  MarkMedicalLeaveDto,
  MarkOdAttendanceDto,
  CreateCondonationRequestDto,
  ReviewCondonationRequestDto,
} from '@/modules/attendance/dtos/attendance.dto';

@Controller('attendance')
@UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
export class AttendanceController {
  constructor(private attendanceService: AttendanceService) {}

  @Post('policies')
  @Roles('ADMIN', 'HOD')
  @HttpCode(HttpStatus.CREATED)
  async createAttendancePolicy(
    @GetCompanyId() companyId: string,
    @Body() dto: CreateAttendancePolicyDto,
  ) {
    return this.attendanceService.createAttendancePolicy(companyId, dto);
  }

  @Get('policies')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async getAttendancePolicies(@GetCompanyId() companyId: string) {
    return this.attendanceService.getAttendancePolicies(companyId);
  }

  @Post('corrections')
  @Roles('ADMIN', 'HOD', 'FACULTY', 'STUDENT')
  @HttpCode(HttpStatus.CREATED)
  async createCorrectionRequest(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: CreateAttendanceCorrectionRequestDto,
  ) {
    return this.attendanceService.createCorrectionRequest(
      companyId,
      dto,
      userId,
    );
  }

  @Get('corrections')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async listCorrectionRequests(
    @GetCompanyId() companyId: string,
    @Query('status') status?: string,
  ) {
    return this.attendanceService.listCorrectionRequests(companyId, status);
  }

  @Post('corrections/:id/review')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async reviewCorrectionRequest(
    @Param('id') id: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: ReviewAttendanceCorrectionRequestDto,
  ) {
    return this.attendanceService.reviewCorrectionRequest(
      id,
      companyId,
      dto,
      userId,
    );
  }

  @Post()
  @Roles('ADMIN', 'HOD', 'FACULTY')
  @HttpCode(HttpStatus.CREATED)
  async createSessionCanonical(
    @GetCompanyId() companyId: string,
    @Body() createSessionDto: CreateAttendanceSessionDto,
  ) {
    return this.attendanceService.createSession(companyId, createSessionDto);
  }

  @Post('sessions')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  @HttpCode(HttpStatus.CREATED)
  async createSession(
    @GetCompanyId() companyId: string,
    @Body() createSessionDto: CreateAttendanceSessionDto,
  ) {
    return this.attendanceService.createSession(companyId, createSessionDto);
  }

  @Get()
  @Roles('ADMIN', 'HOD', 'FACULTY', 'STUDENT')
  async getSessionsCanonical(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Query('skip') skip = 0,
    @Query('take') take = 10,
    @Query('studentId') studentId?: string,
    @Query('date') date?: string,
  ) {
    if (studentId === 'me') {
      return this.attendanceService.getCurrentStudentAttendanceOverview(
        companyId,
        userId,
      );
    }

    const sessions = await this.attendanceService.getSessionsForCompany(
      companyId,
      Number(skip),
      Number(take),
      date,
    );
    const count = await this.attendanceService.getSessionsCountForCompany(
      companyId,
      date,
    );

    return {
      data: sessions,
      pagination: {
        total: count,
        skip: Number(skip),
        take: Number(take),
      },
    };
  }

  @Get('sessions')
  @Roles('ADMIN', 'HOD', 'FACULTY', 'STUDENT')
  async getSessions(
    @GetCompanyId() companyId: string,
    @Query('skip') skip = 0,
    @Query('take') take = 10,
    @Query('date') date?: string,
  ) {
    const sessions = await this.attendanceService.getSessionsForCompany(
      companyId,
      Number(skip),
      Number(take),
      date,
    );
    const count = await this.attendanceService.getSessionsCountForCompany(
      companyId,
      date,
    );

    return {
      data: sessions,
      pagination: {
        total: count,
        skip: Number(skip),
        take: Number(take),
      },
    };
  }

  @Get(':id')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async getSessionCanonical(
    @Param('id') sessionId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.attendanceService.getSession(sessionId, companyId);
  }

  @Get('sessions/:id')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async getSession(
    @Param('id') sessionId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.attendanceService.getSession(sessionId, companyId);
  }

  @Post(':id/mark')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  @HttpCode(HttpStatus.CREATED)
  async markAttendanceCanonical(
    @Param('id') sessionId: string,
    @GetCompanyId() companyId: string,
    @Body() markAttendanceDto: MarkAttendanceDto,
  ) {
    return this.attendanceService.markAttendance(
      sessionId,
      companyId,
      markAttendanceDto,
    );
  }

  @Post('sessions/:id/mark')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  @HttpCode(HttpStatus.CREATED)
  async markAttendance(
    @Param('id') sessionId: string,
    @GetCompanyId() companyId: string,
    @Body() markAttendanceDto: MarkAttendanceDto,
  ) {
    return this.attendanceService.markAttendance(
      sessionId,
      companyId,
      markAttendanceDto,
    );
  }

  @Post(':id/mark-bulk')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  @HttpCode(HttpStatus.CREATED)
  async markBulkAttendanceCanonical(
    @Param('id') sessionId: string,
    @GetCompanyId() companyId: string,
    @Body() markBulkAttendanceDto: MarkBulkAttendanceDto,
  ) {
    return this.attendanceService.markBulkAttendance(
      sessionId,
      companyId,
      markBulkAttendanceDto,
    );
  }

  @Post('sessions/:id/mark-bulk')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  @HttpCode(HttpStatus.CREATED)
  async markBulkAttendance(
    @Param('id') sessionId: string,
    @GetCompanyId() companyId: string,
    @Body() markBulkAttendanceDto: MarkBulkAttendanceDto,
  ) {
    return this.attendanceService.markBulkAttendance(
      sessionId,
      companyId,
      markBulkAttendanceDto,
    );
  }

  @Get('students/:studentId/report')
  @Roles('ADMIN', 'HOD', 'FACULTY', 'STUDENT')
  async getStudentReport(
    @Param('studentId') studentId: string,
    @GetCompanyId() companyId: string,
    @Query('fromDate') fromDate?: string,
    @Query('toDate') toDate?: string,
  ) {
    return this.attendanceService.getStudentAttendanceReport(
      studentId,
      companyId,
      fromDate ? new Date(fromDate) : undefined,
      toDate ? new Date(toDate) : undefined,
    );
  }

  @Get('sessions/:id/report')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async getClassReport(
    @Param('id') sessionId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.attendanceService.getClassAttendanceReport(
      sessionId,
      companyId,
    );
  }

  @Delete('sessions/:id')
  @Roles('ADMIN')
  async deleteSession(
    @Param('id') sessionId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.attendanceService.deleteSession(sessionId, companyId);
  }

  @Post('freeze-month')
  @Roles('ADMIN', 'HOD')
  async freezeAttendanceMonth(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: FreezeAttendanceMonthDto,
  ) {
    return this.attendanceService.freezeAttendanceMonth(companyId, userId, dto);
  }

  @Post('sessions/:id/medical-leave')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async markMedicalLeave(
    @Param('id') sessionId: string,
    @GetCompanyId() companyId: string,
    @Body() dto: MarkMedicalLeaveDto,
  ) {
    return this.attendanceService.markMedicalLeave(sessionId, companyId, dto);
  }

  @Post('sessions/:id/od')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async markOdAttendance(
    @Param('id') sessionId: string,
    @GetCompanyId() companyId: string,
    @Body() dto: MarkOdAttendanceDto,
  ) {
    return this.attendanceService.markOnDutyAttendance(
      sessionId,
      companyId,
      dto,
    );
  }

  @Get('anomalies/proxy')
  @Roles('ADMIN', 'HOD')
  async detectProxyAttendance(
    @GetCompanyId() companyId: string,
    @Query('date') date?: string,
  ) {
    return this.attendanceService.detectProxyAttendanceAnomalies(
      companyId,
      date ? new Date(date) : new Date(),
    );
  }

  @Post('condonation')
  @Roles('STUDENT', 'ADMIN', 'HOD')
  async createCondonationRequest(
    @GetCompanyId() companyId: string,
    @Body() dto: CreateCondonationRequestDto,
  ) {
    return this.attendanceService.createCondonationRequest(companyId, dto);
  }

  @Post('condonation/:id/review')
  @Roles('ADMIN', 'HOD')
  async reviewCondonationRequest(
    @Param('id') requestId: string,
    @GetCompanyId() companyId: string,
    @Body() dto: ReviewCondonationRequestDto,
  ) {
    return this.attendanceService.reviewCondonationRequest(
      companyId,
      requestId,
      dto,
    );
  }

  @Get('export/section/:sectionId')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async exportSectionAttendance(
    @Param('sectionId') sectionId: string,
    @GetCompanyId() companyId: string,
    @Query('fromDate') fromDate?: string,
    @Query('toDate') toDate?: string,
  ) {
    return this.attendanceService.exportSectionAttendance(
      companyId,
      sectionId,
      fromDate ? new Date(fromDate) : undefined,
      toDate ? new Date(toDate) : undefined,
    );
  }

  @Get('summary/faculty')
  @Roles('ADMIN', 'HOD')
  async getFacultyAttendanceSummary(
    @GetCompanyId() companyId: string,
    @Query('fromDate') fromDate?: string,
    @Query('toDate') toDate?: string,
  ) {
    return this.attendanceService.getFacultyAttendanceSummary(
      companyId,
      fromDate ? new Date(fromDate) : undefined,
      toDate ? new Date(toDate) : undefined,
    );
  }

  @Get('summary/aggregate')
  @Roles('ADMIN', 'HOD')
  async getAggregateAttendanceSummary(
    @GetCompanyId() companyId: string,
    @Query('fromDate') fromDate?: string,
    @Query('toDate') toDate?: string,
  ) {
    return this.attendanceService.getAggregateAttendanceReport(
      companyId,
      fromDate ? new Date(fromDate) : undefined,
      toDate ? new Date(toDate) : undefined,
    );
  }
}
