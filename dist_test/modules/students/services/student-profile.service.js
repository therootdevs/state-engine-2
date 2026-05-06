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
exports.StudentProfileService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("@/common/database/prisma.service");
let StudentProfileService = class StudentProfileService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getStudentProfile(studentId, companyId) {
        const student = await this.prisma.studentProfile.findFirst({
            where: {
                id: studentId,
                companyId,
                isActive: true,
            },
            include: {
                user: true,
                enrollments: {
                    include: {
                        section: {
                            include: {
                                department: true,
                            },
                        },
                    },
                },
            },
        });
        if (!student) {
            throw new common_1.NotFoundException('Student not found');
        }
        const attendanceStats = await this.getAttendanceStats(studentId, companyId);
        const feeStatus = await this.getFeesStatus(studentId, companyId);
        const recentActivity = await this.getRecentActivity(studentId, companyId);
        const academicStats = await this.getAcademicStats(studentId, companyId);
        return {
            student: {
                id: student.id,
                userId: student.userId,
                registrationNo: student.registrationNo,
                name: `${student.user.firstName} ${student.user.lastName}`,
                firstName: student.user.firstName,
                lastName: student.user.lastName,
                email: student.user.email,
                phone: student.user.phone,
                avatar: student.user.avatar,
                dateOfBirth: student.dateOfBirth,
                gender: student.gender,
                studentClass: student.studentClass,
                rollNumber: student.rollNumber,
                admissionDate: student.admissionDate,
                enrollments: student.enrollments.map((e) => ({
                    sectionId: e.sectionId,
                    sectionName: e.section.name,
                    departmentId: e.section.department.id,
                    departmentName: e.section.department.name,
                    enrollmentDate: e.enrollmentDate,
                })),
            },
            attendanceStats,
            feeStatus,
            academicStats,
            recentActivity,
        };
    }
    async getAttendanceStats(studentId, companyId) {
        const records = await this.prisma.attendanceRecord.findMany({
            where: {
                studentId,
                companyId,
            },
            include: {
                session: true,
            },
        });
        const total = records.length;
        const present = records.filter((r) => r.status === 'PRESENT').length;
        const absent = records.filter((r) => r.status === 'ABSENT').length;
        const late = records.filter((r) => r.status === 'LATE').length;
        const leave = records.filter((r) => r.status === 'LEAVE').length;
        const attendancePercentage = total > 0 ? Math.round((present / total) * 100) : 0;
        return {
            totalDays: total,
            present,
            absent,
            late,
            leave,
            attendancePercentage,
            status: attendancePercentage >= 75 ? 'GOOD' : attendancePercentage >= 60 ? 'WARNING' : 'CRITICAL',
        };
    }
    async getFeesStatus(studentId, companyId) {
        const demands = await this.prisma.feeDemand.findMany({
            where: {
                studentId,
                companyId,
            },
        });
        const payments = await this.prisma.feePayment.findMany({
            where: {
                studentId,
                companyId,
            },
            orderBy: {
                paymentDate: 'desc',
            },
            take: 5,
        });
        const totalDemand = demands.reduce((sum, d) => sum + d.amount, 0);
        const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
        const pendingFees = totalDemand - totalPaid;
        const now = new Date();
        const overdueDemand = demands.find((d) => d.dueDate < now && d.status !== 'PAID');
        const daysOverdue = overdueDemand
            ? Math.floor((now.getTime() - overdueDemand.dueDate.getTime()) / (1000 * 60 * 60 * 24))
            : 0;
        return {
            totalFees: totalDemand,
            paidFees: totalPaid,
            pendingFees,
            daysOverdue,
            paymentPercentage: totalDemand > 0 ? Math.round((totalPaid / totalDemand) * 100) : 0,
            status: pendingFees === 0
                ? 'CLEARED'
                : daysOverdue > 30
                    ? 'CRITICAL'
                    : daysOverdue > 0
                        ? 'OVERDUE'
                        : 'PENDING',
            recentPayments: payments.map((p) => ({
                amount: p.amount,
                date: p.paymentDate,
                method: p.paymentMethod,
            })),
        };
    }
    async getAcademicStats(studentId, companyId) {
        const results = await this.prisma.result.findMany({
            where: {
                studentId,
                company: { id: companyId },
            },
            include: {
                exam: true,
            },
        });
        if (results.length === 0) {
            return {
                totalExamsAppeared: 0,
                averageMarks: 0,
                highestScore: 0,
                lowestScore: 0,
                passedCount: 0,
                failedCount: 0,
                overallGrade: 'N/A',
            };
        }
        const passed = results.filter((r) => r.isPassed).length;
        const failed = results.filter((r) => !r.isPassed).length;
        const marks = results.map((r) => r.marksObtained);
        const average = marks.reduce((a, b) => a + b, 0) / marks.length;
        return {
            totalExamsAppeared: results.length,
            averageMarks: Math.round(average * 100) / 100,
            highestScore: Math.max(...marks),
            lowestScore: Math.min(...marks),
            passedCount: passed,
            failedCount: failed,
            overallGrade: average >= 70 ? 'A' : average >= 60 ? 'B' : average >= 50 ? 'C' : 'D',
        };
    }
    async getRecentActivity(studentId, companyId) {
        const activities = [];
        const latestAttendance = await this.prisma.attendanceRecord.findMany({
            where: { studentId, companyId },
            orderBy: { recordedAt: 'desc' },
            take: 2,
            include: { session: true },
        });
        latestAttendance.forEach((a) => {
            activities.push({
                type: 'ATTENDANCE',
                title: `Marked ${a.status.toLowerCase()}`,
                date: a.recordedAt,
                details: new Date(a.session.sessionDate).toLocaleDateString(),
            });
        });
        const latestPayments = await this.prisma.feePayment.findMany({
            where: { studentId, companyId },
            orderBy: { paymentDate: 'desc' },
            take: 2,
        });
        latestPayments.forEach((p) => {
            activities.push({
                type: 'FEE_PAYMENT',
                title: `Fee paid`,
                date: p.paymentDate,
                details: `৳${p.amount} via ${p.paymentMethod}`,
            });
        });
        const latestResults = await this.prisma.result.findMany({
            where: { studentId, company: { id: companyId } },
            orderBy: { createdAt: 'desc' },
            take: 2,
            include: { exam: true },
        });
        latestResults.forEach((r) => {
            activities.push({
                type: 'EXAM_RESULT',
                title: `${r.exam.name}: ${r.marksObtained}/${r.exam.totalMarks}`,
                date: r.createdAt,
                details: r.isPassed ? 'PASSED' : 'FAILED',
            });
        });
        return activities
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
            .slice(0, 6)
            .map((a) => ({
            id: Math.random().toString(36).substr(2, 9),
            ...a,
        }));
    }
    async getAttendanceStatsOnly(studentId, companyId) {
        const student = await this.prisma.studentProfile.findFirst({
            where: { id: studentId, companyId },
        });
        if (!student) {
            throw new common_1.NotFoundException('Student not found');
        }
        return this.getAttendanceStats(studentId, companyId);
    }
    async getFeeStatusOnly(studentId, companyId) {
        const student = await this.prisma.studentProfile.findFirst({
            where: { id: studentId, companyId },
        });
        if (!student) {
            throw new common_1.NotFoundException('Student not found');
        }
        return this.getFeesStatus(studentId, companyId);
    }
};
exports.StudentProfileService = StudentProfileService;
exports.StudentProfileService = StudentProfileService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], StudentProfileService);
//# sourceMappingURL=student-profile.service.js.map