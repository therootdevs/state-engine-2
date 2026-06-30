import {
  IsString,
  IsOptional,
  IsBoolean,
  IsNumber,
  IsEnum,
} from 'class-validator';

import { StudentCategory } from '@prisma/client';

export class CreateScholarshipDto {

  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(StudentCategory)
  eligibleCategory?: StudentCategory;

  @IsOptional()
  @IsNumber()
  maxFamilyIncome?: number;

  @IsOptional()
  @IsBoolean()
  requiresDomicile?: boolean;

  @IsOptional()
  @IsBoolean()
  requiresCasteCertificate?: boolean;

  @IsString()
  portalId: string;
}