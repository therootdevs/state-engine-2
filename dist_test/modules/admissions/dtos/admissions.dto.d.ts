export declare class CreateParentDto {
    userId: string;
    relation: string;
    occupation?: string;
}
export declare class UpdateParentDto {
    relation?: string;
    occupation?: string;
}
export declare class ParentResponseDto {
    id: string;
    userId: string;
    relation: string;
    occupation?: string;
    createdAt: Date;
    updatedAt: Date;
}
export declare class CreateAdmissionApplicationDto {
    applicantName: string;
    applicantEmail?: string;
    applicantPhone?: string;
    studentId?: string;
    intendedBranchId?: string;
    intendedDepartmentId?: string;
    studyYear?: 'FIRST' | 'SECOND' | 'THIRD' | 'FINAL';
    admissionRoute?: 'FIRST_YEAR' | 'DSE';
    remarks?: string;
}
export declare class UpdateAdmissionStatusDto {
    status: 'ENQUIRY' | 'APPLICATION_SUBMITTED' | 'DOCUMENTS_PENDING' | 'UNDER_REVIEW' | 'OFFERED' | 'ADMITTED' | 'REJECTED';
    remarks?: string;
}
export declare class CreateAdmissionDocumentDto {
    documentType: string;
    documentUrl?: string;
}
export declare class VerifyAdmissionDocumentDto {
    verificationStatus: 'PENDING' | 'VERIFIED' | 'REJECTED';
    verificationRemark?: string;
}
export declare class ConvertAdmissionToStudentDto {
    registrationNo: string;
    branchId: string;
    departmentId?: string;
    dateOfBirth: string;
    gender: string;
    studentClass: string;
    rollNumber: number;
    admissionDate?: string;
    category?: 'GENERAL' | 'SC_ST' | 'OBC';
    studyYear?: 'FIRST' | 'SECOND' | 'THIRD' | 'FINAL';
    admissionRoute?: 'FIRST_YEAR' | 'DSE';
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    password: string;
}
export declare class UpsertStudentComplianceDto {
    profileComplete?: boolean;
    idProofSubmitted?: boolean;
    addressProofSubmitted?: boolean;
    previousMarksheetSubmitted?: boolean;
    medicalRecordSubmitted?: boolean;
    consentFormSubmitted?: boolean;
    notes?: string;
}
export declare class UpsertParentCommunicationPreferenceDto {
    emailEnabled?: boolean;
    smsEnabled?: boolean;
    pushEnabled?: boolean;
    doNotDisturbStart?: string;
    doNotDisturbEnd?: string;
}
