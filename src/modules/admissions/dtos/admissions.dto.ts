import {
  IsString,
  IsUUID,
  IsOptional,
  IsIn,
  IsBoolean,
  IsEmail,
  IsInt,
  Min,
  IsDateString,
  IsArray,
  ArrayMinSize,
  IsNumber,
  IsObject,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateParentDto {
  @IsUUID()
  userId: string;

  @IsString()
  relation: string; // Father, Mother, Guardian

  @IsOptional()
  @IsString()
  occupation?: string;
}

export class UpdateParentDto {
  @IsOptional()
  @IsString()
  relation?: string;

  @IsOptional()
  @IsString()
  occupation?: string;
}

export class ParentResponseDto {
  id: string;
  userId: string;
  relation: string;
  occupation?: string;
  createdAt: Date;
  updatedAt: Date;
}

export class CreateAdmissionApplicationDto {
  @IsString()
  applicantName: string;

  @IsOptional()
  @IsString()
  applicantEmail?: string;

  @IsOptional()
  @IsString()
  applicantPhone?: string;

  @IsOptional()
  @IsUUID()
  studentId?: string;

  @IsOptional()
  @IsUUID()
  intendedBranchId?: string;

  @IsOptional()
  @IsUUID()
  intendedDepartmentId?: string;

  @IsOptional()
  @IsIn(['FIRST', 'SECOND', 'THIRD', 'FINAL'])
  studyYear?: 'FIRST' | 'SECOND' | 'THIRD' | 'FINAL';

  @IsOptional()
  @IsIn(['FIRST_YEAR', 'DSE'])
  admissionRoute?: 'FIRST_YEAR' | 'DSE';

  @IsOptional()
  @IsString()
  remarks?: string;

  @IsOptional()
  @IsUUID()
  academicSessionId?: string;

  @IsOptional()
  @IsString()
  sourceTag?: string;

  @IsOptional()
  @IsObject()
  customFormData?: Record<string, any>;

  @IsOptional()
  @IsNumber()
  entranceExamScore?: number;
}

export class UpdateAdmissionStatusDto {
  @IsIn([
    'ENQUIRY',
    'APPLICATION_SUBMITTED',
    'DOCUMENTS_PENDING',
    'UNDER_REVIEW',
    'OFFERED',
    'ADMITTED',
    'REJECTED',
  ])
  status:
    | 'ENQUIRY'
    | 'APPLICATION_SUBMITTED'
    | 'DOCUMENTS_PENDING'
    | 'UNDER_REVIEW'
    | 'OFFERED'
    | 'ADMITTED'
    | 'REJECTED';

  @IsOptional()
  @IsString()
  remarks?: string;
}

export class CreateAdmissionDocumentDto {
  @IsString()
  documentType: string;

  @IsOptional()
  @IsString()
  documentUrl?: string;
}

export class VerifyAdmissionDocumentDto {
  @IsIn(['PENDING', 'VERIFIED', 'REJECTED'])
  verificationStatus: 'PENDING' | 'VERIFIED' | 'REJECTED';

  @IsOptional()
  @IsString()
  verificationRemark?: string;
}

export class ConvertAdmissionToStudentDto {
  @IsString()
  registrationNo: string;

  @IsUUID()
  branchId: string;

  @IsOptional()
  @IsUUID()
  departmentId?: string;

  @IsDateString()
  dateOfBirth: string;

  @IsString()
  gender: string;

  @IsString()
  studentClass: string;

  @IsInt()
  @Min(1)
  rollNumber: number;

  @IsOptional()
  @IsDateString()
  admissionDate?: string;

  @IsOptional()
  @IsIn(['GENERAL', 'SC_ST', 'OBC'])
  category?: 'GENERAL' | 'SC_ST' | 'OBC';

  @IsOptional()
  @IsIn(['FIRST', 'SECOND', 'THIRD', 'FINAL'])
  studyYear?: 'FIRST' | 'SECOND' | 'THIRD' | 'FINAL';

  @IsOptional()
  @IsIn(['FIRST_YEAR', 'DSE'])
  admissionRoute?: 'FIRST_YEAR' | 'DSE';

  @IsOptional()
  @IsString()
  firstName?: string;

  @IsOptional()
  @IsString()
  lastName?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsString()
  password: string;
}

export class UpsertStudentComplianceDto {
  @IsOptional()
  @IsBoolean()
  profileComplete?: boolean;

  @IsOptional()
  @IsBoolean()
  idProofSubmitted?: boolean;

  @IsOptional()
  @IsBoolean()
  addressProofSubmitted?: boolean;

  @IsOptional()
  @IsBoolean()
  previousMarksheetSubmitted?: boolean;

  @IsOptional()
  @IsBoolean()
  medicalRecordSubmitted?: boolean;

  @IsOptional()
  @IsBoolean()
  consentFormSubmitted?: boolean;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class UpsertParentCommunicationPreferenceDto {
  @IsOptional()
  @IsBoolean()
  emailEnabled?: boolean;

  @IsOptional()
  @IsBoolean()
  smsEnabled?: boolean;

  @IsOptional()
  @IsBoolean()
  pushEnabled?: boolean;

  @IsOptional()
  @IsString()
  doNotDisturbStart?: string;

  @IsOptional()
  @IsString()
  doNotDisturbEnd?: string;
}

export class UpsertAdmissionFormTemplateDto {
  @IsOptional()
  @IsUUID()
  branchId?: string;

  @IsOptional()
  @IsUUID()
  departmentId?: string;

  @IsOptional()
  @IsIn(['FIRST_YEAR', 'DSE'])
  admissionRoute?: 'FIRST_YEAR' | 'DSE';

  @IsObject()
  fieldsConfig: Record<string, any>;
}

export class UpsertSeatMatrixDto {
  @IsUUID()
  branchId: string;

  @IsOptional()
  @IsUUID()
  departmentId?: string;

  @IsIn(['FIRST_YEAR', 'DSE'])
  admissionRoute: 'FIRST_YEAR' | 'DSE';

  @IsUUID()
  academicSessionId: string;

  @IsInt()
  @Min(0)
  totalSeats: number;
}

export class CreateCounsellingRoundDto {
  @IsUUID()
  academicSessionId: string;

  @IsString()
  name: string;

  @IsInt()
  @Min(1)
  roundNumber: number;
}

export class GenerateMeritListDto {
  @IsUUID()
  academicSessionId: string;

  @IsOptional()
  @IsUUID()
  branchId?: string;

  @IsOptional()
  @IsUUID()
  departmentId?: string;

  @IsOptional()
  @IsIn(['FIRST_YEAR', 'DSE'])
  admissionRoute?: 'FIRST_YEAR' | 'DSE';
}

export class RunSeatAllotmentDto {
  @IsUUID()
  counsellingRoundId: string;
}

export class ReleaseSeatDto {
  @IsUUID()
  seatAllotmentId: string;
}

export class RecordAdmissionPaymentDto {
  @IsNumber()
  @Min(0.01)
  amount: number;

  @IsOptional()
  @IsString()
  transactionRef?: string;

  @IsOptional()
  @IsString()
  remarks?: string;
}

export class WithdrawApplicationDto {
  @IsString()
  reason: string;

  @IsOptional()
  @IsBoolean()
  triggerRefund?: boolean;
}

export class GenerateOfferLetterDto {
  @IsOptional()
  @IsString()
  remark?: string;
}

export class BulkImportAdmissionRowDto {
  @IsString()
  applicantName: string;

  @IsOptional()
  @IsString()
  applicantEmail?: string;

  @IsOptional()
  @IsString()
  applicantPhone?: string;

  @IsOptional()
  @IsUUID()
  intendedBranchId?: string;

  @IsOptional()
  @IsUUID()
  intendedDepartmentId?: string;

  @IsOptional()
  @IsIn(['FIRST', 'SECOND', 'THIRD', 'FINAL'])
  studyYear?: 'FIRST' | 'SECOND' | 'THIRD' | 'FINAL';

  @IsOptional()
  @IsIn(['FIRST_YEAR', 'DSE'])
  admissionRoute?: 'FIRST_YEAR' | 'DSE';

  @IsOptional()
  @IsUUID()
  academicSessionId?: string;

  @IsOptional()
  @IsString()
  sourceTag?: string;

  @IsOptional()
  @IsNumber()
  entranceExamScore?: number;
}

export class BulkImportAdmissionApplicationsDto {
  @IsIn(['CSV', 'EXCEL'])
  sourceFormat: 'CSV' | 'EXCEL';

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => BulkImportAdmissionRowDto)
  applications: BulkImportAdmissionRowDto[];
}
