import { PrismaService } from '@/common/database/prisma.service';
import { CreateAttendanceSessionDto, CreateAttendancePolicyDto, CreateAttendanceCorrectionRequestDto, ReviewAttendanceCorrectionRequestDto, MarkAttendanceDto, MarkBulkAttendanceDto } from '@/modules/attendance/dtos/attendance.dto';
export declare class AttendanceService {
    private prisma;
    constructor(prisma: PrismaService);
    createAttendancePolicy(companyId: string, dto: CreateAttendancePolicyDto): Promise<any>;
    getAttendancePolicies(companyId: string): Promise<any>;
    createCorrectionRequest(companyId: string, dto: CreateAttendanceCorrectionRequestDto, requestedByUserId: string): Promise<any>;
    reviewCorrectionRequest(requestId: string, companyId: string, dto: ReviewAttendanceCorrectionRequestDto, reviewerUserId: string): Promise<any>;
    listCorrectionRequests(companyId: string, status?: string): Promise<any>;
    createSession(companyId: string, createAttendanceSessionDto: CreateAttendanceSessionDto): Promise<{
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
    getSessionsForCompany(companyId: string, skip?: number, take?: number, date?: string): Promise<({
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
    })[]>;
    getSessionsCountForCompany(companyId: string, date?: string): Promise<number>;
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
    markBulkAttendance(sessionId: string, companyId: string, markBulkAttendanceDto: MarkBulkAttendanceDto): Promise<any[]>;
    getStudentAttendanceReport(studentId: string, companyId: string, fromDate?: Date, toDate?: Date): Promise<{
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
    getCurrentStudentAttendanceOverview(companyId: string, userId: string): Promise<{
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
    }>;
    getClassAttendanceReport(sessionId: string, companyId: string): Promise<{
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
    private buildSessionWhere;
}
