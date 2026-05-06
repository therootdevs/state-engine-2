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
exports.AcademicsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("@/common/database/prisma.service");
const audit_service_1 = require("@/common/services/audit.service");
const uuid_1 = require("uuid");
let AcademicsService = class AcademicsService {
    constructor(prisma, audit) {
        this.prisma = prisma;
        this.audit = audit;
    }
    async createAcademicYear(companyId, dto) {
        const existing = await this.prisma.academicYear.findFirst({
            where: {
                companyId,
                name: dto.name,
            },
        });
        if (existing) {
            throw new common_1.ConflictException('Academic year name already exists');
        }
        if (dto.isActive) {
            await this.prisma.academicYear.updateMany({
                where: { companyId, isActive: true },
                data: { isActive: false },
            });
        }
        return this.prisma.academicYear.create({
            data: {
                id: (0, uuid_1.v4)(),
                companyId,
                name: dto.name,
                startDate: new Date(dto.startDate),
                endDate: new Date(dto.endDate),
                isActive: dto.isActive ?? false,
            },
        });
    }
    async listAcademicYears(companyId) {
        return this.prisma.academicYear.findMany({
            where: { companyId },
            orderBy: { startDate: 'desc' },
        });
    }
    async updateAcademicYear(academicYearId, companyId, dto) {
        const academicYear = await this.prisma.academicYear.findUnique({
            where: { id: academicYearId },
        });
        if (!academicYear || academicYear.companyId !== companyId) {
            throw new common_1.NotFoundException('Academic year not found');
        }
        if (dto.isActive) {
            await this.prisma.academicYear.updateMany({
                where: {
                    companyId,
                    id: { not: academicYearId },
                    isActive: true,
                },
                data: { isActive: false },
            });
        }
        return this.prisma.academicYear.update({
            where: { id: academicYearId },
            data: {
                name: dto.name,
                startDate: dto.startDate ? new Date(dto.startDate) : undefined,
                endDate: dto.endDate ? new Date(dto.endDate) : undefined,
                isActive: dto.isActive,
            },
        });
    }
    async createSemester(companyId, dto) {
        const academicYear = await this.prisma.academicYear.findUnique({
            where: { id: dto.academicYearId },
        });
        if (!academicYear || academicYear.companyId !== companyId) {
            throw new common_1.NotFoundException('Academic year not found');
        }
        const existing = await this.prisma.semester.findFirst({
            where: {
                companyId,
                academicYearId: dto.academicYearId,
                number: dto.number,
            },
        });
        if (existing) {
            throw new common_1.ConflictException('Semester number already exists for this academic year');
        }
        if (dto.isActive) {
            await this.prisma.semester.updateMany({
                where: {
                    companyId,
                    academicYearId: dto.academicYearId,
                    isActive: true,
                },
                data: { isActive: false },
            });
        }
        return this.prisma.semester.create({
            data: {
                id: (0, uuid_1.v4)(),
                companyId,
                academicYearId: dto.academicYearId,
                number: dto.number,
                name: dto.name,
                startDate: new Date(dto.startDate),
                endDate: new Date(dto.endDate),
                isActive: dto.isActive ?? false,
            },
            include: {
                academicYear: true,
            },
        });
    }
    async listSemesters(companyId, academicYearId) {
        return this.prisma.semester.findMany({
            where: {
                companyId,
                academicYearId: academicYearId || undefined,
            },
            include: {
                academicYear: true,
            },
            orderBy: [{ academicYear: { startDate: 'desc' } }, { number: 'asc' }],
        });
    }
    async updateSemester(semesterId, companyId, dto) {
        const semester = await this.prisma.semester.findUnique({
            where: { id: semesterId },
        });
        if (!semester || semester.companyId !== companyId) {
            throw new common_1.NotFoundException('Semester not found');
        }
        if (dto.isActive) {
            await this.prisma.semester.updateMany({
                where: {
                    companyId,
                    academicYearId: semester.academicYearId,
                    id: { not: semesterId },
                    isActive: true,
                },
                data: { isActive: false },
            });
        }
        return this.prisma.semester.update({
            where: { id: semesterId },
            data: {
                name: dto.name,
                startDate: dto.startDate ? new Date(dto.startDate) : undefined,
                endDate: dto.endDate ? new Date(dto.endDate) : undefined,
                isActive: dto.isActive,
            },
            include: {
                academicYear: true,
            },
        });
    }
    async createSubject(companyId, createSubjectDto) {
        const existingCode = await this.prisma.subject.findFirst({
            where: {
                companyId,
                code: createSubjectDto.code,
            },
        });
        if (existingCode) {
            throw new common_1.ConflictException('Subject code already exists');
        }
        return this.prisma.subject.create({
            data: {
                id: (0, uuid_1.v4)(),
                companyId,
                ...createSubjectDto,
            },
        });
    }
    async getSubject(subjectId, companyId) {
        const subject = await this.prisma.subject.findUnique({
            where: { id: subjectId },
        });
        if (!subject ||
            subject.companyId !== companyId ||
            !subject.isActive) {
            throw new common_1.NotFoundException('Subject not found');
        }
        return subject;
    }
    async getSubjectsForCompany(companyId, skip = 0, take = 10) {
        return this.prisma.subject.findMany({
            where: { companyId, isActive: true },
            skip,
            take,
            orderBy: { createdAt: 'desc' },
        });
    }
    async getSubjectsCountForCompany(companyId) {
        return this.prisma.subject.count({
            where: { companyId, isActive: true },
        });
    }
    async updateSubject(subjectId, companyId, updateSubjectDto) {
        await this.getSubject(subjectId, companyId);
        return this.prisma.subject.update({
            where: { id: subjectId },
            data: updateSubjectDto,
        });
    }
    async deleteSubject(subjectId, companyId, userId) {
        const subject = await this.getSubject(subjectId, companyId);
        const timetableCount = await this.prisma.timetableSlot.count({
            where: { subjectId },
        });
        if (timetableCount > 0) {
            throw new common_1.ConflictException(`Cannot delete subject "${subject.name}": Used in ${timetableCount} timetable slot(s)`);
        }
        const curriculumCount = await this.prisma.curriculumItem.count({
            where: { subjectId },
        });
        if (curriculumCount > 0) {
            throw new common_1.ConflictException(`Cannot delete subject "${subject.name}": Part of ${curriculumCount} curriculum(s)`);
        }
        const examCount = await this.prisma.exam.count({
            where: { subjectId },
        });
        if (examCount > 0) {
            throw new common_1.ConflictException(`Cannot delete subject "${subject.name}": ${examCount} exam(s) exist`);
        }
        const result = await this.prisma.subject.update({
            where: { id: subjectId },
            data: {
                isActive: false,
                deletedAt: new Date(),
                deletionReason: 'Subject deletion by admin',
            },
        });
        await this.audit.log({
            userId,
            companyId,
            action: 'DELETE_SUBJECT',
            entity: 'Subject',
            entityId: subjectId,
            oldValues: subject,
            newValues: result,
        });
        return result;
    }
    async createCurriculum(companyId, createCurriculumDto) {
        const existingCode = await this.prisma.curriculum.findFirst({
            where: {
                companyId,
                code: createCurriculumDto.code,
            },
        });
        if (existingCode) {
            throw new common_1.ConflictException('Curriculum code already exists');
        }
        return this.prisma.curriculum.create({
            data: {
                id: (0, uuid_1.v4)(),
                companyId,
                ...createCurriculumDto,
            },
            include: {
                items: {
                    include: {
                        subject: true,
                    },
                },
            },
        });
    }
    async getCurriculum(curriculumId, companyId) {
        const curriculum = await this.prisma.curriculum.findUnique({
            where: { id: curriculumId },
            include: {
                items: {
                    include: {
                        subject: true,
                    },
                },
            },
        });
        if (!curriculum || curriculum.companyId !== companyId) {
            throw new common_1.NotFoundException('Curriculum not found');
        }
        return curriculum;
    }
    async getCurriculumsForCompany(companyId, skip = 0, take = 10) {
        return this.prisma.curriculum.findMany({
            where: { companyId },
            include: {
                items: {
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
    async getCurriculumsCountForCompany(companyId) {
        return this.prisma.curriculum.count({
            where: { companyId },
        });
    }
    async updateCurriculum(curriculumId, companyId, updateCurriculumDto) {
        await this.getCurriculum(curriculumId, companyId);
        return this.prisma.curriculum.update({
            where: { id: curriculumId },
            data: updateCurriculumDto,
            include: {
                items: {
                    include: {
                        subject: true,
                    },
                },
            },
        });
    }
    async addCurriculumItem(curriculumId, companyId, addCurriculumItemDto) {
        await this.getCurriculum(curriculumId, companyId);
        await this.getSubject(addCurriculumItemDto.subjectId, companyId);
        const existingItem = await this.prisma.curriculumItem.findFirst({
            where: {
                curriculumId,
                subjectId: addCurriculumItemDto.subjectId,
            },
        });
        if (existingItem) {
            throw new common_1.ConflictException('Subject already in this curriculum');
        }
        return this.prisma.curriculumItem.create({
            data: {
                id: (0, uuid_1.v4)(),
                curriculumId,
                ...addCurriculumItemDto,
            },
            include: {
                subject: true,
            },
        });
    }
    async deleteCurriculum(curriculumId, companyId) {
        await this.getCurriculum(curriculumId, companyId);
        return this.prisma.curriculum.delete({
            where: { id: curriculumId },
        });
    }
    async createSection(companyId, createSectionDto) {
        const existingCode = await this.prisma.section.findFirst({
            where: {
                companyId,
                sectionCode: createSectionDto.sectionCode,
            },
        });
        if (existingCode) {
            throw new common_1.ConflictException('Section code already exists');
        }
        const department = await this.prisma.department.findUnique({
            where: { id: createSectionDto.departmentId },
        });
        if (!department || department.companyId !== companyId) {
            throw new common_1.NotFoundException('Department not found');
        }
        return this.prisma.section.create({
            data: {
                id: (0, uuid_1.v4)(),
                companyId,
                ...createSectionDto,
            },
            include: {
                branch: true,
                department: true,
            },
        });
    }
    async getSection(sectionId, companyId) {
        const section = await this.prisma.section.findUnique({
            where: { id: sectionId },
            include: {
                sectionSubjects: true,
                enrollments: true,
                timetables: true,
            },
        });
        if (!section ||
            section.companyId !== companyId ||
            !section.isActive) {
            throw new common_1.NotFoundException('Section not found');
        }
        return section;
    }
    async getSectionsForCompany(companyId, skip = 0, take = 10) {
        return this.prisma.section.findMany({
            where: { companyId, isActive: true },
            include: {
                sectionSubjects: true,
                branch: true,
                department: true,
                enrollments: true,
            },
            skip,
            take,
            orderBy: { createdAt: 'desc' },
        });
    }
    async getSectionsCountForCompany(companyId) {
        return this.prisma.section.count({
            where: { companyId, isActive: true },
        });
    }
    async updateSection(sectionId, companyId, updateSectionDto) {
        await this.getSection(sectionId, companyId);
        return this.prisma.section.update({
            where: { id: sectionId },
            data: updateSectionDto,
            include: {
                branch: true,
                department: true,
            },
        });
    }
    async getSectionSubjects(sectionId, companyId) {
        await this.getSection(sectionId, companyId);
        const links = await this.prisma.sectionSubject.findMany({
            where: {
                sectionId,
                companyId,
            },
            include: {
                subject: true,
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
        return links.map((link) => link.subject);
    }
    async assignSubjectsToSection(sectionId, companyId, assignSectionSubjectsDto) {
        await this.getSection(sectionId, companyId);
        const subjectIds = assignSectionSubjectsDto.subjectIds || [];
        if (subjectIds.length > 0) {
            const validSubjects = await this.prisma.subject.findMany({
                where: {
                    id: { in: subjectIds },
                    companyId,
                    isActive: true,
                },
                select: { id: true },
            });
            if (validSubjects.length !== subjectIds.length) {
                throw new common_1.BadRequestException('One or more subjects are invalid for this company');
            }
        }
        await this.prisma.$transaction(async (tx) => {
            await tx.sectionSubject.deleteMany({
                where: {
                    sectionId,
                    companyId,
                },
            });
            if (subjectIds.length > 0) {
                await tx.sectionSubject.createMany({
                    data: subjectIds.map((subjectId) => ({
                        id: (0, uuid_1.v4)(),
                        sectionId,
                        subjectId,
                        companyId,
                    })),
                });
            }
        });
        return this.getSectionSubjects(sectionId, companyId);
    }
    async deleteSection(sectionId, companyId, userId) {
        const section = await this.getSection(sectionId, companyId);
        const enrollmentCount = await this.prisma.studentEnrollment.count({
            where: {
                sectionId,
                studentProfile: { isActive: true },
            },
        });
        if (enrollmentCount > 0) {
            throw new common_1.ConflictException(`Cannot delete section "${section.name}": ${enrollmentCount} active student enrollment(s) exist`);
        }
        const timetableCount = await this.prisma.timetable.count({
            where: { sectionId },
        });
        if (timetableCount > 0) {
            throw new common_1.ConflictException(`Cannot delete section "${section.name}": ${timetableCount} timetable(s) exist`);
        }
        const result = await this.prisma.section.update({
            where: { id: sectionId },
            data: {
                isActive: false,
                deletedAt: new Date(),
                deletionReason: 'Section deletion by admin',
            },
        });
        await this.audit.log({
            userId,
            companyId,
            action: 'DELETE_SECTION',
            entity: 'Section',
            entityId: sectionId,
            oldValues: section,
            newValues: result,
        });
        return result;
    }
    async createDepartment(companyId, branchId, userId, createDepartmentDto) {
        const branch = await this.prisma.branch.findUnique({
            where: { id: branchId },
        });
        if (!branch || branch.companyId !== companyId) {
            throw new common_1.NotFoundException('Branch not found');
        }
        const existingCode = await this.prisma.department.findFirst({
            where: {
                companyId,
                code: createDepartmentDto.code,
            },
        });
        if (existingCode) {
            throw new common_1.ConflictException('Department code already exists for this company');
        }
        const department = await this.prisma.department.create({
            data: {
                id: (0, uuid_1.v4)(),
                companyId,
                branchId,
                name: createDepartmentDto.name,
                code: createDepartmentDto.code,
                head: createDepartmentDto.head,
            },
            include: {
                branch: true,
            },
        });
        await this.audit.log({
            userId,
            companyId,
            action: 'CREATE_DEPARTMENT',
            entity: 'Department',
            entityId: department.id,
            newValues: department,
        });
        return department;
    }
    async updateDepartment(departmentId, companyId, userId, updateDepartmentDto) {
        const department = await this.getDepartment(departmentId, companyId);
        if (updateDepartmentDto.code &&
            updateDepartmentDto.code !== department.code) {
            const existingCode = await this.prisma.department.findFirst({
                where: {
                    companyId,
                    code: updateDepartmentDto.code,
                },
            });
            if (existingCode) {
                throw new common_1.ConflictException('Department code already exists for this company');
            }
        }
        const result = await this.prisma.department.update({
            where: { id: departmentId },
            data: updateDepartmentDto,
            include: {
                branch: true,
            },
        });
        await this.audit.log({
            userId,
            companyId,
            action: 'UPDATE_DEPARTMENT',
            entity: 'Department',
            entityId: departmentId,
            oldValues: department,
            newValues: result,
        });
        return result;
    }
    async deleteDepartment(departmentId, companyId, userId) {
        const department = await this.getDepartment(departmentId, companyId);
        const sectionCount = await this.prisma.section.count({
            where: {
                departmentId,
                isActive: true,
            },
        });
        if (sectionCount > 0) {
            throw new common_1.ConflictException(`Cannot delete department "${department.name}": ${sectionCount} active section(s) exist`);
        }
        const result = await this.prisma.department.update({
            where: { id: departmentId },
            data: {
                isActive: false,
                deletedAt: new Date(),
                deletionReason: 'Department deletion by admin',
            },
        });
        await this.audit.log({
            userId,
            companyId,
            action: 'DELETE_DEPARTMENT',
            entity: 'Department',
            entityId: departmentId,
            oldValues: department,
            newValues: result,
        });
        return result;
    }
    async getDepartment(departmentId, companyId) {
        const department = await this.prisma.department.findUnique({
            where: { id: departmentId },
            include: {
                branch: true,
                sections: { where: { isActive: true } },
            },
        });
        if (!department ||
            department.companyId !== companyId ||
            !department.isActive) {
            throw new common_1.NotFoundException('Department not found');
        }
        return department;
    }
    async getDepartmentsForCompany(companyId, skip = 0, take = 10) {
        return this.prisma.department.findMany({
            where: { companyId, isActive: true },
            include: {
                branch: true,
                sections: { where: { isActive: true } },
            },
            skip,
            take,
            orderBy: { createdAt: 'desc' },
        });
    }
    async getDepartmentsCountForCompany(companyId) {
        return this.prisma.department.count({
            where: { companyId, isActive: true },
        });
    }
    async createBranch(companyId, userId, createBranchDto) {
        const existingCode = await this.prisma.branch.findFirst({
            where: {
                companyId,
                code: createBranchDto.code,
            },
        });
        if (existingCode) {
            throw new common_1.ConflictException('Branch code already exists for this company');
        }
        const branch = await this.prisma.branch.create({
            data: {
                id: (0, uuid_1.v4)(),
                companyId,
                name: createBranchDto.name,
                code: createBranchDto.code,
                address: createBranchDto.address,
                phone: createBranchDto.phone,
                email: createBranchDto.email,
            },
        });
        await this.audit.log({
            userId,
            companyId,
            action: 'CREATE_BRANCH',
            entity: 'Branch',
            entityId: branch.id,
            newValues: branch,
        });
        return branch;
    }
    async getBranch(branchId, companyId) {
        const branch = await this.prisma.branch.findUnique({
            where: { id: branchId },
            include: {
                departments: { where: { isActive: true } },
                sections: { where: { isActive: true } },
            },
        });
        if (!branch || branch.companyId !== companyId) {
            throw new common_1.NotFoundException('Branch not found');
        }
        return branch;
    }
    async getBranchesForCompany(companyId, skip = 0, take = 10) {
        return this.prisma.branch.findMany({
            where: { companyId },
            include: {
                departments: { where: { isActive: true } },
            },
            skip,
            take,
            orderBy: { createdAt: 'desc' },
        });
    }
    async getBranchesCountForCompany(companyId) {
        return this.prisma.branch.count({
            where: { companyId },
        });
    }
    async updateBranch(branchId, companyId, userId, updateBranchDto) {
        const branch = await this.getBranch(branchId, companyId);
        if (updateBranchDto.code && updateBranchDto.code !== branch.code) {
            const existingCode = await this.prisma.branch.findFirst({
                where: {
                    companyId,
                    code: updateBranchDto.code,
                },
            });
            if (existingCode) {
                throw new common_1.ConflictException('Branch code already exists for this company');
            }
        }
        const result = await this.prisma.branch.update({
            where: { id: branchId },
            data: updateBranchDto,
            include: {
                departments: { where: { isActive: true } },
            },
        });
        await this.audit.log({
            userId,
            companyId,
            action: 'UPDATE_BRANCH',
            entity: 'Branch',
            entityId: branchId,
            oldValues: branch,
            newValues: result,
        });
        return result;
    }
    async deleteBranch(branchId, companyId, userId) {
        const branch = await this.getBranch(branchId, companyId);
        const departmentCount = await this.prisma.department.count({
            where: {
                branchId,
                isActive: true,
            },
        });
        if (departmentCount > 0) {
            throw new common_1.ConflictException(`Cannot delete branch "${branch.name}": ${departmentCount} active department(s) exist`);
        }
        const result = await this.prisma.branch.delete({
            where: { id: branchId },
        });
        await this.audit.log({
            userId,
            companyId,
            action: 'DELETE_BRANCH',
            entity: 'Branch',
            entityId: branchId,
            oldValues: branch,
        });
        return result;
    }
    async createAcademicSession(companyId, dto, userId) {
        const existing = await this.prisma.academicSession.findFirst({
            where: {
                companyId,
                code: dto.code,
            },
        });
        if (existing) {
            throw new common_1.ConflictException('Academic session code already exists');
        }
        if (dto.academicYearId) {
            const academicYear = await this.prisma.academicYear.findUnique({
                where: { id: dto.academicYearId },
            });
            if (!academicYear || academicYear.companyId !== companyId) {
                throw new common_1.NotFoundException('Academic year not found');
            }
        }
        if (dto.semesterId) {
            const semester = await this.prisma.semester.findUnique({
                where: { id: dto.semesterId },
            });
            if (!semester || semester.companyId !== companyId) {
                throw new common_1.NotFoundException('Semester not found');
            }
            if (dto.academicYearId &&
                semester.academicYearId !== dto.academicYearId) {
                throw new common_1.ConflictException('Semester does not belong to the selected academic year');
            }
        }
        const session = await this.prisma.academicSession.create({
            data: {
                id: (0, uuid_1.v4)(),
                companyId,
                academicYearId: dto.academicYearId,
                semesterId: dto.semesterId,
                name: dto.name,
                code: dto.code,
                startDate: new Date(dto.startDate),
                endDate: new Date(dto.endDate),
                status: 'DRAFT',
            },
        });
        await this.audit.log({
            userId,
            companyId,
            action: 'CREATE_ACADEMIC_SESSION',
            entity: 'AcademicSession',
            entityId: session.id,
            newValues: session,
        });
        return session;
    }
    async listAcademicSessions(companyId) {
        return this.prisma.academicSession.findMany({
            where: { companyId },
            include: {
                academicYear: true,
                semester: true,
            },
            orderBy: { startDate: 'desc' },
        });
    }
    async updateAcademicSessionLocks(sessionId, companyId, dto, userId) {
        const session = await this.prisma.academicSession.findUnique({
            where: { id: sessionId },
        });
        if (!session || session.companyId !== companyId) {
            throw new common_1.NotFoundException('Academic session not found');
        }
        if (dto.status === 'ACTIVE') {
            await this.prisma.academicSession.updateMany({
                where: {
                    companyId,
                    id: { not: sessionId },
                    status: 'ACTIVE',
                },
                data: {
                    status: 'ARCHIVED',
                },
            });
        }
        const updated = await this.prisma.academicSession.update({
            where: { id: sessionId },
            data: {
                isFinanceLocked: dto.isFinanceLocked,
                isAttendanceLocked: dto.isAttendanceLocked,
                isExamLocked: dto.isExamLocked,
                status: dto.status,
            },
        });
        await this.audit.log({
            userId,
            companyId,
            action: 'UPDATE_ACADEMIC_SESSION_LOCKS',
            entity: 'AcademicSession',
            entityId: sessionId,
            oldValues: session,
            newValues: updated,
        });
        return updated;
    }
    async createFacultyMaster(companyId, dto, userId) {
        if (dto.employeeProfileId) {
            const employee = await this.prisma.employeeProfile.findUnique({
                where: { id: dto.employeeProfileId },
            });
            if (!employee || employee.companyId !== companyId || !employee.isActive) {
                throw new common_1.NotFoundException('Employee profile not found');
            }
            const existingLink = await this.prisma.facultyMaster.findFirst({
                where: {
                    companyId,
                    employeeProfileId: dto.employeeProfileId,
                },
            });
            if (existingLink) {
                throw new common_1.ConflictException('Faculty profile already exists for this employee');
            }
        }
        if (dto.departmentId) {
            const department = await this.prisma.department.findUnique({
                where: { id: dto.departmentId },
            });
            if (!department || department.companyId !== companyId) {
                throw new common_1.NotFoundException('Department not found');
            }
        }
        const faculty = await this.prisma.facultyMaster.create({
            data: {
                id: (0, uuid_1.v4)(),
                companyId,
                code: dto.code.trim().toUpperCase(),
                name: dto.name,
                employeeProfileId: dto.employeeProfileId,
                departmentId: dto.departmentId,
            },
        });
        await this.audit.log({
            userId,
            companyId,
            action: 'CREATE_FACULTY_MASTER',
            entity: 'FacultyMaster',
            entityId: faculty.id,
            newValues: faculty,
        });
        return faculty;
    }
    async listFacultyMaster(companyId) {
        return this.prisma.facultyMaster.findMany({
            where: { companyId },
            include: {
                employeeProfile: {
                    include: {
                        user: true,
                    },
                },
                department: true,
            },
            orderBy: { name: 'asc' },
        });
    }
    async createRoomMaster(companyId, dto, userId) {
        const room = await this.prisma.roomMaster.create({
            data: {
                id: (0, uuid_1.v4)(),
                companyId,
                code: dto.code.trim().toUpperCase(),
                name: dto.name,
                building: dto.building,
                floor: dto.floor,
                capacity: dto.capacity ?? 40,
            },
        });
        await this.audit.log({
            userId,
            companyId,
            action: 'CREATE_ROOM_MASTER',
            entity: 'RoomMaster',
            entityId: room.id,
            newValues: room,
        });
        return room;
    }
    async listRoomMaster(companyId) {
        return this.prisma.roomMaster.findMany({
            where: { companyId },
            orderBy: { name: 'asc' },
        });
    }
    async createSubjectFacultyAssignment(companyId, dto, userId) {
        const [section, subject, faculty] = await Promise.all([
            this.prisma.section.findUnique({ where: { id: dto.sectionId } }),
            this.prisma.subject.findUnique({ where: { id: dto.subjectId } }),
            this.prisma.facultyMaster.findUnique({
                where: { id: dto.facultyMasterId },
            }),
        ]);
        if (!section ||
            section.companyId !== companyId ||
            !section.isActive) {
            throw new common_1.NotFoundException('Section not found');
        }
        if (!subject ||
            subject.companyId !== companyId ||
            !subject.isActive) {
            throw new common_1.NotFoundException('Subject not found');
        }
        if (!faculty || faculty.companyId !== companyId || !faculty.isActive) {
            throw new common_1.NotFoundException('Faculty not found');
        }
        if (dto.semesterId) {
            const semester = await this.prisma.semester.findUnique({
                where: { id: dto.semesterId },
            });
            if (!semester || semester.companyId !== companyId || !semester.isActive) {
                throw new common_1.NotFoundException('Semester not found');
            }
        }
        const sectionSubject = await this.prisma.sectionSubject.findFirst({
            where: {
                companyId,
                sectionId: dto.sectionId,
                subjectId: dto.subjectId,
            },
        });
        if (!sectionSubject) {
            throw new common_1.BadRequestException('Subject is not assigned to the selected section');
        }
        const existing = await this.prisma.subjectFacultyAssignment.findFirst({
            where: {
                companyId,
                sectionId: dto.sectionId,
                subjectId: dto.subjectId,
                semesterId: dto.semesterId ?? null,
                isActive: true,
            },
        });
        if (existing) {
            throw new common_1.ConflictException('Faculty assignment already exists for this section and subject');
        }
        const assignment = await this.prisma.subjectFacultyAssignment.create({
            data: {
                id: (0, uuid_1.v4)(),
                companyId,
                sectionId: dto.sectionId,
                subjectId: dto.subjectId,
                facultyMasterId: dto.facultyMasterId,
                semesterId: dto.semesterId,
            },
            include: {
                section: true,
                subject: true,
                facultyMaster: {
                    include: {
                        department: true,
                        employeeProfile: {
                            include: {
                                user: true,
                            },
                        },
                    },
                },
                semester: true,
            },
        });
        await this.audit.log({
            userId,
            companyId,
            action: 'CREATE_SUBJECT_FACULTY_ASSIGNMENT',
            entity: 'SubjectFacultyAssignment',
            entityId: assignment.id,
            newValues: assignment,
        });
        return assignment;
    }
    async listSubjectFacultyAssignments(companyId, query) {
        return this.prisma.subjectFacultyAssignment.findMany({
            where: {
                companyId,
                isActive: true,
                sectionId: query.sectionId,
                subjectId: query.subjectId,
                facultyMasterId: query.facultyMasterId,
                semesterId: query.semesterId,
            },
            include: {
                section: true,
                subject: true,
                facultyMaster: {
                    include: {
                        department: true,
                        employeeProfile: {
                            include: {
                                user: true,
                            },
                        },
                    },
                },
                semester: true,
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async deleteSubjectFacultyAssignment(assignmentId, companyId, userId) {
        const assignment = await this.prisma.subjectFacultyAssignment.findUnique({
            where: { id: assignmentId },
        });
        if (!assignment ||
            assignment.companyId !== companyId ||
            !assignment.isActive) {
            throw new common_1.NotFoundException('Subject-faculty assignment not found');
        }
        const removed = await this.prisma.subjectFacultyAssignment.update({
            where: { id: assignmentId },
            data: { isActive: false },
        });
        await this.audit.log({
            userId,
            companyId,
            action: 'DELETE_SUBJECT_FACULTY_ASSIGNMENT',
            entity: 'SubjectFacultyAssignment',
            entityId: assignmentId,
            oldValues: assignment,
            newValues: removed,
        });
        return removed;
    }
    async addSubjectPrerequisite(companyId, dto, userId) {
        if (dto.subjectId === dto.prerequisiteSubjectId) {
            throw new common_1.BadRequestException('Subject cannot be prerequisite of itself');
        }
        const [subject, prerequisite] = await Promise.all([
            this.prisma.subject.findUnique({ where: { id: dto.subjectId } }),
            this.prisma.subject.findUnique({
                where: { id: dto.prerequisiteSubjectId },
            }),
        ]);
        if (!subject || subject.companyId !== companyId) {
            throw new common_1.NotFoundException('Target subject not found');
        }
        if (!prerequisite || prerequisite.companyId !== companyId) {
            throw new common_1.NotFoundException('Prerequisite subject not found');
        }
        const relation = await this.prisma.subjectPrerequisite.create({
            data: {
                id: (0, uuid_1.v4)(),
                companyId,
                subjectId: dto.subjectId,
                prerequisiteSubjectId: dto.prerequisiteSubjectId,
            },
        });
        await this.audit.log({
            userId,
            companyId,
            action: 'ADD_SUBJECT_PREREQUISITE',
            entity: 'SubjectPrerequisite',
            entityId: relation.id,
            newValues: relation,
        });
        return relation;
    }
    async getSubjectPrerequisites(subjectId, companyId) {
        const subject = await this.prisma.subject.findUnique({
            where: { id: subjectId },
        });
        if (!subject || subject.companyId !== companyId) {
            throw new common_1.NotFoundException('Subject not found');
        }
        return this.prisma.subjectPrerequisite.findMany({
            where: {
                companyId,
                subjectId,
            },
            include: {
                prerequisiteSubject: true,
            },
            orderBy: { createdAt: 'desc' },
        });
    }
};
exports.AcademicsService = AcademicsService;
exports.AcademicsService = AcademicsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        audit_service_1.AuditService])
], AcademicsService);
//# sourceMappingURL=academics.service.js.map