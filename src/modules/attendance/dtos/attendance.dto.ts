import {
  IsString,
  IsUUID,
  IsDateString,
  IsEnum,
  IsOptional,
  IsInt,
  IsArray,
  IsIn,
  IsNumber,
  Min,
} from 'class-validator';
import { AttendanceStatus } from '@prisma/client';

export class CreateAttendanceSessionDto {
  @IsOptional()
  @IsUUID()
  sectionId?: string;

  @IsOptional()
  @IsUUID()
  subjectId?: string;

  @IsOptional()
  @IsUUID()
  timetableSlotId?: string;

  @IsDateString()
  sessionDate: string;

  @IsString()
  sessionType: string; // LECTURE, LAB, etc.

  @IsInt()
  totalStudents: number;
}

export class MarkAttendanceDto {
  @IsUUID()
  studentId: string;

  @IsEnum(AttendanceStatus)
  status: AttendanceStatus;

  @IsOptional()
  @IsString()
  remark?: string;
}

export class MarkBulkAttendanceDto {
  @IsArray()
  records: MarkAttendanceDto[];
}

export class GetAttendanceReportDto {
  @IsOptional()
  @IsUUID()
  studentId?: string;

  @IsOptional()
  @IsDateString()
  fromDate?: string;

  @IsOptional()
  @IsDateString()
  toDate?: string;
}

export class AttendanceResponseDto {
  id: string;
  sessionId: string;
  studentId: string;
  status: AttendanceStatus;
  remark?: string;
  recordedAt: Date;
}

export class CreateAttendancePolicyDto {
  @IsString()
  name: string;

  @IsInt()
  minPercentage: number;

  @IsInt()
  lateThresholdMinutes: number;

  @IsInt()
  gracePerMonth: number;
}

export class CreateAttendanceCorrectionRequestDto {
  @IsUUID()
  attendanceRecordId: string;

  @IsUUID()
  studentId: string;

  @IsEnum(AttendanceStatus)
  requestedStatus: AttendanceStatus;

  @IsString()
  reason: string;
}

export class ReviewAttendanceCorrectionRequestDto {
  @IsIn(['APPROVED', 'REJECTED'])
  status: 'APPROVED' | 'REJECTED';

  @IsOptional()
  @IsString()
  reviewRemark?: string;
}

export class FreezeAttendanceMonthDto {
  @IsUUID()
  sectionId: string;
  @IsInt()
  month: number;
  @IsInt()
  year: number;
}

export class MarkMedicalLeaveDto {
  @IsUUID()
  studentId: string;
  @IsString()
  medicalDocumentUrl: string;
  @IsOptional()
  @IsString()
  remark?: string;
}

export class MarkOdAttendanceDto {
  @IsUUID()
  studentId: string;
  @IsOptional()
  @IsString()
  remark?: string;
}

export class CreateCondonationRequestDto {
  @IsUUID()
  studentId: string;
  @IsNumber()
  @Min(0)
  requestedPercent: number;
  @IsString()
  reason: string;
}

export class ReviewCondonationRequestDto {
  @IsIn(['APPROVED', 'REJECTED'])
  status: 'APPROVED' | 'REJECTED';
  @IsOptional()
  @IsString()
  reviewRemark?: string;
}
