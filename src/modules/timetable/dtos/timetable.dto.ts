import {
  IsString,
  IsUUID,
  IsDateString,
  IsInt,
  IsOptional,
  IsArray,
  ValidateNested,
  Min,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateTimetableDto {
  @IsUUID()
  sectionId: string;

  @IsString()
  academicYear: string;

  @IsInt()
  semester: number;

  @IsDateString()
  validFrom: string;

  @IsDateString()
  validTo: string;
}

export class UpdateTimetableDto {
  @IsOptional()
  @IsDateString()
  validFrom?: string;

  @IsOptional()
  @IsDateString()
  validTo?: string;
}

export class TimetableSlotDto {
  @IsUUID()
  subjectId: string;

  @IsInt()
  dayOfWeek: number; // 0 = Monday, 4 = Friday

  @IsString()
  startTime: string; // HH:mm format

  @IsString()
  endTime: string; // HH:mm format

  @IsOptional()
  @IsString()
  room?: string;

  @IsOptional()
  @IsUUID()
  facultyMasterId?: string;
}

export class AddTimetableSlotDto extends TimetableSlotDto {}

export class UpdateTimetableSlotDto {
  @IsOptional()
  @IsString()
  room?: string;

  @IsOptional()
  @IsUUID()
  facultyMasterId?: string;

  @IsOptional()
  @IsString()
  startTime?: string;

  @IsOptional()
  @IsString()
  endTime?: string;
}

export class BulkAddTimetableSlotsDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TimetableSlotDto)
  slots: TimetableSlotDto[];
}

export class WeeklySlotAssignmentDto {
  @IsInt()
  @Min(0)
  @Max(4)
  dayOfWeek: number; // 0 = Monday, 4 = Friday

  @IsInt()
  @Min(0)
  @Max(5)
  lectureIndex: number; // 0..5

  @IsUUID()
  subjectId: string;

  @IsOptional()
  @IsString()
  room?: string;

  @IsOptional()
  @IsUUID()
  facultyMasterId?: string;
}

export class SaveWeeklyScheduleDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => WeeklySlotAssignmentDto)
  slots: WeeklySlotAssignmentDto[];
}

export class TimetableResponseDto {
  id: string;
  sectionId: string;
  academicYear: string;
  semester: number;
  validFrom: Date;
  validTo: Date;
  createdAt: Date;
  updatedAt: Date;
}
