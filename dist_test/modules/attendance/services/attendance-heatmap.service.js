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
exports.AttendanceHeatmapService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("@/common/database/prisma.service");
let AttendanceHeatmapService = class AttendanceHeatmapService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getHeatmapData(sectionId, month, companyId) {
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
        const [year, monthNum] = month.split('-').map(Number);
        const startDate = new Date(year, monthNum - 1, 1);
        const endDate = new Date(year, monthNum, 0, 23, 59, 59, 999);
        const sessions = await this.prisma.attendanceSession.findMany({
            where: {
                sectionId,
                companyId,
                sessionDate: {
                    gte: startDate,
                    lte: endDate,
                },
            },
            include: {
                records: true,
            },
            orderBy: {
                sessionDate: 'asc',
            },
        });
        const dateMap = new Map();
        sessions.forEach((session) => {
            const dateKey = session.sessionDate.toISOString().split('T')[0];
            if (!dateMap.has(dateKey)) {
                dateMap.set(dateKey, {
                    date: dateKey,
                    presentCount: 0,
                    absentCount: 0,
                    lateCount: 0,
                    leaveCount: 0,
                    totalStudents: 0,
                });
            }
            const entry = dateMap.get(dateKey);
            entry.totalStudents = Math.max(entry.totalStudents, session.totalStudents);
            session.records.forEach((record) => {
                if (record.status === 'PRESENT')
                    entry.presentCount++;
                else if (record.status === 'ABSENT')
                    entry.absentCount++;
                else if (record.status === 'LATE')
                    entry.lateCount++;
                else if (record.status === 'LEAVE')
                    entry.leaveCount++;
            });
        });
        const heatmapDays = Array.from(dateMap.values()).map((entry) => ({
            ...entry,
            attendancePercentage: entry.totalStudents > 0
                ? Math.round(((entry.presentCount + entry.lateCount) / entry.totalStudents) * 100)
                : 0,
        }));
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
        const allRecords = await this.prisma.attendanceRecord.findMany({
            where: {
                companyId,
                session: {
                    sectionId,
                    sessionDate: {
                        gte: startDate,
                        lte: endDate,
                    },
                },
                studentId: {
                    in: enrollments.map((e) => e.studentProfile.id),
                },
            },
            include: {
                session: true,
            },
            orderBy: {
                session: {
                    sessionDate: 'asc',
                },
            },
        });
        const studentRecordsMap = new Map();
        allRecords.forEach((record) => {
            if (!studentRecordsMap.has(record.studentId)) {
                studentRecordsMap.set(record.studentId, []);
            }
            studentRecordsMap.get(record.studentId).push(record);
        });
        const studentAttendance = enrollments.map((enrollment) => {
            const records = studentRecordsMap.get(enrollment.studentProfile.id) || [];
            const presentCount = records.filter((r) => r.status === 'PRESENT').length;
            const absentCount = records.filter((r) => r.status === 'ABSENT').length;
            const lateCount = records.filter((r) => r.status === 'LATE').length;
            const leaveCount = records.filter((r) => r.status === 'LEAVE').length;
            const total = records.length;
            const attendancePercentage = total > 0 ? Math.round(((presentCount + lateCount) / total) * 100) : 0;
            const attendance = heatmapDays.map((day) => {
                const record = records.find((r) => r.session.sessionDate.toISOString().split('T')[0] === day.date);
                if (!record)
                    return '-';
                if (record.status === 'PRESENT')
                    return 'P';
                if (record.status === 'ABSENT')
                    return 'A';
                if (record.status === 'LATE')
                    return 'L';
                if (record.status === 'LEAVE')
                    return 'E';
                return '-';
            });
            return {
                studentId: enrollment.studentProfile.id,
                name: `${enrollment.studentProfile.user.firstName} ${enrollment.studentProfile.user.lastName}`,
                rollNumber: enrollment.studentProfile.rollNumber,
                registrationNo: enrollment.studentProfile.registrationNo,
                attendancePercentage,
                presentCount,
                absentCount,
                lateCount,
                leaveCount,
                status: attendancePercentage >= 75
                    ? 'good'
                    : attendancePercentage >= 60
                        ? 'warning'
                        : 'critical',
                attendance,
            };
        });
        return {
            heatmapDays,
            studentAttendance,
            stats: {
                totalStudents: enrollments.length,
                averageAttendance: Math.round(studentAttendance.reduce((sum, s) => sum + s.attendancePercentage, 0) /
                    studentAttendance.length),
                criticalCount: studentAttendance.filter((s) => s.status === 'critical').length,
                warningCount: studentAttendance.filter((s) => s.status === 'warning').length,
            },
        };
    }
    async getMonthlyAttendanceSummary(month, companyId) {
        const [year, monthNum] = month.split('-').map(Number);
        const startDate = new Date(year, monthNum - 1, 1);
        const endDate = new Date(year, monthNum, 0, 23, 59, 59, 999);
        const sections = await this.prisma.section.findMany({
            where: {
                companyId,
                isActive: true,
            },
        });
        const sectionSummaries = await Promise.all(sections.map(async (section) => {
            const sessions = await this.prisma.attendanceSession.findMany({
                where: {
                    sectionId: section.id,
                    companyId,
                    sessionDate: {
                        gte: startDate,
                        lte: endDate,
                    },
                },
                include: {
                    records: true,
                },
            });
            if (sessions.length === 0) {
                return {
                    sectionId: section.id,
                    sectionName: section.name,
                    totalSessions: 0,
                    totalStudents: 0,
                    averageAttendance: 0,
                };
            }
            const totalSessions = sessions.length;
            const totalRecords = sessions.reduce((sum, s) => sum + s.records.length, 0);
            const presentCount = sessions.reduce((sum, s) => sum + s.records.filter((r) => r.status === 'PRESENT').length, 0);
            return {
                sectionId: section.id,
                sectionName: section.name,
                totalSessions,
                totalStudents: totalRecords,
                averageAttendance: totalRecords > 0 ? Math.round((presentCount / totalRecords) * 100) : 0,
            };
        }));
        return sectionSummaries;
    }
};
exports.AttendanceHeatmapService = AttendanceHeatmapService;
exports.AttendanceHeatmapService = AttendanceHeatmapService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AttendanceHeatmapService);
//# sourceMappingURL=attendance-heatmap.service.js.map