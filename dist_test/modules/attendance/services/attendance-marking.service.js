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
exports.AttendanceMarkingService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("@/common/database/prisma.service");
let AttendanceMarkingService = class AttendanceMarkingService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getStudentsForMarking(sectionId, date, companyId) {
        const section = await this.prisma.section.findFirst({
            where: {
                id: sectionId,
                companyId,
                isActive: true,
            },
        });
        if (!section) {
            throw new common_1.NotFoundException('Section not found');
        }
        const enrollments = await this.prisma.studentEnrollment.findMany({
            where: {
                sectionId,
                isActive: true,
                studentProfile: {
                    companyId,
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
        });
        const sessionDate = new Date(date);
        const existingRecords = await this.prisma.attendanceRecord.findMany({
            where: {
                session: {
                    sessionDate: {
                        gte: new Date(sessionDate.setHours(0, 0, 0, 0)),
                        lt: new Date(sessionDate.setHours(23, 59, 59, 999)),
                    },
                    sectionId,
                },
                companyId,
            },
        });
        return enrollments.map((enrollment) => {
            const existing = existingRecords.find((r) => r.studentId === enrollment.studentProfile.id);
            return {
                studentId: enrollment.studentProfile.id,
                registrationNo: enrollment.studentProfile.registrationNo,
                name: `${enrollment.studentProfile.user.firstName} ${enrollment.studentProfile.user.lastName}`,
                rollNumber: enrollment.studentProfile.rollNumber,
                status: existing ? existing.status : null,
                remarks: existing?.remark || undefined,
            };
        }).sort((a, b) => a.rollNumber - b.rollNumber);
    }
    async markAttendance(dto, companyId, recordedByUserId) {
        const section = await this.prisma.section.findFirst({
            where: {
                id: dto.sectionId,
                companyId,
                isActive: true,
            },
        });
        if (!section) {
            throw new common_1.NotFoundException('Section not found');
        }
        const sessionDate = new Date(dto.date);
        const normalizedSessionDate = new Date(sessionDate.getUTCFullYear(), sessionDate.getUTCMonth(), sessionDate.getUTCDate());
        const session = await this.prisma.attendanceSession.upsert({
            where: {
                companyId_sectionId_sessionDate: {
                    companyId,
                    sectionId: dto.sectionId,
                    sessionDate: normalizedSessionDate,
                },
            },
            update: {
                totalStudents: dto.records.length,
                updatedAt: new Date(),
            },
            create: {
                companyId,
                sectionId: dto.sectionId,
                sessionDate: normalizedSessionDate,
                sessionType: 'LECTURE',
                totalStudents: dto.records.length,
            },
        });
        const sessionId = session.id;
        const markingResults = [];
        for (const record of dto.records) {
            try {
                const student = await this.prisma.studentProfile.findFirst({
                    where: {
                        id: record.studentId,
                        companyId,
                        isActive: true,
                    },
                });
                if (!student) {
                    throw new common_1.NotFoundException(`Student ${record.studentId} not found`);
                }
                const existingRecord = await this.prisma.attendanceRecord.findFirst({
                    where: {
                        sessionId,
                        studentId: record.studentId,
                    },
                });
                if (existingRecord) {
                    const updated = await this.prisma.attendanceRecord.update({
                        where: { id: existingRecord.id },
                        data: {
                            status: record.status,
                            remark: record.remarks,
                        },
                    });
                    markingResults.push(updated);
                }
                else {
                    const created = await this.prisma.attendanceRecord.create({
                        data: {
                            sessionId,
                            studentId: record.studentId,
                            companyId,
                            status: record.status,
                            remark: record.remarks,
                        },
                    });
                    markingResults.push(created);
                }
            }
            catch (error) {
                console.error(`Error marking attendance for student ${record.studentId}:`, error);
            }
        }
        return {
            sessionId,
            totalRecords: markingResults.length,
            markedAt: new Date(),
            recordedBy: recordedByUserId,
        };
    }
    async getAttendanceHistory(sectionId, startDate, endDate, companyId) {
        const where = { sectionId };
        if (startDate && endDate) {
            where.sessionDate = {
                gte: new Date(startDate),
                lte: new Date(endDate),
            };
        }
        if (companyId) {
            where.companyId = companyId;
        }
        const sessions = await this.prisma.attendanceSession.findMany({
            where,
            orderBy: { sessionDate: 'desc' },
            include: {
                records: {
                    include: {
                        studentProfile: true,
                    },
                },
            },
        });
        return sessions.map((session) => ({
            sessionId: session.id,
            date: session.sessionDate,
            totalStudents: session.totalStudents,
            presentCount: session.records.filter((r) => r.status === 'PRESENT').length,
            absentCount: session.records.filter((r) => r.status === 'ABSENT').length,
            lateCount: session.records.filter((r) => r.status === 'LATE').length,
            leaveCount: session.records.filter((r) => r.status === 'LEAVE').length,
        }));
    }
};
exports.AttendanceMarkingService = AttendanceMarkingService;
exports.AttendanceMarkingService = AttendanceMarkingService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AttendanceMarkingService);
//# sourceMappingURL=attendance-marking.service.js.map