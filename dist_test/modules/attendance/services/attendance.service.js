"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AttendanceService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("@/common/database/prisma.service");
const uuid_1 = require("uuid");
let AttendanceService = class AttendanceService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createAttendancePolicy(companyId, dto) {
        await this.prisma.attendancePolicy.updateMany({
            where: { companyId, isActive: true },
            data: { isActive: false },
        });
        return this.prisma.attendancePolicy.create({
            data: {
                id: (0, uuid_1.v4)(),
                companyId,
                name: dto.name,
                minPercentage: Number(dto.minPercentage),
                lateThresholdMinutes: Number(dto.lateThresholdMinutes),
                gracePerMonth: Number(dto.gracePerMonth),
                isActive: true,
            },
        });
    }
    async getAttendancePolicies(companyId) {
        return this.prisma.attendancePolicy.findMany({
            where: { companyId },
            orderBy: [{ isActive: 'desc' }, { createdAt: 'desc' }],
        });
    }
    async createCorrectionRequest(companyId, dto, requestedByUserId) {
        const record = await this.prisma.attendanceRecord.findUnique({
            where: { id: dto.attendanceRecordId },
        });
        if (!record || record.companyId !== companyId) {
            throw new common_1.NotFoundException('Attendance record not found');
        }
        if (record.studentId !== dto.studentId) {
            throw new common_1.BadRequestException('Student does not match attendance record');
        }
        const existingOpenRequest = await this.prisma.attendanceCorrectionRequest.findFirst({
            where: {
                companyId,
                attendanceRecordId: dto.attendanceRecordId,
                studentId: dto.studentId,
                status: 'REQUESTED',
            },
        });
        if (existingOpenRequest) {
            throw new common_1.ConflictException('A correction request is already pending for this attendance record');
        }
        return this.prisma.attendanceCorrectionRequest.create({
            data: {
                id: (0, uuid_1.v4)(),
                companyId,
                attendanceRecordId: dto.attendanceRecordId,
                studentId: dto.studentId,
                requestedByUserId,
                requestedStatus: dto.requestedStatus,
                reason: dto.reason,
                status: 'REQUESTED',
            },
        });
    }
    async reviewCorrectionRequest(requestId, companyId, dto, reviewerUserId) {
        const correction = await this.prisma.attendanceCorrectionRequest.findUnique({
            where: { id: requestId },
        });
        if (!correction || correction.companyId !== companyId) {
            throw new common_1.NotFoundException('Correction request not found');
        }
        if (correction.status !== 'REQUESTED') {
            throw new common_1.ConflictException('Correction request already reviewed');
        }
        const updated = await this.prisma.attendanceCorrectionRequest.update({
            where: { id: requestId },
            data: {
                status: dto.status,
                reviewRemark: dto.reviewRemark,
                reviewedByUserId: reviewerUserId,
            },
        });
        if (dto.status === 'APPROVED') {
            await this.prisma.attendanceRecord.update({
                where: { id: correction.attendanceRecordId },
                data: {
                    status: correction.requestedStatus,
                    remark: correction.reason,
                },
            });
        }
        return updated;
    }
    async listCorrectionRequests(companyId, status) {
        return this.prisma.attendanceCorrectionRequest.findMany({
            where: {
                companyId,
                status: status || undefined,
            },
            include: {
                studentProfile: {
                    include: { user: true },
                },
                attendanceRecord: {
                    include: { session: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async createSession(companyId, createAttendanceSessionDto) {
        const sessionDate = new Date(createAttendanceSessionDto.sessionDate);
        const normalizedSessionDate = new Date(sessionDate.getUTCFullYear(), sessionDate.getUTCMonth(), sessionDate.getUTCDate());
        return this.prisma.attendanceSession.upsert({
            where: {
                companyId_sectionId_sessionDate: {
                    companyId,
                    sectionId: createAttendanceSessionDto.sectionId || '',
                    sessionDate: normalizedSessionDate,
                },
            },
            update: {
                sessionType: createAttendanceSessionDto.sessionType,
                totalStudents: createAttendanceSessionDto.totalStudents,
                subjectId: createAttendanceSessionDto.subjectId,
                updatedAt: new Date(),
            },
            create: {
                id: (0, uuid_1.v4)(),
                companyId,
                sessionDate: normalizedSessionDate,
                sessionType: createAttendanceSessionDto.sessionType,
                totalStudents: createAttendanceSessionDto.totalStudents,
                sectionId: createAttendanceSessionDto.sectionId,
                subjectId: createAttendanceSessionDto.subjectId,
            },
        });
    }
    async getSession(sessionId, companyId) {
        const session = await this.prisma.attendanceSession.findUnique({
            where: { id: sessionId },
            include: {
                records: {
                    take: 100,
                },
            },
        });
        if (!session || session.companyId !== companyId) {
            throw new common_1.NotFoundException('Session not found');
        }
        return session;
    }
    async getSessionsForCompany(companyId, skip = 0, take = 10, date) {
        return this.prisma.attendanceSession.findMany({
            where: this.buildSessionWhere(companyId, date),
            include: {
                records: {
                    take: 100,
                },
            },
            skip,
            take,
            orderBy: { sessionDate: 'desc' },
        });
    }
    async getSessionsCountForCompany(companyId, date) {
        return this.prisma.attendanceSession.count({
            where: this.buildSessionWhere(companyId, date),
        });
    }
    async markAttendance(sessionId, companyId, markAttendanceDto) {
        await this.getSession(sessionId, companyId);
        const student = await this.prisma.studentProfile.findUnique({
            where: { id: markAttendanceDto.studentId },
        });
        if (!student || student.companyId !== companyId) {
            throw new common_1.NotFoundException('Student not found');
        }
        const existingRecord = await this.prisma.attendanceRecord.findUnique({
            where: {
                sessionId_studentId: {
                    sessionId,
                    studentId: markAttendanceDto.studentId,
                },
            },
        });
        if (existingRecord) {
            return this.prisma.attendanceRecord.update({
                where: { id: existingRecord.id },
                data: {
                    status: markAttendanceDto.status,
                    remark: markAttendanceDto.remark,
                },
            });
        }
        return this.prisma.attendanceRecord.create({
            data: {
                id: (0, uuid_1.v4)(),
                sessionId,
                studentId: markAttendanceDto.studentId,
                companyId,
                status: markAttendanceDto.status,
                remark: markAttendanceDto.remark,
            },
        });
    }
    async markBulkAttendance(sessionId, companyId, markBulkAttendanceDto) {
        await this.getSession(sessionId, companyId);
        return this.prisma.$transaction(async (tx) => {
            const existingRecords = new Map((await tx.attendanceRecord.findMany({
                where: { sessionId },
                select: { sessionId: true, studentId: true, id: true },
            })).map((r) => [`${r.sessionId}|${r.studentId}`, r.id]));
            const createData = [];
            const updateOps = [];
            for (const record of markBulkAttendanceDto.records) {
                const key = `${sessionId}|${record.studentId}`;
                if (existingRecords.has(key)) {
                    updateOps.push(tx.attendanceRecord.update({
                        where: { id: existingRecords.get(key) },
                        data: {
                            status: record.status,
                            remark: record.remark,
                        },
                    }));
                }
                else {
                    createData.push({
                        id: (0, uuid_1.v4)(),
                        sessionId,
                        studentId: record.studentId,
                        companyId,
                        status: record.status,
                        remark: record.remark,
                    });
                }
            }
            const results = [];
            if (createData.length > 0) {
                results.push(...(await tx.attendanceRecord.createMany({
                    data: createData,
                    skipDuplicates: true,
                })));
            }
            if (updateOps.length > 0) {
                results.push(...(await Promise.all(updateOps)));
            }
            return results;
        });
    }
    async getStudentAttendanceReport(studentId, companyId, fromDate, toDate) {
        const student = await this.prisma.studentProfile.findUnique({
            where: { id: studentId },
        });
        if (!student || student.companyId !== companyId) {
            throw new common_1.NotFoundException('Student not found');
        }
        const sessionWhere = {};
        if (fromDate || toDate) {
            sessionWhere.sessionDate = {};
            if (fromDate)
                sessionWhere.sessionDate.gte = fromDate;
            if (toDate)
                sessionWhere.sessionDate.lte = toDate;
        }
        const whereClause = {
            studentId,
            companyId,
        };
        if (Object.keys(sessionWhere).length > 0) {
            whereClause.session = sessionWhere;
        }
        const records = await this.prisma.attendanceRecord.findMany({
            where: whereClause,
            include: {
                session: true,
            },
            orderBy: { recordedAt: 'desc' },
            take: 1000,
        });
        const stats = {
            total: records.length,
            present: records.filter((r) => r.status === 'PRESENT').length,
            absent: records.filter((r) => r.status === 'ABSENT').length,
            late: records.filter((r) => r.status === 'LATE').length,
            leave: records.filter((r) => r.status === 'LEAVE').length,
            attendancePercentage: records.length > 0
                ? (((records.filter((r) => r.status === 'PRESENT').length +
                    records.filter((r) => r.status === 'LATE').length / 2) /
                    records.length) *
                    100).toFixed(2)
                : '0.00',
        };
        return {
            data: records,
            statistics: stats,
        };
    }
    async getCurrentStudentAttendanceOverview(companyId, userId) {
        const student = await this.prisma.studentProfile.findFirst({
            where: {
                companyId,
                userId,
                isActive: true,
            },
        });
        if (!student) {
            throw new common_1.NotFoundException('Student profile not found');
        }
        const report = await this.getStudentAttendanceReport(student.id, companyId);
        const attendancePercentage = Number(report.statistics.attendancePercentage || 0);
        return {
            studentId: student.id,
            attendancePercentage,
            summary: report.statistics,
            recent: report.data.slice(0, 10),
        };
    }
    async getClassAttendanceReport(sessionId, companyId) {
        const session = await this.getSession(sessionId, companyId);
        const records = await this.prisma.attendanceRecord.findMany({
            where: {
                sessionId,
                companyId,
                studentProfile: {
                    isActive: true,
                },
            },
            include: {
                studentProfile: {
                    include: {
                        user: true,
                    },
                },
            },
            orderBy: { recordedAt: 'desc' },
            take: 500,
        });
        const stats = {
            total: records.length,
            present: records.filter((r) => r.status === 'PRESENT').length,
            absent: records.filter((r) => r.status === 'ABSENT').length,
            late: records.filter((r) => r.status === 'LATE').length,
            leave: records.filter((r) => r.status === 'LEAVE').length,
            attendancePercentage: records.length > 0
                ? (((records.filter((r) => r.status === 'PRESENT').length +
                    records.filter((r) => r.status === 'LATE').length / 2) /
                    records.length) *
                    100).toFixed(2)
                : '0.00',
        };
        return {
            session,
            records,
            statistics: stats,
        };
    }
    async deleteSession(sessionId, companyId) {
        await this.getSession(sessionId, companyId);
        return this.prisma.attendanceSession.delete({
            where: { id: sessionId },
        });
    }
    buildSessionWhere(companyId, date) {
        const where = { companyId };
        if (!date) {
            return where;
        }
        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(startOfDay);
        endOfDay.setHours(23, 59, 59, 999);
        where.sessionDate = {
            gte: startOfDay,
            lte: endOfDay,
        };
        return where;
    }
};
exports.AttendanceService = AttendanceService;
exports.AttendanceService = AttendanceService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AttendanceService);
//# sourceMappingURL=attendance.service.js.map