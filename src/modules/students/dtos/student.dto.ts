import {
  IsString,
  IsUUID,
  IsDateString,
  IsInt,
  IsOptional,
  IsIn,
  IsNumber,
  Min,
  IsArray,
  ArrayMinSize,
  IsBoolean,
  IsObject,
  IsNotEmpty,
} from 'class-validator';

const ADMISSION_ROUTES = ['FIRST_YEAR', 'DSE'] as const;
const STUDY_YEARS = ['FIRST', 'SECOND', 'THIRD', 'FINAL'] as const;
const STUDENT_CATEGORIES = ['GENERAL', 'SC_ST', 'OBC'] as const;

export class CreateStudentDto {
  @IsUUID()
  userId: string;

  @IsOptional()
  @IsString()
  registrationNo?: string;

  @IsUUID()
  branchId: string;

  @IsUUID()
  departmentId: string;

  @IsOptional()
  @IsUUID()
  programId?: string;

  @IsOptional()
  @IsUUID()
  sectionId?: string;

  @IsOptional()
  @IsUUID()
  semesterId?: string;

  @IsDateString()
  dateOfBirth: string;

  @IsString()
  gender: string;

  @IsIn(STUDENT_CATEGORIES)
  category: (typeof STUDENT_CATEGORIES)[number];

  @IsIn(ADMISSION_ROUTES)
  admissionRoute: (typeof ADMISSION_ROUTES)[number];

  @IsIn(STUDY_YEARS)
  studyYear: (typeof STUDY_YEARS)[number];

  @IsString()
  studentClass: string;

  @IsOptional()
  @IsInt()
  rollNumber?: number;

  @IsDateString()
  admissionDate: string;

  @IsOptional()
  @IsString()
  aadhaarNumber?: string;

  @IsOptional()
  @IsString()
  bloodGroup?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  annualFamilyIncome?: number;

  @IsOptional()
  @IsString()
  domicileState?: string;

  @IsOptional()
  @IsString()
  nationality?: string;

  @IsOptional()
  @IsString()
  addressLine1?: string;

  @IsOptional()
  @IsString()
  addressLine2?: string;

  @IsOptional()
  @IsString()
  addressCity?: string;

  @IsOptional()
  @IsString()
  addressDistrict?: string;

  @IsOptional()
  @IsString()
  addressState?: string;

  @IsOptional()
  @IsString()
  addressPincode?: string;

  @IsOptional()
  @IsString()
  addressCountry?: string;

  @IsOptional()
  @IsString()
  fatherName?: string;

  @IsOptional()
  @IsString()
  motherName?: string;

  @IsOptional()
  @IsString()
  guardianName?: string;

  @IsOptional()
  @IsString()
  guardianPhone?: string;

  @IsOptional()
  @IsString()
  emergencyContactName?: string;

  @IsOptional()
  @IsString()
  emergencyContactPhone?: string;

  @IsOptional()
  @IsString()
  previousSchoolName?: string;

  @IsOptional()
  @IsString()
  tenthBoard?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  tenthPercentage?: number;

  @IsOptional()
  @IsInt()
  tenthPassingYear?: number;

  @IsOptional()
  @IsString()
  twelfthBoard?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  twelfthPercentage?: number;

  @IsOptional()
  @IsInt()
  twelfthPassingYear?: number;

  @IsOptional()
  @IsString()
  diplomaInstitute?: string;

  @IsOptional()
  @IsString()
  diplomaBoard?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  diplomaPercentage?: number;

  @IsOptional()
  @IsInt()
  diplomaPassingYear?: number;

  @IsOptional()
  @IsString()
  bankAccountHolderName?: string;

  @IsOptional()
  @IsString()
  bankAccountNumber?: string;

  @IsOptional()
  @IsString()
  bankIfscCode?: string;

  @IsOptional()
  @IsString()
  bankName?: string;

  @IsOptional()
  @IsString()
  bankBranch?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  initialFeePayment?: number;
}

export class UpdateStudentDto {
  @IsOptional()
  @IsUUID()
  departmentId?: string;

  @IsOptional()
  @IsIn(ADMISSION_ROUTES)
  admissionRoute?: (typeof ADMISSION_ROUTES)[number];

  @IsOptional()
  @IsIn(STUDY_YEARS)
  studyYear?: (typeof STUDY_YEARS)[number];

  @IsOptional()
  @IsString()
  studentClass?: string;

  @IsOptional()
  @IsInt()
  rollNumber?: number;

  @IsOptional()
  @IsString()
  gender?: string;

  @IsOptional()
  @IsIn(STUDENT_CATEGORIES)
  category?: (typeof STUDENT_CATEGORIES)[number];

  @IsOptional()
  @IsString()
  aadhaarNumber?: string;

  @IsOptional()
  @IsString()
  bloodGroup?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  annualFamilyIncome?: number;

  @IsOptional()
  @IsString()
  domicileState?: string;

  @IsOptional()
  @IsString()
  nationality?: string;

  @IsOptional()
  @IsString()
  addressLine1?: string;

  @IsOptional()
  @IsString()
  addressLine2?: string;

  @IsOptional()
  @IsString()
  addressCity?: string;

  @IsOptional()
  @IsString()
  addressDistrict?: string;

  @IsOptional()
  @IsString()
  addressState?: string;

  @IsOptional()
  @IsString()
  addressPincode?: string;

