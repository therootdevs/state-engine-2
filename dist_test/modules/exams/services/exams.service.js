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
exports.ExamsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("@/common/database/prisma.service");
const uuid_1 = require("uuid");
let ExamsService = class ExamsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    normalizeAndValidateGrades(grades) {
        if (!Array.isArray(grades) || grades.length === 0) {
            throw new common_1.BadRequestException('At least one grade band is required');
        }
        const normalized = grades
            .map((g) => ({
            grade: String(g.grade || '').trim(),
            minPercentage: Number(g.minPercentage),
            maxPercentage: Number(g.maxPercentage),
            gradePoint: g.gradePoint == null ? null : Number(g.gradePoint),
            isPassing: g.isPassing ?? true,
        }))
            .sort((a, b) => b.maxPercentage - a.maxPercentage);
        for (const band of normalized) {
            if (!band.grade) {
                throw new common_1.BadRequestException('Grade label is required for each band');
            }
            if (Number.isNaN(band.minPercentage) ||
                Number.isNaN(band.maxPercentage) ||
                band.minPercentage < 0 ||
                band.maxPercentage > 100 ||
                band.minPercentage > band.maxPercentage) {
                throw new common_1.BadRequestException('Each grade band must define a valid 0-100 range');
            }
        }
        for (let i = 0; i < normalized.length - 1; i++) {
            const current = normalized[i];
            const next = normalized[i + 1];
            if (current.minPercentage <= next.maxPercentage) {
                throw new common_1.BadRequestException('Grade band ranges must not overlap');
            }
        }
        return normalized;
    }
    async resolveGradeDetails(schemeId, examTotalMarks, marksObtained) {
        if (!schemeId) {
            return {
                grade: undefined,
                gradePoint: undefined,
                gradingSchemeId: undefined,
                isPassedFromScheme: undefined,
            };
        }
        const scheme = await this.prisma.gradingScheme.findUnique({
            where: { id: schemeId },
        });
        if (!scheme || !scheme.isActive) {
            return {
                grade: undefined,
                gradePoint: undefined,
                gradingSchemeId: undefined,
                isPassedFromScheme: undefined,
            };
        }
        const percentage = examTotalMarks > 0 ? (marksObtained / examTotalMarks) * 100 : 0;
        const gradeBands = this.normalizeAndValidateGrades(scheme.grades);
        const selected = gradeBands.find((band) => percentage >= band.minPercentage && percentage <= band.maxPercentage);
        if (!selected) {
            return {
                grade: undefined,
                gradePoint: undefined,
                gradingSchemeId: scheme.id,
                isPassedFromScheme: undefined,
            };
        }
        return {
            grade: selected.grade,
            gradePoint: selected.gradePoint ?? undefined,
            gradingSchemeId: scheme.id,
            isPassedFromScheme: Boolean(selected.isPassing),
        };
    }
    async createGradingScheme(companyId, dto) {
        const grades = this.normalizeAndValidateGrades(dto.grades);
        const existing = await this.prisma.gradingScheme.findFirst({
            where: {
                companyId,
                name: dto.name,
            },
        });
        if (existing) {
            throw new common_1.ConflictException('Grading scheme name already exists');
        }
        return this.prisma.gradingScheme.create({
            data: {
                id: (0, uuid_1.v4)(),
                companyId,
                name: dto.name.trim(),
                isActive: dto.isActive ?? true,
                grades,
            },
        });
    }
    async listGradingSchemes(companyId) {
        return this.prisma.gradingScheme.findMany({
            where: { companyId },
            orderBy: [{ isActive: 'desc' }, { name: 'asc' }],
        });
    }
    async updateGradingScheme(schemeId, companyId, dto) {
        const existing = await this.prisma.gradingScheme.findUnique({
            where: { id: schemeId },
        });
        if (!existing || existing.companyId !== companyId) {
            throw new common_1.NotFoundException('Grading scheme not found');
        }
        if (dto.name && dto.name !== existing.name) {
            const duplicateName = await this.prisma.gradingScheme.findFirst({
                where: {
                    companyId,
                    name: dto.name,
                    id: { not: schemeId },
                },
            });
            if (duplicateName) {
                throw new common_1.ConflictException('Grading scheme name already exists');
            }
        }
        const nextGrades = dto.grades
            ? this.normalizeAndValidateGrades(dto.grades)
            : undefined;
        return this.prisma.gradingScheme.update({
            where: { id: schemeId },
            data: {
                name: dto.name?.trim(),
                isActive: dto.isActive,
                grades: nextGrades,
            },
        });
    }
    buildExamNoticePayload(params) {
        const sectionCodes = params.sections
            .map((s) => s.sectionCode)
            .filter(Boolean);
        const sectionLabel = sectionCodes.length > 0
            ? `Sections: ${sectionCodes.join(', ')}`
            : 'No section mapping found for this subject yet';
        return {
            title: `Exam Notice: ${params.examName}`,
            message: `${params.examName} (${params.examCode}) for ${params.subjectName} is scheduled on ${params.examDate.toLocaleString('en-GB')} for ${params.duration} minutes. ${sectionLabel}`,
            metadata: JSON.stringify({
                examId: params.examId,
                code: params.examCode,
                subjectId: params.subjectId,
                type: params.type,
                scheduledSections: params.sections,
            }),
        };
    }
    async publishExamNotice(companyId, payload) {
        const recipients = await this.prisma.user.findMany({
            where: {
                companyId,
                isActive: true,
            },
            select: { id: true },
        });
        if (recipients.length === 0) {
            return 0;
        }
        await this.prisma.notification.createMany({
            data: recipients.map((user) => ({
                id: (0, uuid_1.v4)(),
                companyId,
                userId: user.id,
                type: 'GENERAL',
                title: payload.title,
                message: payload.message,
                metadata: payload.metadata,
            })),
        });
        return recipients.length;
    }
    async createExam(companyId, createExamDto) {
        const subject = await this.prisma.subject.findUnique({
            where: { id: createExamDto.subjectId },
        });
        if (!subject || subject.companyId !== companyId) {
            throw new common_1.NotFoundException('Subject not found');
        }
        const existingCode = await this.prisma.exam.findFirst({
            where: { companyId, code: createExamDto.code },
        });
        if (existingCode) {
            throw new common_1.ConflictException('Exam code already exists');
        }
        if (createExamDto.gradingSchemeId) {
            const scheme = await this.prisma.gradingScheme.findUnique({
                where: { id: createExamDto.gradingSchemeId },
            });
            if (!scheme || scheme.companyId !== companyId || !scheme.isActive) {
                throw new common_1.NotFoundException('Grading scheme not found');
            }
        }
        const examDate = new Date(createExamDto.examDate);
        const examEnd = new Date(examDate.getTime() + createExamDto.duration * 60 * 1000);
        const sections = await this.prisma.sectionSubject.findMany({
            where: {
                companyId,
                subjectId: createExamDto.subjectId,
                section: {
                    isActive: true,
                },
            },
            include: {
                section: true,
            },
        });
        const exam = await this.prisma.$transaction(async (tx) => {
            const createdExam = await tx.exam.create({
                data: {
                    id: (0, uuid_1.v4)(),
                    companyId,
                    name: createExamDto.name,
                    code: createExamDto.code,
                    subjectId: createExamDto.subjectId,
                    type: createExamDto.type,
                    totalMarks: createExamDto.totalMarks,
                    passingMarks: createExamDto.passingMarks,
                    gradingSchemeId: createExamDto.gradingSchemeId,
                    examDate,
                    duration: createExamDto.duration,
                },
            });
            if (sections.length > 0) {
                await tx.examTimetable.createMany({
                    data: sections.map((s) => ({
                        id: (0, uuid_1.v4)(),
                        examId: createdExam.id,
                        sectionId: s.sectionId,
                        companyId,
                        scheduledAt: examDate,
                        endsAt: examEnd,
                        noticeCreated: true,
                    })),
                });
            }
            return tx.exam.findUnique({
                where: { id: createdExam.id },
                include: {
                    subject: true,
                    examTimetables: {
                        include: {
                            section: true,
                        },
                        orderBy: {
                            section: {
                                sectionCode: 'asc',
                            },
                        },
                    },
                },
            });
        });
        const sectionsPayload = sections.map((s) => ({
            sectionId: s.sectionId,
            sectionCode: s.section.sectionCode,
            sectionName: s.section.name,
        }));
        const noticePayload = this.buildExamNoticePayload({
            examName: createExamDto.name,
            examCode: createExamDto.code,
            subjectName: subject.name,
            examDate,
            duration: createExamDto.duration,
            type: createExamDto.type,
            subjectId: createExamDto.subjectId,
            examId: exam?.id || '',
            sections: sectionsPayload,
        });
        const noticesCreated = await this.publishExamNotice(companyId, noticePayload);
        return {
            ...exam,
            autoGenerated: {
                timetableRows: sections.length,
                noticesCreated,
            },
        };
    }
    async getExam(examId, companyId) {
        const exam = await this.prisma.exam.findUnique({
            where: { id: examId },
            include: {
                subject: true,
                results: true,
                examTimetables: {
                    include: {
                        section: true,
                    },
                    orderBy: {
                        section: {
                            sectionCode: 'asc',
                        },
                    },
                },
            },
        });
        if (!exam || exam.companyId !== companyId) {
            throw new common_1.NotFoundException('Exam not found');
        }
        return exam;
    }
    async getExamsForCompany(companyId, skip = 0, take = 10) {
        return this.prisma.exam.findMany({
            where: { companyId },
            include: {
                subject: true,
                examTimetables: {
                    include: {
                        section: true,
                    },
                },
            },
            skip,
            take,
            orderBy: { examDate: 'desc' },
        });
    }
    async getExamTimetable(examId, companyId) {
        const exam = await this.getExam(examId, companyId);
        return {
            examId: exam.id,
            examName: exam.name,
            examCode: exam.code,
            subject: exam.subject,
            examDate: exam.examDate,
            duration: exam.duration,
            timetable: exam.examTimetables || [],
        };
    }
    async republishExamNotice(examId, companyId) {
        const exam = await this.getExam(examId, companyId);
        const sectionsPayload = (exam.examTimetables || []).map((row) => ({
            sectionId: row.sectionId,
            sectionCode: row.section?.sectionCode || row.sectionId,
            sectionName: row.section?.name || row.sectionId,
        }));
        const noticePayload = this.buildExamNoticePayload({
            examName: exam.name,
            examCode: exam.code,
            subjectName: exam.subject?.name || exam.subjectId,
            examDate: exam.examDate,
            duration: exam.duration,
            type: exam.type,
            subjectId: exam.subjectId,
            examId: exam.id,
            sections: sectionsPayload,
        });
        const recipients = await this.publishExamNotice(companyId, noticePayload);
        return {
            examId,
            recipients,
            message: `Notice republished to ${recipients} user(s)`,
        };
    }
    async getExamsCountForCompany(companyId) {
        return this.prisma.exam.count({
            where: { companyId },
        });
    }
    async getExamsBySubject(subjectId, companyId) {
        const subject = await this.prisma.subject.findUnique({
            where: { id: subjectId },
        });
        if (!subject || subject.companyId !== companyId) {
            throw new common_1.NotFoundException('Subject not found');
        }
        return this.prisma.exam.findMany({
            where: { subjectId, companyId },
            orderBy: { examDate: 'desc' },
        });
    }
    async updateExam(examId, companyId, updateExamDto) {
        await this.getExam(examId, companyId);
        if (updateExamDto.gradingSchemeId) {
            const scheme = await this.prisma.gradingScheme.findUnique({
                where: { id: updateExamDto.gradingSchemeId },
            });
            if (!scheme || scheme.companyId !== companyId || !scheme.isActive) {
                throw new common_1.NotFoundException('Grading scheme not found');
            }
        }
        return this.prisma.exam.update({
            where: { id: examId },
            data: {
                ...updateExamDto,
                examDate: updateExamDto.examDate
                    ? new Date(updateExamDto.examDate)
                    : undefined,
            },
            include: {
                subject: true,
            },
        });
    }
    async deleteExam(examId, companyId) {
        await this.getExam(examId, companyId);
        return this.prisma.exam.delete({
            where: { id: examId },
        });
    }
    async createResult(companyId, createResultDto) {
        const student = await this.prisma.studentProfile.findUnique({
            where: { id: createResultDto.studentId },
        });
        if (!student || student.companyId !== companyId) {
            throw new common_1.NotFoundException('Student not found');
        }
        const exam = await this.getExam(createResultDto.examId, companyId);
        if (createResultDto.marksObtained > exam.totalMarks) {
            throw new common_1.BadRequestException('Marks obtained cannot exceed total marks');
        }
        const existingResult = await this.prisma.result.findUnique({
            where: {
                studentId_examId: {
                    studentId: createResultDto.studentId,
                    examId: createResultDto.examId,
                },
            },
        });
        if (existingResult) {
            throw new common_1.ConflictException('Result already exists for this exam');
        }
        const examGradingSchemeId = exam['gradingSchemeId'];
        const schemeIdToUse = createResultDto.gradingSchemeId || examGradingSchemeId;
        const gradeDetails = await this.resolveGradeDetails(schemeIdToUse, exam.totalMarks, createResultDto.marksObtained);
        const isPassed = gradeDetails.isPassedFromScheme ??
            createResultDto.marksObtained >= exam.passingMarks;
        return this.prisma.result.create({
            data: {
                id: (0, uuid_1.v4)(),
                companyId,
                studentId: createResultDto.studentId,
                examId: createResultDto.examId,
                marksObtained: createResultDto.marksObtained,
                isPassed,
                grade: gradeDetails.grade ?? createResultDto.grade,
                gradePoint: gradeDetails.gradePoint,
                gradingSchemeId: gradeDetails.gradingSchemeId,
                remarks: createResultDto.remarks,
            },
            include: {
                studentProfile: {
                    include: {
                        user: true,
                    },
                },
                exam: {
                    include: {
                        subject: true,
                    },
                },
            },
        });
    }
    async getResult(resultId, companyId) {
        const result = await this.prisma.result.findUnique({
            where: { id: resultId },
            include: {
                studentProfile: {
                    include: {
                        user: true,
                    },
                },
                exam: {
                    include: {
                        subject: true,
                    },
                },
            },
        });
        if (!result || result.companyId !== companyId) {
            throw new common_1.NotFoundException('Result not found');
        }
        return result;
    }
    async getResultsByStudent(studentId, companyId) {
        const student = await this.prisma.studentProfile.findUnique({
            where: { id: studentId },
        });
        if (!student || student.companyId !== companyId) {
            throw new common_1.NotFoundException('Student not found');
        }
        return this.prisma.result.findMany({
            where: { studentId, companyId },
            include: {
                exam: {
                    include: {
                        subject: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async getResultsByExam(examId, companyId) {
        await this.getExam(examId, companyId);
        return this.prisma.result.findMany({
            where: { examId, companyId },
            include: {
                studentProfile: {
                    include: {
                        user: true,
                    },
                },
            },
            orderBy: { marksObtained: 'desc' },
        });
    }
    async getResultsForCompany(companyId, skip = 0, take = 10) {
        return this.prisma.result.findMany({
            where: { companyId },
            include: {
                studentProfile: {
                    include: {
                        user: true,
                    },
                },
                exam: {
                    include: {
                        subject: true,
                    },
                },
            },
            skip,
            take,
            orderBy: { createdAt: 'desc' },
        });
    }
    async updateResult(resultId, companyId, updateResultDto) {
        const result = await this.getResult(resultId, companyId);
        const exam = await this.getExam(result.examId, companyId);
        const marksToUse = updateResultDto.marksObtained === undefined
            ? result.marksObtained
            : updateResultDto.marksObtained;
        if (marksToUse > exam.totalMarks) {
            throw new common_1.BadRequestException('Marks obtained cannot exceed total marks');
        }
        const resultGradingSchemeId = result['gradingSchemeId'];
        const examGradingSchemeId = exam['gradingSchemeId'];
        const schemeIdToUse = updateResultDto.gradingSchemeId ||
            resultGradingSchemeId ||
            examGradingSchemeId;
        const gradeDetails = await this.resolveGradeDetails(schemeIdToUse, exam.totalMarks, marksToUse);
        const isPassed = gradeDetails.isPassedFromScheme ?? marksToUse >= exam.passingMarks;
        return this.prisma.result.update({
            where: { id: resultId },
            data: {
                marksObtained: updateResultDto.marksObtained,
                remarks: updateResultDto.remarks,
                isPassed,
                grade: gradeDetails.grade ?? updateResultDto.grade,
                gradePoint: gradeDetails.gradePoint,
                gradingSchemeId: gradeDetails.gradingSchemeId,
            },
            include: {
                studentProfile: true,
                exam: true,
            },
        });
    }
    async deleteResult(resultId, companyId) {
        await this.getResult(resultId, companyId);
        return this.prisma.result.delete({
            where: { id: resultId },
        });
    }
    async getExamStatistics(examId, companyId) {
        const exam = await this.getExam(examId, companyId);
        const results = await this.getResultsByExam(examId, companyId);
        const totalAttempted = results.length;
        const totalPassed = results.filter((r) => r.isPassed).length;
        const totalFailed = totalAttempted - totalPassed;
        const passPercentage = totalAttempted > 0
            ? ((totalPassed / totalAttempted) * 100).toFixed(2)
            : '0.00';
        const averageMarks = totalAttempted > 0
            ? (results.reduce((sum, r) => sum + r.marksObtained, 0) /
                totalAttempted).toFixed(2)
            : '0.00';
        const highestMarks = Math.max(...results.map((r) => r.marksObtained), 0);
        const lowestMarks = Math.min(...results.map((r) => r.marksObtained), 0);
        return {
            exam,
            statistics: {
                totalAttempted,
                totalPassed,
                totalFailed,
                passPercentage,
                averageMarks,
                highestMarks,
                lowestMarks,
            },
        };
    }
};
exports.ExamsService = ExamsService;
exports.ExamsService = ExamsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ExamsService);
//# sourceMappingURL=exams.service.js.map