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
var TimetableService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TimetableService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("@/common/database/prisma.service");
const uuid_1 = require("uuid");
let TimetableService = TimetableService_1 = class TimetableService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async validateFacultyMaster(companyId, facultyMasterId) {
        if (!facultyMasterId)
            return;
        const faculty = await this.prisma.facultyMaster.findUnique({
            where: { id: facultyMasterId },
        });
        if (!faculty || faculty.companyId !== companyId || !faculty.isActive) {
            throw new common_1.NotFoundException('Faculty assignment not found');
        }
    }
    async assertNoResourceConflict(params) {
        const facultyMasterId = params.facultyMasterId;
        const room = params.room?.trim();
        const orConditions = [];
        if (facultyMasterId) {
            orConditions.push({ facultyMasterId });
        }
        if (room) {
            orConditions.push({ room });
        }
        if (orConditions.length === 0) {
            return;
        }
        const conflicts = await this.prisma.timetableSlot.findMany({
            where: {
                companyId: params.companyId,
                timetableId: { not: params.timetableId },
                dayOfWeek: params.dayOfWeek,
                startTime: params.startTime,
                endTime: params.endTime,
                OR: orConditions,
                timetable: {
                    validFrom: { lte: params.validTo },
                    validTo: { gte: params.validFrom },
                },
            },
            include: {
                timetable: {
                    include: {
                        section: true,
                    },
                },
            },
            take: 5,
        });
        if (conflicts.length === 0) {
            return;
        }
        const conflictSummary = conflicts
            .map((c) => {
            const sectionLabel = c.timetable?.section?.name || c.timetable?.sectionId;
            const reasons = [];
            if (facultyMasterId && c.facultyMasterId === facultyMasterId) {
                reasons.push(`faculty assignment ${facultyMasterId}`);
            }
            if (room && c.room === room) {
                reasons.push(`room ${room}`);
            }
            return `${reasons.join(' and ')} in section ${sectionLabel}`;
        })
            .join('; ');
        throw new common_1.ConflictException(`Resource clash detected: ${conflictSummary}`);
    }
    async createTimetable(companyId, createTimetableDto) {
        const section = await this.prisma.section.findUnique({
            where: { id: createTimetableDto.sectionId },
        });
        if (!section || section.companyId !== companyId) {
            throw new common_1.NotFoundException('Section not found');
        }
        const validFrom = new Date(createTimetableDto.validFrom);
        const validTo = new Date(createTimetableDto.validTo);
        if (validFrom >= validTo) {
            throw new common_1.BadRequestException('validFrom must be before validTo');
        }
        return this.prisma.timetable.create({
            data: {
                id: (0, uuid_1.v4)(),
                companyId,
                sectionId: createTimetableDto.sectionId,
                academicYear: createTimetableDto.academicYear,
                semester: createTimetableDto.semester,
                validFrom,
                validTo,
            },
            include: {
                slots: {
                    include: {
                        subject: true,
                        facultyMaster: true,
                    },
                },
            },
        });
    }
    async getTimetable(timetableId, companyId) {
        const timetable = await this.prisma.timetable.findUnique({
            where: { id: timetableId },
            include: {
                section: true,
                slots: {
                    include: {
                        subject: true,
                        facultyMaster: true,
                    },
                    orderBy: { dayOfWeek: 'asc' },
                },
            },
        });
        if (!timetable || timetable.companyId !== companyId) {
            throw new common_1.NotFoundException('Timetable not found');
        }
        return timetable;
    }
    async getTimetablesForCompany(companyId, skip = 0, take = 10) {
        return this.prisma.timetable.findMany({
            where: { companyId },
            include: {
                section: true,
                slots: true,
            },
            skip,
            take,
            orderBy: { createdAt: 'desc' },
        });
    }
    async getTimetablesCountForCompany(companyId) {
        return this.prisma.timetable.count({
            where: { companyId },
        });
    }
    async getTimetableBySection(sectionId, companyId) {
        return this.prisma.timetable.findFirst({
            where: { sectionId, companyId },
            include: {
                slots: {
                    include: {
                        subject: true,
                        facultyMaster: true,
                    },
                    orderBy: { dayOfWeek: 'asc' },
                },
            },
        });
    }
    async updateTimetable(timetableId, companyId, updateTimetableDto) {
        await this.getTimetable(timetableId, companyId);
        const data = {};
        if (updateTimetableDto.validFrom) {
            data.validFrom = new Date(updateTimetableDto.validFrom);
        }
        if (updateTimetableDto.validTo) {
            data.validTo = new Date(updateTimetableDto.validTo);
        }
        if (data.validFrom && data.validTo && data.validFrom >= data.validTo) {
            throw new common_1.BadRequestException('validFrom must be before validTo');
        }
        return this.prisma.timetable.update({
            where: { id: timetableId },
            data,
            include: {
                slots: {
                    include: {
                        subject: true,
                    },
                },
            },
        });
    }
    async addSlot(timetableId, companyId, addSlotDto) {
        const timetable = await this.getTimetable(timetableId, companyId);
        const subject = await this.prisma.subject.findUnique({
            where: { id: addSlotDto.subjectId },
        });
        if (!subject || subject.companyId !== companyId) {
            throw new common_1.NotFoundException('Subject not found');
        }
        const conflictingSlot = await this.prisma.timetableSlot.findFirst({
            where: {
                timetableId,
                dayOfWeek: addSlotDto.dayOfWeek,
                startTime: addSlotDto.startTime,
            },
        });
        if (conflictingSlot) {
            throw new common_1.ConflictException('Slot already exists for this time');
        }
        await this.assertNoResourceConflict({
            companyId,
            timetableId,
            validFrom: timetable.validFrom,
            validTo: timetable.validTo,
            dayOfWeek: addSlotDto.dayOfWeek,
            startTime: addSlotDto.startTime,
            endTime: addSlotDto.endTime,
            facultyMasterId: addSlotDto.facultyMasterId,
            room: addSlotDto.room,
        });
        await this.validateFacultyMaster(companyId, addSlotDto.facultyMasterId);
        return this.prisma.timetableSlot.create({
            data: {
                id: (0, uuid_1.v4)(),
                timetableId,
                companyId,
                subjectId: addSlotDto.subjectId,
                dayOfWeek: addSlotDto.dayOfWeek,
                startTime: addSlotDto.startTime,
                endTime: addSlotDto.endTime,
                room: addSlotDto.room,
                facultyMasterId: addSlotDto.facultyMasterId,
            },
            include: {
                subject: true,
                facultyMaster: true,
            },
        });
    }
    async addBulkSlots(timetableId, companyId, bulkAddDto) {
        await this.getTimetable(timetableId, companyId);
        const results = [];
        for (const slot of bulkAddDto.slots) {
            const result = await this.addSlot(timetableId, companyId, slot);
            results.push(result);
        }
        return results;
    }
    async saveWeeklySchedule(timetableId, companyId, scheduleDto) {
        const timetable = await this.getTimetable(timetableId, companyId);
        const slots = scheduleDto.slots || [];
        if (slots.length === 0) {
            throw new common_1.BadRequestException('Please provide at least one slot assignment');
        }
        const uniqueKeys = new Set();
        for (const slot of slots) {
            const key = `${slot.dayOfWeek}-${slot.lectureIndex}`;
            if (uniqueKeys.has(key)) {
                throw new common_1.BadRequestException(`Duplicate assignment for day ${slot.dayOfWeek} lecture ${slot.lectureIndex}`);
            }
            uniqueKeys.add(key);
        }
        const subjectIds = [...new Set(slots.map((s) => s.subjectId))];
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
        const sectionSubjectLinks = await this.prisma.sectionSubject.findMany({
            where: {
                companyId,
                sectionId: timetable.sectionId,
            },
            select: { subjectId: true },
        });
        const sectionSubjectSet = new Set(sectionSubjectLinks.map((x) => x.subjectId));
        const invalidForSection = subjectIds.filter((id) => !sectionSubjectSet.has(id));
        if (invalidForSection.length > 0) {
            throw new common_1.BadRequestException('Some selected subjects are not assigned to this section');
        }
        const expandedSlots = slots.map((slot) => {
            const template = TimetableService_1.LECTURE_SLOT_TEMPLATE[slot.lectureIndex];
            if (!template) {
                throw new common_1.BadRequestException(`Invalid lecture index: ${slot.lectureIndex}`);
            }
            return {
                ...slot,
                startTime: template.startTime,
                endTime: template.endTime,
                facultyMasterId: slot.facultyMasterId,
                room: slot.room?.trim() || undefined,
            };
        });
        for (const slot of expandedSlots) {
            await this.assertNoResourceConflict({
                companyId,
                timetableId,
                validFrom: timetable.validFrom,
                validTo: timetable.validTo,
                dayOfWeek: slot.dayOfWeek,
                startTime: slot.startTime,
                endTime: slot.endTime,
                facultyMasterId: slot.facultyMasterId,
                room: slot.room,
            });
            await this.validateFacultyMaster(companyId, slot.facultyMasterId);
        }
        await this.prisma.$transaction(async (tx) => {
            await tx.timetableSlot.deleteMany({
                where: {
                    timetableId,
                    companyId,
                },
            });
            await tx.timetableSlot.createMany({
                data: expandedSlots.map((slot) => ({
                    id: (0, uuid_1.v4)(),
                    timetableId,
                    companyId,
                    subjectId: slot.subjectId,
                    dayOfWeek: slot.dayOfWeek,
                    startTime: slot.startTime,
                    endTime: slot.endTime,
                    room: slot.room,
                    facultyMasterId: slot.facultyMasterId,
                })),
            });
        });
        return this.getTimetable(timetableId, companyId);
    }
    async getSlot(slotId, companyId) {
        const slot = await this.prisma.timetableSlot.findUnique({
            where: { id: slotId },
            include: {
                subject: true,
                timetable: true,
            },
        });
        if (!slot || slot.companyId !== companyId) {
            throw new common_1.NotFoundException('Slot not found');
        }
        return slot;
    }
    async updateSlot(slotId, companyId, updateSlotDto) {
        await this.getSlot(slotId, companyId);
        await this.validateFacultyMaster(companyId, updateSlotDto.facultyMasterId);
        return this.prisma.timetableSlot.update({
            where: { id: slotId },
            data: updateSlotDto,
            include: {
                subject: true,
                facultyMaster: true,
            },
        });
    }
    async deleteSlot(slotId, companyId) {
        await this.getSlot(slotId, companyId);
        return this.prisma.timetableSlot.delete({
            where: { id: slotId },
        });
    }
    async getTimetableDaySchedule(timetableId, dayOfWeek, companyId) {
        await this.getTimetable(timetableId, companyId);
        return this.prisma.timetableSlot.findMany({
            where: {
                timetableId,
                dayOfWeek,
                companyId,
            },
            include: {
                subject: true,
                facultyMaster: true,
            },
            orderBy: { startTime: 'asc' },
        });
    }
    async deleteTimetable(timetableId, companyId) {
        await this.getTimetable(timetableId, companyId);
        return this.prisma.timetable.delete({
            where: { id: timetableId },
        });
    }
};
exports.TimetableService = TimetableService;
TimetableService.LECTURE_SLOT_TEMPLATE = [
    { startTime: '08:00', endTime: '09:00' },
    { startTime: '09:00', endTime: '10:00' },
    { startTime: '10:30', endTime: '11:30' },
    { startTime: '11:30', endTime: '12:30' },
    { startTime: '14:00', endTime: '15:00' },
    { startTime: '15:00', endTime: '16:00' },
];
exports.TimetableService = TimetableService = TimetableService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], TimetableService);
//# sourceMappingURL=timetable.service.js.map