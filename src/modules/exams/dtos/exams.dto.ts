import {
  IsString,
  IsUUID,
  IsDateString,
  IsNumber,
  IsEnum,
  IsOptional,
  IsBoolean,
  IsArray,
  ValidateNested,
  Min,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ExamType } from '@prisma/client';

export class CreateExamDto {
  @IsString()
  name: string;

  @IsString()
  code: string;

  @IsUUID()
  subjectId: string;

  @IsOptional()
  @IsUUID()
  gradingSchemeId?: string;

  @IsEnum(ExamType)
  type: ExamType;

  @IsNumber()
  totalMarks: number;

  @IsNumber()
  passingMarks: number;

  @IsDateString()
  examDate: string;

  @IsNumber()
  duration: number; // in minutes
}

export class UpdateExamDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsNumber()
  passingMarks?: number;

  @IsOptional()
  @IsDateString()
  examDate?: string;

  @IsOptional()
  @IsUUID()
  gradingSchemeId?: string;
}

export class CreateResultDto {
  @IsUUID()
  studentId: string;

  @IsUUID()
  examId: string;

  @IsNumber()
  marksObtained: number;

  @IsOptional()
  @IsString()
  grade?: string;

  @IsOptional()
  @IsString()
  remarks?: string;

  @IsOptional()
  @IsUUID()
  gradingSchemeId?: string;
}

export class UpdateResultDto {
  @IsOptional()
  @IsNumber()
  marksObtained?: number;

  @IsOptional()
  @IsString()
  grade?: string;

  @IsOptional()
  @IsString()
  remarks?: string;

  @IsOptional()
  @IsUUID()
  gradingSchemeId?: string;
}

export class GradingBandDto {
  @IsString()
  grade: string;

  @IsNumber()
  @Min(0)
  @Max(100)
  minPercentage: number;

  @IsNumber()
  @Min(0)
  @Max(100)
  maxPercentage: number;

  @IsOptional()
  @IsNumber()
  gradePoint?: number;

  @IsOptional()
  @IsBoolean()
  isPassing?: boolean;
}

export class CreateGradingSchemeDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GradingBandDto)
  grades: GradingBandDto[];
}

export class UpdateGradingSchemeDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GradingBandDto)
  grades?: GradingBandDto[];
}

export class ExamResponseDto {
  id: string;
  name: string;
  code: string;
  subjectId: string;
  type: ExamType;
  totalMarks: number;
  passingMarks: number;
  examDate: Date;
  duration: number;
  createdAt: Date;
  updatedAt: Date;
}
