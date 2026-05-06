import { AttendanceService } from '@/modules/attendance/services/attendance.service';
import { CreateAttendanceSessionDto, CreateAttendancePolicyDto, CreateAttendanceCorrectionRequestDto, ReviewAttendanceCorrectionRequestDto, MarkAttendanceDto, MarkBulkAttendanceDto } from '@/modules/attendance/dtos/attendance.dto';
export declare class AttendanceController {
    private attendanceService;
    constructor(attendanceService: AttendanceService);
    createAttendancePolicy(companyId: string, dto: CreateAttendancePolicyDto): Promise<any>;
    getAttendancePolicies(companyId: string): Promise<any>;
    createCorrectionRequest(companyId: string, userId: string, dto: CreateAttendanceCorrectionRequestDto): Promise<any>;
    listCorrectionRequests(companyId: string, status?: string): Promise<any>;
    reviewCorrectionRequest(id: string, companyId: string, userId: string, dto: ReviewAttendanceCorrectionRequestDto): Promise<any>;
    createSessionCanonical(companyId: string, createSessionDto: CreateAttendanceSessionDto): Promise<{
        id: string;
        createdAt: Date;
        companyId: string;
        updatedAt: Date;
        sectionId: string | null;
        semesterId: string | null;
        subjectId: string | null;
        sessionDate: Date;
        sessionType: string;
        totalStudents: number;
    }>;
    createSession(companyId: string, createSessionDto: CreateAttendanceSessionDto): Promise<{
        id: string;
        createdAt: Date;
        companyId: string;
        updatedAt: Date;
        sectionId: string | null;
        semesterId: string | null;
        subjectId: string | null;
        sessionDate: Date;
        sessionType: string;
        totalStudents: number;
    }>;
    getSessionsCanonical(companyId: string, userId: string, skip?: number, take?: number, studentId?: string, date?: string): Promise<{
        studentId: string;
        attendancePercentage: number;
        summary: {
            total: number;
            present: number;
            absent: number;
            late: number;
            leave: number;
            attendancePercentage: string;
        };
        recent: ({
            session: {
                id: string;
                createdAt: Date;
                companyId: string;
                updatedAt: Date;
                sectionId: string | null;
                semesterId: string | null;
                subjectId: string | null;
                sessionDate: Date;
                sessionType: string;
                totalStudents: number;
            };
        } & {
            id: string;
            createdAt: Date;
            companyId: string;
            updatedAt: Date;
            studentId: string;
            status: import(".prisma/client").$Enums.AttendanceStatus;
            sessionId: string;
            remark: string | null;
            recordedAt: Date;
        })[];
    } | {
        data: ({
            records: {
                id: string;
                createdAt: Date;
                companyId: string;
                updatedAt: Date;
                studentId: string;
                status: import(".prisma/client").$Enums.AttendanceStatus;
                sessionId: string;
                remark: string | null;
                recordedAt: Date;
            }[];
        } & {
            id: string;
            createdAt: Date;
            companyId: string;
            updatedAt: Date;
            sectionId: string | null;
            semesterId: string | null;
            subjectId: string | null;
            sessionDate: Date;
            sessionType: string;
            totalStudents: number;
        })[];
        pagination: {
            total: number;
            skip: number;
            take: number;
        };
    }>;
    getSessions(companyId: string, skip?: number, take?: number, date?: string): Promise<{
        data: ({
            records: {
                id: string;
                createdAt: Date;
                companyId: string;
                updatedAt: Date;
                studentId: string;
                status: import(".prisma/client").$Enums.AttendanceStatus;
                sessionId: string;
                remark: string | null;
                recordedAt: Date;
            }[];
        } & {
            id: string;
            createdAt: Date;
            companyId: string;
            updatedAt: Date;
            sectionId: string | null;
            semesterId: string | null;
            subjectId: string | null;
            sessionDate: Date;
            sessionType: string;
            totalStudents: number;
        })[];
        pagination: {
            total: number;
            skip: number;
            take: number;
        };
    }>;
    getSessionCanonical(sessionId: string, companyId: string): Promise<{
        records: {
            id: string;
            createdAt: Date;
            companyId: string;
            updatedAt: Date;
            studentId: string;
            status: import(".prisma/client").$Enums.AttendanceStatus;
            sessionId: string;
            remark: string | null;
            recordedAt: Date;
        }[];
    } & {
        id: string;
        createdAt: Date;
        companyId: string;
        updatedAt: Date;
        sectionId: string | null;
        semesterId: string | null;
        subjectId: string | null;
        sessionDate: Date;
        sessionType: string;
        totalStudents: number;
    }>;
    getSession(sessionId: string, companyId: string): Promise<{
        records: {
            id: string;
            createdAt: Date;
            companyId: string;
            updatedAt: Date;
            studentId: string;
            status: import(".prisma/client").$Enums.AttendanceStatus;
            sessionId: string;
            remark: string | null;
            recordedAt: Date;
        }[];
    } & {
        id: string;
        createdAt: Date;
        companyId: string;
        updatedAt: Date;
        sectionId: string | null;
        semesterId: string | null;
        subjectId: string | null;
        sessionDate: Date;
        sessionType: string;
        totalStudents: number;
    }>;
    markAttendanceCanonical(sessionId: string, companyId: string, markAttendanceDto: MarkAttendanceDto): Promise<{
        id: string;
        createdAt: Date;
        companyId: string;
        updatedAt: Date;
        studentId: string;
        status: import(".prisma/client").$Enums.AttendanceStatus;
        sessionId: string;
        remark: string | null;
        recordedAt: Date;
    }>;
    markAttendance(sessionId: string, companyId: string, markAttendanceDto: MarkAttendanceDto): Promise<{
        id: string;
        createdAt: Date;
        companyId: string;
        updatedAt: Date;
        studentId: string;
        status: import(".prisma/client").$Enums.AttendanceStatus;
        sessionId: string;
        remark: string | null;
        recordedAt: Date;
    }>;
    markBulkAttendanceCanonical(sessionId: string, companyId: string, markBulkAttendanceDto: MarkBulkAttendanceDto): Promise<any[]>;
    markBulkAttendance(sessionId: string, companyId: string, markBulkAttendanceDto: MarkBulkAttendanceDto): Promise<any[]>;
    getStudentReport(studentId: string, companyId: string, fromDate?: string, toDate?: string): Promise<{
        data: ({
            session: {
                id: string;
                createdAt: Date;
                companyId: string;
                updatedAt: Date;
                sectionId: string | null;
                semesterId: string | null;
                subjectId: string | null;
                sessionDate: Date;
                sessionType: string;
                totalStudents: number;
            };
        } & {
            id: string;
            createdAt: Date;
            companyId: string;
            updatedAt: Date;
            studentId: string;
            status: import(".prisma/client").$Enums.AttendanceStatus;
            sessionId: string;
            remark: string | null;
            recordedAt: Date;
        })[];
        statistics: {
            total: number;
            present: number;
            absent: number;
            late: number;
            leave: number;
            attendancePercentage: string;
        };
    }>;
    getClassReport(sessionId: string, companyId: string): Promise<{
        session: {
            records: {
                id: string;
                createdAt: Date;
                companyId: string;
                updatedAt: Date;
                studentId: string;
                status: import(".prisma/client").$Enums.AttendanceStatus;
                sessionId: string;
                remark: string | null;
                recordedAt: Date;
            }[];
        } & {
            id: string;
            createdAt: Date;
            companyId: string;
            updatedAt: Date;
            sectionId: string | null;
            semesterId: string | null;
            subjectId: string | null;
            sessionDate: Date;
            sessionType: string;
            totalStudents: number;
        };
        records: ({
            studentProfile: {
                user: {
                    id: string;
                    createdAt: Date;
                    companyId: string;
                    email: string;
                    password: string;
                    firstName: string;
                    lastName: string;
                    phone: string | null;
                    avatar: string | null;
                    isActive: boolean;
                    lastLogin: Date | null;
                    updatedAt: Date;
                };
            } & {
                id: string;
                createdAt: Date;
                userId: string;
                companyId: string;
                isActive: boolean;
                updatedAt: Date;
                departmentId: string | null;
                registrationNo: string;
                branchId: string;
                dateOfBirth: Date;
                gender: string;
                category: import(".prisma/client").$Enums.StudentCategory;
                admissionRoute: import(".prisma/client").$Enums.AdmissionRoute;
                studyYear: import(".prisma/client").$Enums.StudyYear;
                studentClass: string;
                rollNumber: number;
                admissionDate: Date;
                deletedAt: Date | null;
                deletionReason: string | null;
            };
        } & {
            id: string;
            createdAt: Date;
            companyId: string;
            updatedAt: Date;
            studentId: string;
            status: import(".prisma/client").$Enums.AttendanceStatus;
            sessionId: string;
            remark: string | null;
            recordedAt: Date;
        })[];
        statistics: {
            total: number;
            present: number;
            absent: number;
            late: number;
            leave: number;
            attendancePercentage: string;
        };
    }>;
    deleteSession(sessionId: string, companyId: string): Promise<{
        id: string;
        createdAt: Date;
        companyId: string;
        updatedAt: Date;
        sectionId: string | null;
        semesterId: string | null;
        subjectId: string | null;
        sessionDate: Date;
        sessionType: string;
        totalStudents: number;
    }>;
}
