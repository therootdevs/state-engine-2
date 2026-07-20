import { IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class ApplyScholarshipDto {
  @IsString()
  @IsNotEmpty()
  @IsUUID()
  studentId: string;

  @IsString()
  @IsNotEmpty()
  @IsUUID()
  scholarshipId: string;
}
