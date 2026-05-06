export declare const CORE_API_CONTRACT_VERSION = "2026-03-30";
export declare const CORE_API_ENDPOINTS: {
    readonly login: "/auth/login";
    readonly students: "/students";
    readonly attendance: "/attendance";
    readonly feeDemands: "/finance/fee-demands";
    readonly payments: "/finance/payments";
};
export type ApiRole = 'ADMIN' | 'HOD' | 'FACULTY' | 'STUDENT' | 'PARENT';
export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'LEAVE';
export type FeePaymentStatus = 'PENDING' | 'PAID' | 'PARTIAL' | 'OVERDUE';
export interface ApiSuccessResponse<T> {
    statusCode: number;
    message: string;
    data: T;
    timestamp: string;
    path: string;
}
export interface ApiErrorResponse {
    statusCode: number;
    timestamp: string;
    path: string;
    method: string;
    message: string | string[];
    details: unknown;
}
export interface PaginationMeta {
    total: number;
    skip: number;
    take: number;
}
export interface LoginRequest {
    email: string;
    password: string;
}
export interface LoginResponseData {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    companyId: string;
    roles: ApiRole[];
    accessToken: string;
}
export interface StudentUserSummary {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
}
export interface StudentEnrollmentSectionSummary {
    id: string;
    name: string;
    sectionCode: string;
    academicYear: string;
}
export interface StudentEnrollmentSummary {
    id: string;
    sectionId: string;
    enrollmentDate: string;
    isActive: boolean;
    section: StudentEnrollmentSectionSummary;
}
export interface StudentSummary {
    id: string;
    userId: string;
    registrationNo: string;
    branchId: string;
    dateOfBirth: string;
    gender: string;
    studentClass: string;
    rollNumber: number;
    admissionDate: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    user: StudentUserSummary;
    enrollments: StudentEnrollmentSummary[];
}
export interface StudentsListQuery {
    skip?: number;
    take?: number;
    search?: string;
}
export interface CreateStudentRequest {
    userId: string;
    registrationNo: string;
    branchId: string;
    dateOfBirth: string;
    gender: string;
    studentClass: string;
    rollNumber: number;
    admissionDate: string;
}
export interface StudentsListResponseData {
    data: StudentSummary[];
    pagination: PaginationMeta;
}
export interface AttendanceSessionSummary {
    id: string;
    companyId: string;
    sectionId: string | null;
    subjectId: string | null;
    sessionDate: string;
    sessionType: string;
    totalStudents: number;
    createdAt: string;
    updatedAt: string;
    records: AttendanceRecordSummary[];
}
export interface AttendanceRecordSummary {
    id: string;
    sessionId: string;
    studentId: string;
    status: AttendanceStatus;
    remark?: string | null;
    recordedAt: string;
}
export interface AttendanceListQuery {
    skip?: number;
    take?: number;
    date?: string;
}
export interface CreateAttendanceSessionRequest {
    sectionId?: string;
    subjectId?: string;
    sessionDate: string;
    sessionType: string;
    totalStudents: number;
}
export interface MarkAttendanceRequest {
    studentId: string;
    status: AttendanceStatus;
    remark?: string;
}
export interface MarkBulkAttendanceRequest {
    records: MarkAttendanceRequest[];
}
export interface AttendanceListResponseData {
    data: AttendanceSessionSummary[];
    pagination: PaginationMeta;
}
export interface FeeDemandStudentSummary {
    id: string;
    registrationNo: string;
    user?: StudentUserSummary;
}
export interface FeeDemandSummary {
    id: string;
    studentId: string;
    amount: number;
    dueDate: string;
    status: FeePaymentStatus;
    description?: string | null;
    createdAt: string;
    updatedAt: string;
    studentProfile?: FeeDemandStudentSummary;
}
export interface FeeDemandsListResponseData {
    data: FeeDemandSummary[];
    pagination: PaginationMeta;
}
export interface CreateFeeDemandRequest {
    studentId: string;
    amount: number;
    dueDate: string;
    description?: string;
}
export interface FeePaymentSummary {
    id: string;
    studentId: string;
    amount: number;
    paymentDate: string;
    paymentMethod: string;
    transactionId?: string | null;
    remarks?: string | null;
    createdAt: string;
    updatedAt: string;
    studentProfile?: FeeDemandStudentSummary;
}
export interface PaymentsListResponseData {
    data: FeePaymentSummary[];
    pagination: PaginationMeta;
}
export interface CreatePaymentRequest {
    studentId: string;
    amount: number;
    paymentMethod: string;
    transactionId?: string;
    remarks?: string;
}
