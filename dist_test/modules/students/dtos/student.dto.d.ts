declare const ADMISSION_ROUTES: readonly ["FIRST_YEAR", "DSE"];
declare const STUDY_YEARS: readonly ["FIRST", "SECOND", "THIRD", "FINAL"];
declare const STUDENT_CATEGORIES: readonly ["GENERAL", "SC_ST", "OBC"];
export declare class CreateStudentDto {
    userId: string;
    registrationNo: string;
    branchId: string;
    departmentId: string;
    dateOfBirth: string;
    gender: string;
    category: (typeof STUDENT_CATEGORIES)[number];
    admissionRoute: (typeof ADMISSION_ROUTES)[number];
    studyYear: (typeof STUDY_YEARS)[number];
    studentClass: string;
    rollNumber: number;
    admissionDate: string;
    initialFeePayment?: number;
}
export declare class UpdateStudentDto {
    departmentId?: string;
    admissionRoute?: (typeof ADMISSION_ROUTES)[number];
    studyYear?: (typeof STUDY_YEARS)[number];
    studentClass?: string;
    rollNumber?: number;
    gender?: string;
    category?: (typeof STUDENT_CATEGORIES)[number];
}
export declare class LinkParentDto {
    parentId: string;
}
export declare class StudentResponseDto {
    id: string;
    userId: string;
    registrationNo: string;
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
export {};
