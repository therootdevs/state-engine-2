import {
  IsEnum,
  IsOptional,
  IsString,
} from 'class-validator';

export enum ReviewStatus {
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export class ReviewScholarshipDto {
  @IsEnum(ReviewStatus)
  status: ReviewStatus;

  @IsOptional()
  @IsString()
  remarks?: string; 
}