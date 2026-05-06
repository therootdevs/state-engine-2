import { Controller, Get, Query, Param, UseGuards, Req } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { PermissionGuard } from '@/common/guards/permission.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { GetCompanyId } from '@/common/decorators/company-id.decorator';
import { StudentsEnhancedService } from '@/modules/students/services/students-enhanced.service';

@Controller('students/enhanced')
@UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
export class StudentsEnhancedController {
  constructor(private studentsEnhancedService: StudentsEnhancedService) {}

  /**
   * GET /students/enhanced/list?search=&department=&section=&status=&admissionYear=&skip=&take=
   * Get filtered students list with search
   */
  @Get('list')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async getFilteredStudents(
    @GetCompanyId() companyId: string,
    @Req() req: any,
    @Query('search') search?: string,
    @Query('department') department?: string,
    @Query('section') section?: string,
    @Query('studyYear') studyYear?: 'FIRST' | 'SECOND' | 'THIRD' | 'FINAL',
    @Query('admissionRoute') admissionRoute?: 'FIRST_YEAR' | 'DSE',
    @Query('status') status?: 'active' | 'inactive',
    @Query('admissionYear') admissionYear?: number,
    @Query('skip') skip?: number,
    @Query('take') take?: number,
  ) {
    const { data, total } =
      await this.studentsEnhancedService.getStudentsFiltered(
        companyId,
        {
          search,
          department,
          section,
          studyYear,
          admissionRoute,
          status,
          admissionYear: admissionYear ? Number(admissionYear) : undefined,
          skip: skip ? Number(skip) : 0,
          take: take ? Number(take) : 10,
        },
        {
          userId: req.user?.id,
          roles: req.user?.roles || [],
        },
      );

    return {
      data,
      meta: {
        total,
        skip: skip ? Number(skip) : 0,
        take: take ? Number(take) : 10,
      },
    };
  }

  /**
   * GET /students/enhanced/dashboard
   * Get students dashboard with statistics
   */
  @Get('dashboard')
  @Roles('ADMIN', 'HOD')
  async getStudentsDashboard(@GetCompanyId() companyId: string) {
    return this.studentsEnhancedService.getStudentsDashboard(companyId);
  }

  /**
   * GET /students/enhanced/filter-options
   * Get available filter options (departments, sections, years)
   */
  @Get('filter-options')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async getFilterOptions(
    @GetCompanyId() companyId: string,
    @Req() req: any,
    @Query('department') departmentId?: string,
  ) {
    const access = {
      userId: req.user?.id,
      roles: req.user?.roles || [],
    };

    const [departments, sections] = await Promise.all([
      this.studentsEnhancedService.getDepartmentOptions(companyId, access),
      this.studentsEnhancedService.getSectionOptions(
        companyId,
        departmentId,
        access,
      ),
    ]);

    // Get admission years from database
    const allStudents = await this.studentsEnhancedService.getStudentsFiltered(
      companyId || '',
      { take: 1000 }, // Get all for year extraction
      access,
    );

    const years = new Set<number>();
    allStudents.data.forEach((s) => {
      years.add(new Date(s.admissionDate).getFullYear());
    });

    return {
      data: {
        departments,
        sections,
        admissionYears: Array.from(years).sort().reverse(),
      },
    };
  }

  /**
   * GET /students/enhanced/:id/quick-stats
   * Get quick stats for student side panel
   */
  @Get(':id/quick-stats')
  @Roles('ADMIN', 'HOD', 'FACULTY', 'STUDENT')
  async getStudentQuickStats(
    @Param('id') studentId: string,
    @GetCompanyId() companyId: string,
    @Req() req: any,
  ) {
    return this.studentsEnhancedService.getStudentQuickStats(
      studentId,
      companyId,
      {
        userId: req.user?.id,
        roles: req.user?.roles || [],
      },
    );
  }
}
