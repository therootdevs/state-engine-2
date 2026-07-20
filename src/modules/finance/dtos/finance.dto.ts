import {
  IsString,
  IsUUID,
  IsDateString,
  IsNumber,
  IsEnum,
  IsIn,
  IsOptional,
  Min,
  Max,
  IsBoolean,
  IsArray,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { FeePaymentStatus } from '@prisma/client';

export class CreateFeeDemandDto {
  @IsUUID()
  studentId: string;

  @IsNumber()
  @Min(1, { message: 'Amount must be greater than 0' })
  amount: number;

  @IsDateString()
  dueDate: string;

  @IsOptional()
  @IsString()
  description?: string;
}

export class UpdateFeeDemandDto {
  @IsOptional()
  @IsNumber()
  @Min(1, { message: 'Amount must be greater than 0' })
  amount?: number;

  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @IsOptional()
  @IsEnum(FeePaymentStatus)
  status?: FeePaymentStatus;

  @IsOptional()
  @IsString()
  description?: string;
}

export class CreateFeePaymentDto {
  @IsUUID()
  studentId: string;

  @IsNumber()
  @Min(0.01, { message: 'Amount must be greater than 0' })
  @Max(10000000, {
    message: 'Amount exceeds maximum allowed limit (10,000,000)',
  })
  amount: number;

  @IsString()
  paymentMethod: string; // CASH, CHEQUE, ONLINE, etc.

  @IsOptional()
  @IsString()
  transactionId?: string;

  @IsOptional()
  @IsString()
  remarks?: string;
}

export class UpdateFeePaymentDto {
  @IsOptional()
  @IsString()
  paymentMethod?: string;

  @IsOptional()
  @IsString()
  remarks?: string;
}

export class ReviewFeePaymentDto {
  @IsOptional()
  @IsString()
  transactionId?: string;

  @IsOptional()
  @IsString()
  approvalRemarks?: string;
}

export class StudentLedgerEntryDto {
  @IsUUID()
  studentId: string;

  @IsNumber()
  debit?: number;

  @IsNumber()
  credit?: number;

  @IsString()
  description: string;

  @IsString()
  transactionType: string;
}

export class FeeDemandResponseDto {
  id: string;
  studentId: string;
  amount: number;
  dueDate: Date;
  status: FeePaymentStatus;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

export class LogReceiptDownloadDto {
  @IsOptional()
  @IsString()
  receiptNo?: string;

  @IsOptional()
  @IsIn(['COLLEGE', 'STUDENT', 'BOTH'])
  copyType?: 'COLLEGE' | 'STUDENT' | 'BOTH';

  @IsOptional()
  @IsString()
  metadata?: string;
}

export class UpdateReceiptBrandingDto {
  @IsOptional()
  @IsString()
  receiptSealUrl?: string;

  @IsOptional()
  @IsString()
  receiptSignUrl?: string;

  @IsOptional()
  @IsString()
  receiptAccountantName?: string;

  @IsOptional()
  @IsString()
  receiptFooterNote?: string;
}

export class UpdateFeePolicyDto {
  @IsNumber()
  @Min(0)
  amount: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class FeePolicyResponseDto {
  id: string;
  companyId: string;
  category: 'GENERAL' | 'SC_ST' | 'OBC';
  defaultAmount: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class CreateFeeComponentDto {
  @IsString()
  code: string;

  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsBoolean()
  isMandatory?: boolean;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateFeeComponentDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsBoolean()
  isMandatory?: boolean;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class CreateFeeInvoiceLineDto {
  @IsUUID()
  componentId: string;

  @IsNumber()
  @Min(0)
  amount: number;
}

export class CreateFeeInvoiceDto {
  @IsUUID()
  studentId: string;

  @IsDateString()
  dueDate: string;

  @IsOptional()
  @IsString()
  remarks?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateFeeInvoiceLineDto)
  lines: CreateFeeInvoiceLineDto[];
}

export class CreateReportJobDto {
  @IsIn([
    'FINANCE_COLLECTION',
    'FINANCE_OUTSTANDING',
    'ATTENDANCE_SUMMARY',
    'EXAM_RESULT_SUMMARY',
    'CUSTOM',
  ])
  type:
    | 'FINANCE_COLLECTION'
    | 'FINANCE_OUTSTANDING'
    | 'ATTENDANCE_SUMMARY'
    | 'EXAM_RESULT_SUMMARY'
    | 'CUSTOM';

  @IsOptional()
  payload?: Record<string, any>;
}

export class CreateFeeInstallmentDto {
  @IsNumber()
  @Min(1)
  installmentNumber: number;

  @IsNumber()
  @Min(0)
  amount: number;

  @IsDateString()
  dueDate: string;

  @IsOptional()
  @IsString()
  label?: string;
}

export class CreateFeeStructureDto {
  @IsOptional()
  @IsUUID()
  academicYearId?: string;

  @IsString()
  name: string;

  @IsIn(['GENERAL', 'SC_ST', 'OBC'])
  category: 'GENERAL' | 'SC_ST' | 'OBC';

  @IsOptional()
  @IsIn(['FIRST_YEAR', 'DSE'])
  admissionRoute?: 'FIRST_YEAR' | 'DSE';

  @IsOptional()
  @IsIn(['FIRST', 'SECOND', 'THIRD', 'FINAL'])
  studyYear?: 'FIRST' | 'SECOND' | 'THIRD' | 'FINAL';

  @IsNumber()
  @Min(0)
  totalAmount: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateFeeInstallmentDto)
  installments?: CreateFeeInstallmentDto[];
}

export class ListFeeStructuresQueryDto {
  @IsOptional()
  @IsUUID()
  academicYearId?: string;

  @IsOptional()
  @IsIn(['GENERAL', 'SC_ST', 'OBC'])
  category?: 'GENERAL' | 'SC_ST' | 'OBC';

  @IsOptional()
  @IsIn(['FIRST_YEAR', 'DSE'])
  admissionRoute?: 'FIRST_YEAR' | 'DSE';

  @IsOptional()
  @IsIn(['FIRST', 'SECOND', 'THIRD', 'FINAL'])
  studyYear?: 'FIRST' | 'SECOND' | 'THIRD' | 'FINAL';
}

export class CreateFeeDiscountDto {
  @IsUUID()
  studentId: string;

  @IsOptional()
  @IsUUID()
  academicYearId?: string;

  @IsString()
  name: string;

  @IsIn(['FLAT', 'PERCENT'])
  discountType: 'FLAT' | 'PERCENT';

  @IsNumber()
  @Min(0)
  amount: number;

  @IsOptional()
  @IsString()
  remarks?: string;
}

export class ListFeeDiscountsQueryDto {
  @IsOptional()
  @IsUUID()
  studentId?: string;

  @IsOptional()
  @IsUUID()
  academicYearId?: string;
}

export class CreateFeeAllocationDto {
  @IsUUID()
  paymentId: string;

  @IsUUID()
  invoiceId: string;

  @IsOptional()
  @IsUUID()
  invoiceLineId?: string;

  @IsNumber()
  @Min(0.01)
  allocatedAmount: number;
}

export class ListFeeAllocationsQueryDto {
  @IsOptional()
  @IsUUID()
  paymentId?: string;

  @IsOptional()
  @IsUUID()
  invoiceId?: string;

  @IsOptional()
  @IsUUID()
  studentId?: string;
}

export class CreateFeeCreditNoteDto {
  @IsUUID()
  invoiceId: string;

  @IsNumber()
  @Min(0.01)
  amount: number;

  @IsString()
  reason: string;
}

export class ListFeeCreditNotesQueryDto {
  @IsOptional()
  @IsUUID()
  invoiceId?: string;

  @IsOptional()
  @IsUUID()
  studentId?: string;
}

export class CreateScholarshipDisbursementDto {
  @IsUUID() studentId: string;
  @IsString() schemeType: string;
  @IsNumber() @Min(0.01) amount: number;
  @IsOptional() @IsString() remarks?: string;
}

export class CreateWaiverRequestDto {
  @IsUUID() studentId: string;
  @IsOptional() @IsUUID() invoiceId?: string;
  @IsNumber() @Min(0.01) requestedAmount: number;
  @IsString() reason: string;
  @IsOptional() @IsString() documentUrl?: string;
}

export class ReviewWaiverRequestDto {
  @IsIn(['APPROVED', 'REJECTED']) status: 'APPROVED' | 'REJECTED';
  @IsOptional() @IsString() approverLevel?: string;
}

export class AllocatePaymentToInstallmentDto {
  @IsUUID() paymentId: string;
  @IsUUID() invoiceId: string;
  @IsNumber() installmentNumber: number;
  @IsNumber() @Min(0.01) allocatedAmount: number;
}

export class ChequeBounceDto {
  @IsString() reason: string;
  @IsOptional() @IsNumber() @Min(0) penaltyAmount?: number;
}

export class GatewayCallbackDto {
  @IsString() gateway: string;
  @IsString() transactionId: string;
  @IsString() status: string;
  @IsOptional() payload?: Record<string, any>;
}

export class CreateRefundDto {
  @IsUUID() studentId: string;
  @IsOptional() @IsUUID() paymentId?: string;
  @IsNumber() @Min(0.01) amount: number;
  @IsString() reasonType: string;
}

export class BulkCreateFeeDemandDto {
  @IsOptional() @IsUUID() sectionId?: string;
  @IsOptional() @IsUUID() departmentId?: string;
  @IsOptional() @IsIn(['FIRST', 'SECOND', 'THIRD', 'FINAL']) studyYear?:
    | 'FIRST'
    | 'SECOND'
    | 'THIRD'
    | 'FINAL';
  @IsOptional() @IsUUID() semesterId?: string;
  @IsNumber() @Min(0.01) amount: number;
  @IsDateString() dueDate: string;
  @IsOptional() @IsString() description?: string;
}

export class ConfigureReceiptSequenceDto {
  @IsString() financialYear: string;
  @IsOptional() @IsString() prefix?: string;
  @IsOptional() @IsString() suffix?: string;
  @IsOptional() @IsNumber() @Min(1) nextNumber?: number;
}

export class ImportBankStatementRowDto {
  @IsDateString() statementDate: string;
  @IsNumber() amount: number;
  @IsOptional() @IsString() transactionRef?: string;
}

export class ImportBankStatementDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ImportBankStatementRowDto)
  rows: ImportBankStatementRowDto[];
}
