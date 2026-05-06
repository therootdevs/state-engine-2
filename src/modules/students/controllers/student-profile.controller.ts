import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { GetCompanyId } from '@/common/decorators/company-id.decorator';
import { StudentProfileService } from '@/modules/students/services/student-profile.service';

@Controller('students/:id/profile')
@UseGuards(JwtAuthGuard, RolesGuard)
export class StudentProfileController {
  constructor(private studentProfileService: StudentProfileService) {}

  /**
   * GET /students/:id/profile
   * Get complete student profile with aggregated data
   * Includes attendance %, fee status, academic performance, recent activity
   */
  @Get('/')
  @Roles('ADMIN', 'HOD', 'FACULTY', 'STUDENT', 'PARENT')
  async getStudentProfile(
    @Param('id') studentId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.studentProfileService.getStudentProfile(studentId, companyId);
  }

  /**
   * GET /students/:id/profile/attendance-stats
   * Get attendance statistics for student
   */
  @Get('/attendance-stats')
  @Roles('ADMIN', 'HOD', 'FACULTY', 'STUDENT', 'PARENT')
  async getAttendanceStats(
    @Param('id') studentId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.studentProfileService.getAttendanceStatsOnly(
      studentId,
      companyId,
    );
  }

  /**
   * GET /students/:id/profile/fee-status
   * Get fee payment status for student
   */
  @Get('/fee-status')
  @Roles('ADMIN', 'HOD', 'STUDENT', 'PARENT')
  async getFeeStatus(
    @Param('id') studentId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.studentProfileService.getFeeStatusOnly(studentId, companyId);
  }
}
