import { FeePaymentStatus } from '@prisma/client';
export declare class CreateFeeDemandDto {
    studentId: string;
    amount: number;
    dueDate: string;
    description?: string;
}
export declare class UpdateFeeDemandDto {
    amount?: number;
    dueDate?: string;
    status?: FeePaymentStatus;
    description?: string;
}
export declare class CreateFeePaymentDto {
    studentId: string;
    amount: number;
    paymentMethod: string;
    transactionId?: string;
    remarks?: string;
}
export declare class UpdateFeePaymentDto {
    paymentMethod?: string;
    remarks?: string;
}
export declare class ReviewFeePaymentDto {
    transactionId?: string;
    approvalRemarks?: string;
}
export declare class StudentLedgerEntryDto {
    studentId: string;
    debit?: number;
    credit?: number;
    description: string;
    transactionType: string;
}
export declare class FeeDemandResponseDto {
    id: string;
    studentId: string;
    amount: number;
    dueDate: Date;
    status: FeePaymentStatus;
    description?: string;
    createdAt: Date;
    updatedAt: Date;
}
export declare class LogReceiptDownloadDto {
    receiptNo?: string;
    copyType?: 'COLLEGE' | 'STUDENT' | 'BOTH';
    metadata?: string;
}
export declare class UpdateReceiptBrandingDto {
    receiptSealUrl?: string;
    receiptSignUrl?: string;
    receiptAccountantName?: string;
    receiptFooterNote?: string;
}
export declare class UpdateFeePolicyDto {
    amount: number;
    isActive?: boolean;
}
export declare class FeePolicyResponseDto {
    id: string;
    companyId: string;
    category: 'GENERAL' | 'SC_ST' | 'OBC';
    defaultAmount: number;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}
export declare class CreateFeeComponentDto {
    code: string;
    name: string;
    description?: string;
    isMandatory?: boolean;
    isActive?: boolean;
}
export declare class UpdateFeeComponentDto {
    name?: string;
    description?: string;
    isMandatory?: boolean;
    isActive?: boolean;
}
export declare class CreateFeeInvoiceLineDto {
    componentId: string;
    amount: number;
}
export declare class CreateFeeInvoiceDto {
    studentId: string;
    dueDate: string;
    remarks?: string;
    lines: CreateFeeInvoiceLineDto[];
}
export declare class CreateReportJobDto {
    type: 'FINANCE_COLLECTION' | 'FINANCE_OUTSTANDING' | 'ATTENDANCE_SUMMARY' | 'EXAM_RESULT_SUMMARY' | 'CUSTOM';
    payload?: Record<string, any>;
}
export declare class CreateFeeInstallmentDto {
    installmentNumber: number;
    amount: number;
    dueDate: string;
    label?: string;
}
export declare class CreateFeeStructureDto {
    academicYearId?: string;
    name: string;
    category: 'GENERAL' | 'SC_ST' | 'OBC';
    admissionRoute?: 'FIRST_YEAR' | 'DSE';
    studyYear?: 'FIRST' | 'SECOND' | 'THIRD' | 'FINAL';
    totalAmount: number;
    isActive?: boolean;
    installments?: CreateFeeInstallmentDto[];
}
export declare class ListFeeStructuresQueryDto {
    academicYearId?: string;
    category?: 'GENERAL' | 'SC_ST' | 'OBC';
    admissionRoute?: 'FIRST_YEAR' | 'DSE';
    studyYear?: 'FIRST' | 'SECOND' | 'THIRD' | 'FINAL';
}
export declare class CreateFeeDiscountDto {
    studentId: string;
    academicYearId?: string;
    name: string;
    discountType: 'FLAT' | 'PERCENT';
    amount: number;
    remarks?: string;
}
export declare class ListFeeDiscountsQueryDto {
    studentId?: string;
    academicYearId?: string;
}
