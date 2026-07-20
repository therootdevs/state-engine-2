import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { GetCompanyId } from '@/common/decorators/company-id.decorator';
import { GetUserId } from '@/common/decorators/user-id.decorator';
import { EmployeesService } from '@/modules/employees/services/employees.service';
import {
  CreateEmployeeDto,
  UpdateEmployeeDto,
  UpdateEmployeeStatusDto,
  CreateFacultyLeaveDto,
  ReviewFacultyLeaveDto,
  CreateFacultyAppraisalDto,
  CreateFacultyPublicationDto,
  UpsertFacultyPayrollDto,
  AddFacultyQualificationDto,
  AddFacultyAvailabilityDto,
  AssignHodTermDto,
  TransferFacultyDto,
  CreateRelievingRecordDto,
  CreateVisitingContractDto,
  AddVisitingPaymentDto,
} from '@/modules/employees/dtos/employee.dto';

@Controller('employees')
@UseGuards(JwtAuthGuard, RolesGuard)
export class EmployeesController {
  constructor(private readonly employeesService: EmployeesService) {}

  @Post()
  @Roles('ADMIN', 'HOD')
  @HttpCode(HttpStatus.CREATED)
  async createEmployee(
    @GetCompanyId() companyId: string,
    @Body() createEmployeeDto: CreateEmployeeDto,
  ) {
    return this.employeesService.createEmployee(companyId, createEmployeeDto);
  }

  @Get('stats')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async getEmployeeStats(@GetCompanyId() companyId: string) {
    return this.employeesService.getEmployeeStats(companyId);
  }

  @Get('id-preview/:departmentId')
  @Roles('ADMIN', 'HOD')
  async getEmployeeIdPreview(
    @GetCompanyId() companyId: string,
    @Param('departmentId') departmentId: string,
  ) {
    return this.employeesService.getEmployeeIdPreview(companyId, departmentId);
  }

  @Get()
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async getAllEmployees(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Query('skip') skip = 0,
    @Query('take') take = 20,
    @Query('search') search?: string,
    @Query('departmentId') departmentId?: string,
    @Query('isActive') isActive?: string,
  ) {
    const employees = await this.employeesService.getEmployeesForCompany(
      companyId,
      Number(skip),
      Number(take),
      search,
      departmentId,
      isActive,
      userId,
    );

    const total = await this.employeesService.getEmployeesCountForCompany(
      companyId,
      search,
      departmentId,
      isActive,
      userId,
    );

    return {
      data: employees,
      pagination: {
        total,
        skip: Number(skip),
        take: Number(take),
      },
    };
  }

  @Get(':id')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async getEmployeeById(
    @Param('id') employeeId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.employeesService.getEmployeeById(employeeId, companyId);
  }

  @Put(':id')
  @Roles('ADMIN', 'HOD')
  async updateEmployee(
    @Param('id') employeeId: string,
    @GetCompanyId() companyId: string,
    @Body() updateEmployeeDto: UpdateEmployeeDto,
  ) {
    return this.employeesService.updateEmployee(
      employeeId,
      companyId,
      updateEmployeeDto,
    );
  }

  @Put(':id/status')
  @Roles('ADMIN', 'HOD')
  async updateEmployeeStatus(
    @Param('id') employeeId: string,
    @GetCompanyId() companyId: string,
    @Body() statusDto: UpdateEmployeeStatusDto,
  ) {
    return this.employeesService.updateEmployeeStatus(
      employeeId,
      companyId,
      statusDto.isActive,
    );
  }

  @Post(':id/faculty-leave')
  @Roles('FACULTY', 'ADMIN', 'HOD')
  async createFacultyLeave(
    @Param('id') employeeId: string,
    @GetCompanyId() companyId: string,
    @Body() dto: CreateFacultyLeaveDto,
  ) {
    return this.employeesService.createFacultyLeaveRequest(
      companyId,
      employeeId,
      dto,
    );
  }

