import {
  IsBoolean,
  IsDateString,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';

export class CreateFeedbackFormDto {
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsIn(['COURSE', 'FACULTY', 'INSTITUTION'])
  feedbackType?: 'COURSE' | 'FACULTY' | 'INSTITUTION';

  @IsOptional()
  @IsBoolean()
  isAnonymous?: boolean;

  @IsOptional()
  @IsUUID()
  targetDepartmentId?: string;

  @IsOptional()
  @IsUUID()
  targetSectionId?: string;
}

export class AddFeedbackQuestionDto {
  @IsString()
  questionText: string;

  @IsOptional()
  @IsString()
  questionType?: string;

  @IsOptional()
  @IsBoolean()
  isRequired?: boolean;

  @IsOptional()
  options?: any;
}

export class SubmitFeedbackDto {
  @IsUUID()
  studentId: string;

  @IsOptional()
  answers?: any;
}

export class CreateLmsMaterialDto {
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsIn(['NOTE', 'HANDBOOK', 'ASSIGNMENT', 'OTHER'])
  materialType?: 'NOTE' | 'HANDBOOK' | 'ASSIGNMENT' | 'OTHER';

  @IsOptional()
  @IsUUID()
  subjectId?: string;

  @IsOptional()
  @IsString()
  subjectCode?: string;

  @IsOptional()
  @IsString()
  subjectName?: string;

  @IsOptional()
  @IsUUID()
  facultyEmployeeId?: string;

  @IsString()
  fileUrl: string;

  @IsString()
  fileName: string;

  @IsOptional()
  @IsString()
  fileMimeType?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  fileSizeBytes?: number;
}

export class CreateInventoryItemDto {
  @IsString()
  name: string;

  @IsString()
  sku: string;

  @IsString()
  category: string;

  @IsString()
  unit: string;

  @IsOptional()
  @IsNumber()
  quantityOnHand?: number;

  @IsOptional()
  @IsNumber()
  minimumQuantity?: number;

  @IsOptional()
  @IsString()
  location?: string;
}

export class AddInventoryLogDto {
  @IsIn(['IN', 'OUT', 'ADJUSTMENT'])
  transactionType: 'IN' | 'OUT' | 'ADJUSTMENT';

  @IsNumber()
  quantity: number;

  @IsOptional()
  @IsString()
  reason?: string;

  @IsOptional()
  @IsString()
  referenceNo?: string;
}

export class CreateMentorAssignmentDto {
  @IsUUID()
  studentId: string;

  @IsUUID()
  mentorEmployeeId: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class CreateTnpJobDto {
  @IsString()
  title: string;

  @IsString()
  companyName: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  eligibility?: string;

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsNumber()
  packageLpa?: number;

  @IsOptional()
  @IsDateString()
  applyDeadline?: string;
}

export class ApplyTnpJobDto {
  @IsUUID()
  studentId: string;

  @IsOptional()
  @IsString()
  resumeUrl?: string;

  @IsOptional()
  @IsString()
  remarks?: string;
}

export class CreateHostelBlockDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  genderType?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  totalRooms?: number;

  @IsOptional()
  @IsString()
  wardenName?: string;

  @IsOptional()
  @IsString()
  wardenContact?: string;
}

export class CreateHostelRoomDto {
  @IsUUID()
  blockId: string;

  @IsString()
  roomNumber: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  capacity?: number;

  @IsOptional()
  @IsString()
  roomType?: string;
}

export class CreateHostelAllocationDto {
  @IsUUID()
  studentId: string;

  @IsUUID()
  roomId: string;
}

export class CreateCertificateRequestDto {
  @IsUUID()
  studentId: string;

  @IsOptional()
  @IsIn(['BONAFIDE'])
  certificateType?: 'BONAFIDE';

  @IsString()
  purpose: string;
}

export class VerifyCertificateOtpDto {
  @IsString()
  otpCode: string;
}

export class ReviewCertificateRequestDto {
  @IsIn(['APPROVED', 'REJECTED'])
  status: 'APPROVED' | 'REJECTED';

  @IsOptional()
  @IsString()
  reviewRemark?: string;
}

export class CreateIdCardTemplateDto {
  @IsString()
  name: string;

  @IsString()
  headerTitle: string;

  @IsOptional()
  @IsString()
  logoUrl?: string;

  @IsOptional()
  @IsString()
  primaryColor?: string;

  @IsOptional()
  @IsString()
  secondaryColor?: string;
}

export class CreateLeaveRequestDto {
  @IsIn(['STUDENT', 'FACULTY'])
  requesterRole: 'STUDENT' | 'FACULTY';

  @IsDateString()
  startDate: string;

  @IsDateString()
  endDate: string;

  @IsString()
  reason: string;
}

export class ReviewLeaveRequestDto {
  @IsIn(['APPROVED', 'REJECTED'])
  status: 'APPROVED' | 'REJECTED';

  @IsOptional()
  @IsString()
  reviewRemark?: string;
}
