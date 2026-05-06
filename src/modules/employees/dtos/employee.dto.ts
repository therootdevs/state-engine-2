import {
  IsString,
  IsUUID,
  IsOptional,
  IsDateString,
  IsBoolean,
  IsEnum,
  MinLength,
  IsEmail,
  IsIn,
  IsNumber,
  Min,
  IsInt,
} from 'class-validator';

const EMPLOYEE_ROLES = ['ADMIN', 'HOD', 'FACULTY'] as const;

export class CreateEmployeeDto {
  @IsString()
  @MinLength(2)
  firstName: string;

  @IsString()
  @MinLength(2)
  lastName: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsUUID()
  departmentId: string;

  @IsString()
  designation: string;

  @IsOptional()
  @IsDateString()
  joiningDate?: string;

  @IsOptional()
  @IsEnum(['FULL_TIME', 'PART_TIME', 'CONTRACT', 'VISITING'])
  employmentType?: 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'VISITING';

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsIn(EMPLOYEE_ROLES)
  role?: (typeof EMPLOYEE_ROLES)[number];
}

export class UpdateEmployeeDto {
  @IsOptional()
  @IsString()
  firstName?: string;

  @IsOptional()
  @IsString()
  lastName?: string;

  @IsOptional()
  @IsUUID()
  departmentId?: string;

  @IsOptional()
  @IsString()
  designation?: string;

  @IsOptional()
  @IsDateString()
  joiningDate?: string;

  @IsOptional()
  @IsEnum(['FULL_TIME', 'PART_TIME', 'CONTRACT', 'VISITING'])
  employmentType?: 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'VISITING';

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsIn(EMPLOYEE_ROLES)
  role?: (typeof EMPLOYEE_ROLES)[number];
}

export class UpdateEmployeeStatusDto {
  @IsBoolean()
  isActive: boolean;
}

export class CreateFacultyLeaveDto {
  @IsDateString()
  startDate: string;
  @IsDateString()
  endDate: string;
  @IsString()
  reason: string;
}

export class ReviewFacultyLeaveDto {
  @IsIn(['APPROVED', 'REJECTED'])
  status: 'APPROVED' | 'REJECTED';
  @IsOptional()
  @IsString()
  reviewRemark?: string;
}

export class CreateFacultyAppraisalDto {
  @IsUUID()
  employeeProfileId: string;
  @IsString()
  reviewPeriod: string;
  @IsOptional()
  @IsNumber()
  score?: number;
  @IsOptional()
  @IsString()
  strengths?: string;
  @IsOptional()
  @IsString()
  improvements?: string;
}

export class CreateFacultyPublicationDto {
  @IsUUID()
  employeeProfileId: string;
  @IsString()
  title: string;
  @IsString()
  publicationType: string;
  @IsOptional()
  @IsString()
  publisher?: string;
  @IsOptional()
  @IsDateString()
  publishedOn?: string;
  @IsOptional()
  @IsString()
  doi?: string;
}

export class UpsertFacultyPayrollDto {
  @IsUUID()
  employeeProfileId: string;
  @IsNumber()
  @Min(0)
  baseSalary: number;
  @IsOptional()
  @IsNumber()
  hra?: number;
  @IsOptional()
  @IsNumber()
  allowances?: number;
  @IsOptional()
  @IsNumber()
  deductions?: number;
  @IsOptional()
  @IsString()
  payrollCode?: string;
}

export class AddFacultyQualificationDto {
  @IsUUID()
  employeeProfileId: string;
  @IsString()
  qualification: string;
  @IsOptional()
  @IsString()
  certificationName?: string;
  @IsString()
  documentUrl: string;
}

export class AddFacultyAvailabilityDto {
  @IsUUID()
  employeeProfileId: string;
  @IsDateString()
  startDate: string;
  @IsDateString()
  endDate: string;
  @IsOptional()
  @IsString()
  reason?: string;
}

export class AssignHodTermDto {
  @IsUUID()
  departmentId: string;
  @IsUUID()
  employeeProfileId: string;
  @IsDateString()
  termStartDate: string;
  @IsOptional()
  @IsDateString()
  termEndDate?: string;
}

export class TransferFacultyDto {
  @IsUUID()
  toDepartmentId: string;
  @IsOptional()
  @IsString()
  reason?: string;
}

export class CreateRelievingRecordDto {
  @IsDateString()
  relievingDate: string;
  @IsOptional()
  @IsString()
  reason?: string;
  @IsOptional()
  @IsNumber()
  fnfSettlementAmount?: number;
  @IsOptional()
  @IsString()
  fnfSettlementStatus?: string;
}

export class CreateVisitingContractDto {
  @IsUUID()
  employeeProfileId: string;
  @IsOptional()
  @IsUUID()
  sessionId?: string;
  @IsDateString()
  contractStartDate: string;
  @IsDateString()
  contractEndDate: string;
  @IsNumber()
  @Min(0)
  sessionRate: number;
  @IsOptional()
  @IsInt()
  @Min(1)
  maxSessions?: number;
}

export class AddVisitingPaymentDto {
  @IsDateString()
  sessionDate: string;
  @IsInt()
  @Min(1)
  sessionsCount: number;
  @IsOptional()
  @IsNumber()
  amount?: number;
}
