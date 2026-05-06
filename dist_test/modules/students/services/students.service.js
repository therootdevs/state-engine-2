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
exports.StudentsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("@/common/database/prisma.service");
const audit_service_1 = require("@/common/services/audit.service");
const event_emitter_1 = require("@nestjs/event-emitter");
const uuid_1 = require("uuid");
let StudentsService = class StudentsService {
    constructor(prisma, audit, eventEmitter) {
        this.prisma = prisma;
        this.audit = audit;
        this.eventEmitter = eventEmitter;
    }
    async createStudent(companyId, createStudentDto) {
        const user = await this.prisma.user.findUnique({
            where: { id: createStudentDto.userId },
        });
        if (!user || user.companyId !== companyId) {
            throw new common_1.NotFoundException('User not found');
        }
        const existingProfile = await this.prisma.studentProfile.findUnique({
            where: { userId: createStudentDto.userId },
        });
        if (existingProfile) {
            throw new common_1.ConflictException('User already has a student profile');
        }
        const existingReg = await this.prisma.studentProfile.findFirst({
            where: {
                companyId,
                registrationNo: createStudentDto.registrationNo,
            },
        });
        if (existingReg) {
            throw new common_1.ConflictException('Registration number already exists');
        }
        const department = await this.prisma.department.findUnique({
            where: { id: createStudentDto.departmentId },
        });
        if (!department || department.companyId !== companyId) {
            throw new common_1.NotFoundException('Department not found');
        }
        if (department.branchId !== createStudentDto.branchId) {
            throw new common_1.ConflictException('Selected department does not belong to selected branch');
        }
        const initialFeePayment = Number(createStudentDto.initialFeePayment || 0);
        if (initialFeePayment < 0) {
            throw new common_1.BadRequestException('Initial fee payment cannot be negative');
        }
        const createdStudent = await this.prisma.$transaction(async (tx) => {
            return await tx.studentProfile.create({
                data: {
                    id: (0, uuid_1.v4)(),
                    userId: createStudentDto.userId,
                    registrationNo: createStudentDto.registrationNo,
                    branchId: createStudentDto.branchId,
                    departmentId: createStudentDto.departmentId,
                    companyId,
                    dateOfBirth: new Date(createStudentDto.dateOfBirth),
                    gender: createStudentDto.gender,
                    category: createStudentDto.category,
                    admissionRoute: createStudentDto.admissionRoute,
                    studyYear: createStudentDto.studyYear,
                    studentClass: createStudentDto.studentClass,
                    rollNumber: createStudentDto.rollNumber,
                    admissionDate: new Date(createStudentDto.admissionDate),
                },
                include: {
                    user: true,
                    parentMaps: {
                        include: {
                            parent: true,
                        },
                    },
                },
            });
        });
        const feePolicy = await this.prisma.feePolicy.findUnique({
            where: {
                companyId_category: {
                    companyId,
                    category: createStudentDto.category,
                },
            },
        });
        const defaultFeeAmount = feePolicy?.defaultAmount || 0;
        if (initialFeePayment > defaultFeeAmount) {
            throw new common_1.BadRequestException(`Initial payment (${initialFeePayment}) cannot exceed total fee (${defaultFeeAmount})`);
        }
        this.eventEmitter.emit('student.created', {
            studentId: createdStudent.id,
            companyId,
            userId: createdStudent.userId,
            category: createStudentDto.category,
            admissionDate: createStudentDto.admissionDate,
            defaultFeeAmount,
            initialFeePayment,
        });
        return createdStudent;
    }
    async getStudent(studentId, companyId) {
        const student = await (this.prisma.studentProfile.findUnique({
            where: { id: studentId },
            include: {
                user: true,
                parentMaps: {
                    include: {
                        parent: {
                            include: {
                                user: true,
                            },
                        },
                    },
                },
                enrollments: {
                    include: {
                        section: true,
                    },
                },
            },
        }));
        if (!student || student.companyId !== companyId || !student.isActive) {
            throw new common_1.NotFoundException('Student not found');
        }
        return student;
    }
    async getStudentByUserId(userId, companyId) {
        const student = await this.prisma.studentProfile.findFirst({
            where: {
                userId,
                companyId,
                isActive: true,
            },
            include: {
                user: {
                    select: {
                        id: true,
                        email: true,
                        firstName: true,
                        lastName: true,
                        phone: true,
                        avatar: true,
                        isActive: true,
                        lastLogin: true,
                        companyId: true,
                        createdAt: true,
                        updatedAt: true,
                    },
                },
                department: true,
                branch: true,
                enrollments: {
                    where: { isActive: true },
                    include: {
                        section: {
                            include: {
                                sectionSubjects: {
                                    include: {
                                        subject: true,
                                    },
                                },
                            },
                        },
                    },
                },
            },
        });
        if (!student) {
            throw new common_1.NotFoundException('Student profile not found');
        }
        return student;
    }
    async getStudentsForCompany(companyId, skip = 0, take = 10, search, filters) {
        return this.prisma.studentProfile.findMany({
            where: this.buildStudentListWhere(companyId, search, filters),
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
            orderBy: { createdAt: 'desc' },
        });
    }
    async getStudentsCountForCompany(companyId, search, filters) {
        return this.prisma.studentProfile.count({
            where: this.buildStudentListWhere(companyId, search, filters),
        });
    }
    async updateStudent(studentId, companyId, updateStudentDto) {
        await this.getStudent(studentId, companyId);
        return this.prisma.studentProfile.update({
            where: { id: studentId },
            data: updateStudentDto,
            include: {
                user: true,
                parentMaps: true,
            },
        });
    }
    async linkParent(studentId, parentId, companyId) {
        await this.getStudent(studentId, companyId);
        const parent = await this.prisma.parent.findUnique({
            where: { id: parentId },
        });
        if (!parent || parent.companyId !== companyId) {
            throw new common_1.NotFoundException('Parent not found');
        }
        const existingLink = await this.prisma.studentParentMap.findFirst({
            where: {
                studentId,
                parentId,
            },
        });
        if (existingLink) {
            throw new common_1.ConflictException('Parent already linked to this student');
        }
        return this.prisma.studentParentMap.create({
            data: {
                id: (0, uuid_1.v4)(),
                studentId,
                parentId,
                companyId,
            },
            include: {
                parent: true,
            },
        });
    }
    async unlinkParent(studentId, parentId, companyId) {
        await this.getStudent(studentId, companyId);
        return this.prisma.studentParentMap.deleteMany({
            where: {
                studentId,
                parentId,
            },
        });
    }
    async enrollStudent(studentId, sectionId, companyId) {
        await this.getStudent(studentId, companyId);
        const section = await this.prisma.section.findUnique({
            where: { id: sectionId },
        });
        if (!section || section.companyId !== companyId) {
            throw new common_1.NotFoundException('Section not found');
        }
        const existingEnrollment = await this.prisma.studentEnrollment.findFirst({
            where: {
                studentId,
                sectionId,
            },
        });
        if (existingEnrollment) {
            throw new common_1.ConflictException('Student already enrolled in this section');
        }
        return this.prisma.studentEnrollment.create({
            data: {
                id: (0, uuid_1.v4)(),
                studentId,
                sectionId,
                companyId,
            },
            include: {
                section: true,
            },
        });
    }
    async getStudentEnrollments(studentId, companyId) {
        await this.getStudent(studentId, companyId);
        return this.prisma.studentEnrollment.findMany({
            where: {
                studentId,
                companyId,
            },
            include: {
                section: {
                    include: {
                        timetables: true,
                    },
                },
            },
        });
    }
    async deleteStudent(studentId, companyId, userId) {
        const student = await this.getStudent(studentId, companyId);
        const [feeDemandsCount, feePaymentsCount, ledgerEntriesCount] = await Promise.all([
            this.prisma.feeDemand.count({
                where: { studentId, companyId },
            }),
            this.prisma.feePayment.count({
                where: { studentId, companyId },
            }),
            this.prisma.studentLedger.count({
                where: { studentId, companyId },
            }),
        ]);
        if (feeDemandsCount > 0 || feePaymentsCount > 0 || ledgerEntriesCount > 0) {
            throw new common_1.ConflictException(`Cannot delete student ${student.registrationNo}: ` +
                `${feeDemandsCount} fee demand(s), ${feePaymentsCount} payment(s), ` +
                `${ledgerEntriesCount} ledger entry(ies) exist.`);
        }
        const result = await this.prisma.studentProfile.update({
            where: { id: studentId },
            data: {
                isActive: false,
                deletedAt: new Date(),
                deletionReason: 'Student deleted',
            },
        });
        await this.audit.log({
            userId,
            companyId,
            action: 'DELETE_STUDENT',
            entity: 'StudentProfile',
            entityId: studentId,
            oldValues: student,
            newValues: result,
        });
        return result;
    }
    async restoreStudent(studentId, companyId) {
        const student = await this.prisma.studentProfile.findUnique({
            where: { id: studentId },
        });
        if (!student || student.companyId !== companyId) {
            throw new common_1.NotFoundException('Student not found');
        }
        if (student.isActive) {
            throw new common_1.ConflictException('Student is already active');
        }
        return this.prisma.studentProfile.update({
            where: { id: studentId },
            data: {
                isActive: true,
                deletedAt: null,
                deletionReason: null,
            },
        });
    }
    async getDeletedStudents(companyId, skip = 0, take = 10) {
        return this.prisma.studentProfile.findMany({
            where: {
                companyId,
                isActive: false,
            },
            include: {
                user: true,
            },
            skip,
            take,
            orderBy: { deletedAt: 'desc' },
        });
    }
    buildStudentListWhere(companyId, search, filters) {
        const normalizedSearch = search?.trim();
        const where = {
            companyId,
            isActive: filters?.isActive === 'false' ? false : true,
        };
        if (filters?.departmentId) {
            where.departmentId = filters.departmentId;
        }
        if (filters?.studyYear) {
            where.studyYear = filters.studyYear;
        }
        if (filters?.admissionRoute) {
            where.admissionRoute = filters.admissionRoute;
        }
        if (filters?.sectionId) {
            where.enrollments = {
                some: {
                    sectionId: filters.sectionId,
                    isActive: true,
                },
            };
        }
        if (!normalizedSearch) {
            return where;
        }
        where.OR = [
            {
                registrationNo: {
                    contains: normalizedSearch,
                    mode: 'insensitive',
                },
            },
            {
                studentClass: {
                    contains: normalizedSearch,
                    mode: 'insensitive',
                },
            },
            {
                user: {
                    is: {
                        firstName: {
                            contains: normalizedSearch,
                            mode: 'insensitive',
                        },
                    },
                },
            },
            {
                user: {
                    is: {
                        lastName: {
                            contains: normalizedSearch,
                            mode: 'insensitive',
                        },
                    },
                },
            },
            {
                user: {
                    is: {
                        email: {
                            contains: normalizedSearch,
                            mode: 'insensitive',
                        },
                    },
                },
            },
        ];
        return where;
    }
    async getStudentProfilePage(studentId, companyId) {
        const student = await this.prisma.studentProfile.findUnique({
            where: { id: studentId },
            include: { user: true },
        });
        if (!student || student.companyId !== companyId || !student.isActive) {
            throw new common_1.NotFoundException('Student not found');
        }
        const [totalAttendance, presentDays] = await Promise.all([
            this.prisma.attendanceRecord.count({
                where: { studentId, companyId },
            }),
            this.prisma.attendanceRecord.count({
                where: { studentId, companyId, status: 'PRESENT' },
            }),
        ]);
        const [feeDemands, feePayments, ledgerBalance] = await Promise.all([
            this.prisma.feeDemand.aggregate({
                where: { studentId, companyId },
                _sum: { amount: true },
                _count: true,
            }),
            this.prisma.feePayment.aggregate({
                where: { studentId, companyId },
                _sum: { amount: true },
                _count: true,
            }),
            this.prisma.studentLedger.findFirst({
                where: { studentId, companyId },
                orderBy: { transactionDate: 'desc' },
            }),
        ]);
        const results = await this.prisma.result.findMany({
            where: { studentId, companyId },
            include: { exam: true },
            orderBy: { createdAt: 'desc' },
            take: 5,
        });
        const enrollments = await this.prisma.studentEnrollment.findMany({
            where: { studentId, isActive: true },
            include: { section: { include: { department: true } } },
        });
        const attendancePercentage = totalAttendance > 0 ? (presentDays / totalAttendance) * 100 : 0;
        const totalFeeAmount = feeDemands._sum.amount || 0;
        const totalPaidAmount = feePayments._sum.amount || 0;
        const outstandingFee = totalFeeAmount - totalPaidAmount;
        return {
            student: {
                id: student.id,
                name: `${student.user.firstName} ${student.user.lastName}`,
                email: student.user.email,
                registrationNo: student.registrationNo,
                admissionDate: student.admissionDate,
                avatar: student.user.avatar,
                currentSections: enrollments,
            },
            attendance: {
                percentage: Math.round(attendancePercentage * 100) / 100,
                presentDays,
                totalDays: totalAttendance,
                status: attendancePercentage >= 75 ? 'GOOD' : attendancePercentage >= 60 ? 'WARNING' : 'CRITICAL',
            },
            finance: {
                totalDemanded: totalFeeAmount,
                totalPaid: totalPaidAmount,
                outstanding: outstandingFee,
                paymentStatus: outstandingFee === 0 ? 'PAID' : outstandingFee > 0 ? 'PENDING' : 'OVERPAID',
                lastTransaction: ledgerBalance,
                demandCount: feeDemands._count || 0,
                paymentCount: feePayments._count || 0,
            },
            academics: {
                recentExams: results,
                averageScore: results.length > 0
                    ? results.reduce((sum, r) => sum + r.marksObtained, 0) / results.length
                    : 0,
            },
        };
    }
    async getStudentAttendanceStats(studentId, companyId) {
        await this.getStudent(studentId, companyId);
        const records = await this.prisma.attendanceRecord.groupBy({
            by: ['status'],
            where: { studentId, companyId },
            _count: true,
        });
        const byDate = await this.prisma.attendanceRecord.findMany({
            where: { studentId, companyId },
            orderBy: { recordedAt: 'desc' },
            take: 30,
        });
        return { summary: records, recent: byDate };
    }
    async getStudentFeeStatus(studentId, companyId) {
        await this.getStudent(studentId, companyId);
        const [demands, payments, ledger] = await Promise.all([
            this.prisma.feeDemand.findMany({
                where: { studentId, companyId },
                orderBy: { dueDate: 'desc' },
            }),
            this.prisma.feePayment.findMany({
                where: { studentId, companyId },
                orderBy: { paymentDate: 'desc' },
            }),
            this.prisma.studentLedger.findMany({
                where: { studentId, companyId },
                orderBy: { transactionDate: 'desc' },
            }),
        ]);
        return { demands, payments, ledger };
    }
};
exports.StudentsService = StudentsService;
exports.StudentsService = StudentsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        audit_service_1.AuditService,
        event_emitter_1.EventEmitter2])
], StudentsService);
//# sourceMappingURL=students.service.js.map