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
exports.StudentsEnhancedService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("@/common/database/prisma.service");
let StudentsEnhancedService = class StudentsEnhancedService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getStudentsFiltered(companyId, filters, access) {
        const skip = filters.skip || 0;
        const take = filters.take || 10;
        const where = {
            companyId,
            isActive: filters.status === 'inactive' ? false : true,
        };
        const roles = access?.roles || [];
        const isAdmin = roles.includes('ADMIN');
        const isHod = roles.includes('HOD');
        const isFaculty = roles.includes('FACULTY') && !isAdmin && !isHod;
        if (isFaculty && access?.userId) {
            const facultyProfile = await this.prisma.employeeProfile.findFirst({
                where: {
                    userId: access.userId,
                    companyId,
                },
            });
            if (!facultyProfile?.departmentId) {
                return { data: [], total: 0 };
            }
            if (filters.department && filters.department !== facultyProfile.departmentId) {
                return { data: [], total: 0 };
            }
            where.departmentId = facultyProfile.departmentId;
        }
        if (filters.search) {
            where.OR = [
                {
                    user: {
                        firstName: { contains: filters.search, mode: 'insensitive' },
                    },
                },
                {
                    user: {
                        lastName: { contains: filters.search, mode: 'insensitive' },
                    },
                },
                {
                    user: {
                        email: { contains: filters.search, mode: 'insensitive' },
                    },
                },
                {
                    registrationNo: { contains: filters.search, mode: 'insensitive' },
                },
            ];
        }
        if (filters.admissionYear) {
            const yearStart = new Date(filters.admissionYear, 0, 1);
            const yearEnd = new Date(filters.admissionYear, 11, 31, 23, 59, 59);
            where.admissionDate = {
                gte: yearStart,
                lte: yearEnd,
            };
        }
        if (filters.department) {
            where.departmentId = filters.department;
        }
        if (filters.studyYear) {
            where.studyYear = filters.studyYear;
        }
        if (filters.admissionRoute) {
            where.admissionRoute = filters.admissionRoute;
        }
        let students = await this.prisma.studentProfile.findMany({
            where,
            include: {
                user: true,
                department: true,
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
            skip,
            take,
            orderBy: [
                { studentClass: 'asc' },
                { rollNumber: 'asc' },
            ],
        });
        if (filters.department || filters.section) {
            students = students.filter((student) => {
                const enrollments = student.enrollments || [];
                if (filters.department) {
                    const hasDept = enrollments.some((e) => e.section.department.id === filters.department);
                    if (!hasDept)
                        return false;
                }
                if (filters.section) {
                    const hasSection = enrollments.some((e) => e.section.id === filters.section);
                    if (!hasSection)
                        return false;
                }
                return true;
            });
        }
        const total = await this.prisma.studentProfile.count({ where });
        const data = students.map((student) => ({
            id: student.id,
            userId: student.userId,
            registrationNo: student.registrationNo,
            name: `${student.user.firstName} ${student.user.lastName}`,
            email: student.user.email,
            phone: student.user.phone || undefined,
            studentClass: student.studentClass,
            rollNumber: student.rollNumber,
            admissionDate: student.admissionDate.toISOString(),
            departmentId: student.departmentId || undefined,
            departmentName: student.department?.name || undefined,
            admissionRoute: student.admissionRoute,
            studyYear: student.studyYear,
            isActive: student.isActive,
            enrollments: student.enrollments.map((e) => ({
                sectionId: e.section.id,
                sectionName: e.section.name,
                departmentId: e.section.department.id,
                departmentName: e.section.department.name,
            })),
        }));
        return { data, total };
    }
    async getStudentsDashboard(companyId) {
        const now = new Date();
        const currentYear = now.getFullYear();
        const yearStart = new Date(currentYear, 0, 1);
        const totalStudents = await this.prisma.studentProfile.count({
            where: {
                companyId,
                isActive: true,
            },
        });
        const activeStudents = totalStudents;
        const inactiveStudents = await this.prisma.studentProfile.count({
            where: {
                companyId,
                isActive: false,
            },
        });
        const newThisMonth = await this.prisma.studentProfile.count({
            where: {
                companyId,
                admissionDate: {
                    gte: new Date(currentYear, now.getMonth(), 1),
                    lte: new Date(currentYear, now.getMonth() + 1, 0, 23, 59, 59),
                },
            },
        });
        const newThisYear = await this.prisma.studentProfile.count({
            where: {
                companyId,
                admissionDate: {
                    gte: yearStart,
                },
            },
        });
        const recentStudents = await this.prisma.studentProfile.findMany({
            where: {
                companyId,
                isActive: true,
            },
            include: {
                user: true,
            },
            orderBy: {
                admissionDate: 'desc',
            },
            take: 5,
        });
        const departments = await this.prisma.department.findMany({
            where: {
                companyId,
                isActive: true,
            },
            include: {
                sections: {
                    include: {
                        enrollments: {
                            where: {
                                isActive: true,
                            },
                        },
                    },
                },
            },
        });
        const departmentDistribution = departments.map((dept) => ({
            departmentId: dept.id,
            departmentName: dept.name,
            studentCount: dept.sections.reduce((sum, sec) => sum + sec.enrollments.length, 0),
        }));
        return {
            stats: {
                totalStudents,
                activeStudents,
                inactiveStudents,
                newThisMonth,
                newThisYear,
            },
            recentStudents: recentStudents.map((s) => ({
                id: s.id,
                name: `${s.user.firstName} ${s.user.lastName}`,
                registrationNo: s.registrationNo,
                admissionDate: s.admissionDate.toISOString(),
            })),
            departmentDistribution,
        };
    }
    async getDepartmentOptions(companyId, access) {
        const roles = access?.roles || [];
        const isAdmin = roles.includes('ADMIN');
        const isHod = roles.includes('HOD');
        const isFaculty = roles.includes('FACULTY') && !isAdmin && !isHod;
        if (isFaculty && access?.userId) {
            const facultyProfile = await this.prisma.employeeProfile.findFirst({
                where: {
                    userId: access.userId,
                    companyId,
                },
            });
            if (!facultyProfile?.departmentId) {
                return [];
            }
            return this.prisma.department.findMany({
                where: {
                    companyId,
                    isActive: true,
                    id: facultyProfile.departmentId,
                },
                select: {
                    id: true,
                    name: true,
                    code: true,
                },
                orderBy: {
                    name: 'asc',
                },
            });
        }
        return this.prisma.department.findMany({
            where: {
                companyId,
                isActive: true,
            },
            select: {
                id: true,
                name: true,
                code: true,
            },
            orderBy: {
                name: 'asc',
            },
        });
    }
    async getSectionOptions(companyId, departmentId, access) {
        const where = {
            companyId,
            isActive: true,
        };
        const roles = access?.roles || [];
        const isAdmin = roles.includes('ADMIN');
        const isHod = roles.includes('HOD');
        const isFaculty = roles.includes('FACULTY') && !isAdmin && !isHod;
        if (isFaculty && access?.userId) {
            const facultyProfile = await this.prisma.employeeProfile.findFirst({
                where: {
                    userId: access.userId,
                    companyId,
                },
            });
            if (!facultyProfile?.departmentId) {
                return [];
            }
            where.departmentId = facultyProfile.departmentId;
        }
        if (departmentId) {
            where.departmentId = departmentId;
        }
        return this.prisma.section.findMany({
            where,
            select: {
                id: true,
                name: true,
                sectionCode: true,
                department: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
            orderBy: {
                name: 'asc',
            },
        });
    }
    async getStudentQuickStats(studentId, companyId, access) {
        const roles = access?.roles || [];
        const isStudentOnly = roles.includes('STUDENT') && !roles.includes('ADMIN') && !roles.includes('HOD') && !roles.includes('FACULTY');
        if (isStudentOnly && access?.userId) {
            const ownProfile = await this.prisma.studentProfile.findFirst({
                where: {
                    userId: access.userId,
                    companyId,
                },
                select: { id: true },
            });
            if (!ownProfile || ownProfile.id !== studentId) {
                throw new common_1.NotFoundException('Student not found');
            }
        }
        const student = await this.prisma.studentProfile.findFirst({
            where: {
                id: studentId,
                companyId,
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
        const attendanceRecords = await this.prisma.attendanceRecord.findMany({
            where: {
                studentId,
                companyId,
            },
        });
        const attendancePercentage = attendanceRecords.length > 0
            ? Math.round((attendanceRecords.filter((r) => r.status === 'PRESENT').length /
                attendanceRecords.length) *
                100)
            : 0;
        const demands = await this.prisma.feeDemand.findMany({
            where: { studentId, companyId },
        });
        const payments = await this.prisma.feePayment.findMany({
            where: { studentId, companyId },
        });
        const totalDemand = demands.reduce((sum, d) => sum + d.amount, 0);
        const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
        const pendingFees = totalDemand - totalPaid;
        return {
            student: {
                id: student.id,
                name: `${student.user.firstName} ${student.user.lastName}`,
                email: student.user.email,
                phone: student.user.phone || undefined,
                registrationNo: student.registrationNo,
                studentClass: student.studentClass,
                rollNumber: student.rollNumber,
            },
            enrollments: student.enrollments.map((e) => ({
                sectionId: e.section.id,
                sectionName: e.section.name,
                departmentName: e.section.department.name,
            })),
            attendance: {
                percentage: attendancePercentage,
                status: attendancePercentage >= 75 ? 'good' : 'warning',
            },
            finance: {
                totalFees: totalDemand,
                paidFees: totalPaid,
                pendingFees,
                status: pendingFees === 0
                    ? 'cleared'
                    : pendingFees > 0
                        ? 'pending'
                        : 'overpaid',
            },
        };
    }
};
exports.StudentsEnhancedService = StudentsEnhancedService;
exports.StudentsEnhancedService = StudentsEnhancedService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], StudentsEnhancedService);
//# sourceMappingURL=students-enhanced.service.js.map