  @Put('faculty-leave/:requestId/review')
  @Roles('ADMIN', 'HOD')
  async reviewFacultyLeave(
    @Param('requestId') requestId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: ReviewFacultyLeaveDto,
  ) {
    return this.employeesService.reviewFacultyLeaveRequest(
      companyId,
      requestId,
      userId,
      dto,
    );
  }

  @Get(':id/workload')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async getFacultyWorkload(
    @Param('id') employeeId: string,
    @GetCompanyId() companyId: string,
    @Query('semesterId') semesterId?: string,
  ) {
    return this.employeesService.getFacultyWorkload(
      companyId,
      employeeId,
      semesterId,
    );
  }

  @Post('appraisals')
  @Roles('ADMIN', 'HOD')
  async createAppraisal(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: CreateFacultyAppraisalDto,
  ) {
    return this.employeesService.createFacultyAppraisal(companyId, userId, dto);
  }

  @Post('publications')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async addPublication(
    @GetCompanyId() companyId: string,
    @Body() dto: CreateFacultyPublicationDto,
  ) {
    return this.employeesService.addFacultyPublication(companyId, dto);
  }

  @Put('payroll')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  async upsertPayroll(
    @GetCompanyId() companyId: string,
    @Body() dto: UpsertFacultyPayrollDto,
  ) {
    return this.employeesService.upsertFacultyPayroll(companyId, dto);
  }

  @Post('qualifications')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async addQualification(
    @GetCompanyId() companyId: string,
    @Body() dto: AddFacultyQualificationDto,
  ) {
    return this.employeesService.addFacultyQualification(companyId, dto);
  }

  @Post('availability')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async addAvailability(
    @GetCompanyId() companyId: string,
    @Body() dto: AddFacultyAvailabilityDto,
  ) {
    return this.employeesService.addFacultyAvailability(companyId, dto);
  }

  @Post('hod-terms')
  @Roles('ADMIN')
  async assignHodTerm(
    @GetCompanyId() companyId: string,
    @Body() dto: AssignHodTermDto,
  ) {
    return this.employeesService.assignHodTerm(companyId, dto);
  }

  @Put(':id/transfer')
  @Roles('ADMIN', 'HOD')
  async transferFaculty(
    @Param('id') employeeId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: TransferFacultyDto,
  ) {
    return this.employeesService.transferFaculty(
      companyId,
      employeeId,
      userId,
      dto,
    );
  }

  @Post(':id/relieving')
  @Roles('ADMIN', 'HOD')
  async createRelieving(
    @Param('id') employeeId: string,
    @GetCompanyId() companyId: string,
    @Body() dto: CreateRelievingRecordDto,
  ) {
    return this.employeesService.createRelievingRecord(
      companyId,
      employeeId,
      dto,
    );
  }

  @Post('visiting-contracts')
  @Roles('ADMIN', 'HOD')
  async createVisitingContract(
    @GetCompanyId() companyId: string,
    @Body() dto: CreateVisitingContractDto,
  ) {
    return this.employeesService.createVisitingContract(companyId, dto);
  }

  @Post('visiting-contracts/:id/payments')
  @Roles('ADMIN', 'HOD', 'FINANCE')
  async addVisitingPayment(
    @Param('id') contractId: string,
    @GetCompanyId() companyId: string,
    @Body() dto: AddVisitingPaymentDto,
  ) {
    return this.employeesService.addVisitingPayment(companyId, contractId, dto);
  }

  @Get('faculty/:facultyMasterId/timetable-conflicts')
  @Roles('ADMIN', 'HOD')
  async detectTimetableConflicts(
    @Param('facultyMasterId') facultyMasterId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.employeesService.detectFacultyTimetableConflicts(
      companyId,
      facultyMasterId,
    );
  }

  @Get('faculty/self-service/portal')
  @Roles('FACULTY', 'ADMIN', 'HOD')
  async getSelfServicePortal(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
  ) {
    return this.employeesService.getFacultySelfServicePortal(companyId, userId);
  }
}