  @IsOptional()
  @IsString()
  addressCountry?: string;

  @IsOptional()
  @IsString()
  fatherName?: string;

  @IsOptional()
  @IsString()
  motherName?: string;

  @IsOptional()
  @IsString()
  guardianName?: string;

  @IsOptional()
  @IsString()
  guardianPhone?: string;

  @IsOptional()
  @IsString()
  emergencyContactName?: string;

  @IsOptional()
  @IsString()
  emergencyContactPhone?: string;

  @IsOptional()
  @IsString()
  previousSchoolName?: string;

  @IsOptional()
  @IsString()
  tenthBoard?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  tenthPercentage?: number;

  @IsOptional()
  @IsInt()
  tenthPassingYear?: number;

  @IsOptional()
  @IsString()
  twelfthBoard?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  twelfthPercentage?: number;

  @IsOptional()
  @IsInt()
  twelfthPassingYear?: number;

  @IsOptional()
  @IsString()
  diplomaInstitute?: string;

  @IsOptional()
  @IsString()
  diplomaBoard?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  diplomaPercentage?: number;

  @IsOptional()
  @IsInt()
  diplomaPassingYear?: number;

  @IsOptional()
  @IsString()
  bankAccountHolderName?: string;

  @IsOptional()
  @IsString()
  bankAccountNumber?: string;

  @IsOptional()
  @IsString()
  bankIfscCode?: string;

  @IsOptional()
  @IsString()
  bankName?: string;

  @IsOptional()
  @IsString()
  bankBranch?: string;
}

export class LinkParentDto {
  @IsUUID()
  parentId: string;
}

export class PromoteStudentDto {
  @IsOptional()
  @IsString()
  reason?: string;
}

export class BulkPromoteStudentsDto {
  @IsArray()
  @ArrayMinSize(1)
  @IsUUID('4', { each: true })
  studentIds: string[];

  @IsOptional()
  @IsBoolean()
  skipFinalYearStudents?: boolean;

  @IsOptional()
  @IsString()
  reason?: string;
}

export class StudentResponseDto {
  id: string;
  userId: string;
  registrationNo: string;
  erpLoginId?: string;
  branchId: string;
  dateOfBirth: Date;
  gender: string;
  category: 'GENERAL' | 'SC_ST' | 'OBC';
  studentClass: string;
  rollNumber: number;
  admissionDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

export class TransferStudentDto {
  @IsUUID()
  toBranchId: string;

  @IsOptional()
  @IsUUID()
  toDepartmentId?: string;

  @IsOptional()
  @IsString()
  reason?: string;
}

export class CreateDefermentDto {
  @IsDateString()
  startDate: string;

  @IsOptional()
  @IsDateString()
  expectedReturnDate?: string;

  @IsString()
  reason: string;
}

export class ReadmissionRequestDto {
  @IsString()
  reason: string;
}

export class ReviewRequestDto {
  @IsIn(['APPROVED', 'REJECTED'])
  decision: 'APPROVED' | 'REJECTED';

  @IsOptional()
  @IsString()
  reviewRemark?: string;
}

export class ConvertToAlumniDto {
  @IsDateString()
  graduationDate: string;

  @IsOptional()
  @IsString()
  degreeAwarded?: string;

  @IsOptional()
  @IsString()
  currentOrganization?: string;
}

export class IdCardActionDto {
  @IsIn(['REVOKE', 'REPRINT_REQUEST'])
  actionType: 'REVOKE' | 'REPRINT_REQUEST';

  @IsOptional()
  @IsString()
  reason?: string;
}

export class DisabilityAccommodationDto {
  @IsBoolean()
  hasDisability: boolean;

  @IsOptional()
  @IsString()
  disabilityDetails?: string;

  @IsOptional()
  @IsString()
  accommodationNotes?: string;
}

export class LinkSiblingDto {
  @IsUUID()
  siblingStudentId: string;

  @IsOptional()
  @IsString()
  relationType?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class CreateHealthRecordDto {
  @IsOptional()
  @IsString()
  bloodGroup?: string;

  @IsOptional()
  @IsString()
  allergies?: string;

  @IsOptional()
  @IsString()
  chronicConditions?: string;

  @IsOptional()
  @IsString()
  medications?: string;

  @IsOptional()
  @IsString()
  physicianName?: string;

  @IsOptional()
  @IsString()
  physicianPhone?: string;

  @IsOptional()
  @IsString()
  emergencyNotes?: string;
}

export class BindAccessDto {
  @IsOptional()
  @IsString()
  biometricExternalId?: string;

  @IsOptional()
  @IsString()
  qrAccessCode?: string;
}

export class AddressChangeRequestDto {
  @IsIn(['CURRENT', 'PERMANENT'])
  targetAddressType: 'CURRENT' | 'PERMANENT';

  @IsObject()
  newAddress: Record<string, any>;
}

export class ProfileUpdateRequestDto {
  @IsObject()
  requestedChanges: Record<string, any>;
}

export class CreateGrievanceDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  description: string;
}

export class ResolveGrievanceDto {
  @IsIn(['IN_PROGRESS', 'RESOLVED', 'REJECTED'])
  status: 'IN_PROGRESS' | 'RESOLVED' | 'REJECTED';

  @IsOptional()
  @IsString()
  resolutionNotes?: string;
}
