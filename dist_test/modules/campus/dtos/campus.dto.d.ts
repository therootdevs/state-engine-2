export declare class CreateFeedbackFormDto {
    title: string;
    description?: string;
    feedbackType?: 'COURSE' | 'FACULTY' | 'INSTITUTION';
    isAnonymous?: boolean;
    targetDepartmentId?: string;
    targetSectionId?: string;
}
export declare class AddFeedbackQuestionDto {
    questionText: string;
    questionType?: string;
    isRequired?: boolean;
    options?: any;
}
export declare class SubmitFeedbackDto {
    studentId: string;
    answers?: any;
}
export declare class CreateLmsMaterialDto {
    title: string;
    description?: string;
    materialType?: 'NOTE' | 'HANDBOOK' | 'ASSIGNMENT' | 'OTHER';
    subjectId?: string;
    subjectCode?: string;
    subjectName?: string;
    facultyEmployeeId?: string;
    fileUrl: string;
    fileName: string;
    fileMimeType?: string;
    fileSizeBytes?: number;
}
export declare class CreateInventoryItemDto {
    name: string;
    sku: string;
    category: string;
    unit: string;
    quantityOnHand?: number;
    minimumQuantity?: number;
    location?: string;
}
export declare class AddInventoryLogDto {
    transactionType: 'IN' | 'OUT' | 'ADJUSTMENT';
    quantity: number;
    reason?: string;
    referenceNo?: string;
}
export declare class CreateMentorAssignmentDto {
    studentId: string;
    mentorEmployeeId: string;
    notes?: string;
}
export declare class CreateTnpJobDto {
    title: string;
    companyName: string;
    description?: string;
    eligibility?: string;
    location?: string;
    packageLpa?: number;
    applyDeadline?: string;
}
export declare class ApplyTnpJobDto {
    studentId: string;
    resumeUrl?: string;
    remarks?: string;
}
export declare class CreateHostelBlockDto {
    name: string;
    genderType?: string;
    totalRooms?: number;
    wardenName?: string;
    wardenContact?: string;
}
export declare class CreateHostelRoomDto {
    blockId: string;
    roomNumber: string;
    capacity?: number;
    roomType?: string;
}
export declare class CreateHostelAllocationDto {
    studentId: string;
    roomId: string;
}
export declare class CreateCertificateRequestDto {
    studentId: string;
    certificateType?: 'BONAFIDE';
    purpose: string;
}
export declare class VerifyCertificateOtpDto {
    otpCode: string;
}
export declare class ReviewCertificateRequestDto {
    status: 'APPROVED' | 'REJECTED';
    reviewRemark?: string;
}
export declare class CreateIdCardTemplateDto {
    name: string;
    headerTitle: string;
    logoUrl?: string;
    primaryColor?: string;
    secondaryColor?: string;
}
export declare class CreateLeaveRequestDto {
    requesterRole: 'STUDENT' | 'FACULTY';
    startDate: string;
    endDate: string;
    reason: string;
}
export declare class ReviewLeaveRequestDto {
    status: 'APPROVED' | 'REJECTED';
    reviewRemark?: string;
}
