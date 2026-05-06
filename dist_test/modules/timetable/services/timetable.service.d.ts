import { PrismaService } from '@/common/database/prisma.service';
import { CreateTimetableDto, UpdateTimetableDto, AddTimetableSlotDto, UpdateTimetableSlotDto, BulkAddTimetableSlotsDto, SaveWeeklyScheduleDto } from '@/modules/timetable/dtos/timetable.dto';
export declare class TimetableService {
    private prisma;
    constructor(prisma: PrismaService);
    private static readonly LECTURE_SLOT_TEMPLATE;
    private validateFacultyMaster;
    private assertNoResourceConflict;
    createTimetable(companyId: string, createTimetableDto: CreateTimetableDto): Promise<{
        slots: ({
            subject: {
                id: string;
                createdAt: Date;
                companyId: string;
                name: string;
                isActive: boolean;
                updatedAt: Date;
                description: string | null;
                deletedAt: Date | null;
                deletionReason: string | null;
                code: string;
                credits: number;
            };
            facultyMaster: {
                id: string;
                createdAt: Date;
                companyId: string;
                name: string;
                isActive: boolean;
                updatedAt: Date;
                departmentId: string | null;
                code: string;
                employeeProfileId: string | null;
            } | null;
        } & {
            id: string;
            createdAt: Date;
            companyId: string;
            updatedAt: Date;
            subjectId: string;
            facultyMasterId: string | null;
            dayOfWeek: number;
            startTime: string;
            endTime: string;
            room: string | null;
            timetableId: string;
        })[];
    } & {
        academicYear: string;
        semester: number;
        id: string;
        createdAt: Date;
        companyId: string;
        updatedAt: Date;
        sectionId: string;
        validFrom: Date;
        validTo: Date;
    }>;
    getTimetable(timetableId: string, companyId: string): Promise<{
        section: {
            academicYear: string;
            id: string;
            createdAt: Date;
            companyId: string;
            name: string;
            isActive: boolean;
            updatedAt: Date;
            departmentId: string;
            branchId: string;
            deletedAt: Date | null;
            deletionReason: string | null;
            sectionCode: string;
            academicYearId: string | null;
            capacity: number;
        };
        slots: ({
            subject: {
                id: string;
                createdAt: Date;
                companyId: string;
                name: string;
                isActive: boolean;
                updatedAt: Date;
                description: string | null;
                deletedAt: Date | null;
                deletionReason: string | null;
                code: string;
                credits: number;
            };
            facultyMaster: {
                id: string;
                createdAt: Date;
                companyId: string;
                name: string;
                isActive: boolean;
                updatedAt: Date;
                departmentId: string | null;
                code: string;
                employeeProfileId: string | null;
            } | null;
        } & {
            id: string;
            createdAt: Date;
            companyId: string;
            updatedAt: Date;
            subjectId: string;
            facultyMasterId: string | null;
            dayOfWeek: number;
            startTime: string;
            endTime: string;
            room: string | null;
            timetableId: string;
        })[];
    } & {
        academicYear: string;
        semester: number;
        id: string;
        createdAt: Date;
        companyId: string;
        updatedAt: Date;
        sectionId: string;
        validFrom: Date;
        validTo: Date;
    }>;
    getTimetablesForCompany(companyId: string, skip?: number, take?: number): Promise<({
        section: {
            academicYear: string;
            id: string;
            createdAt: Date;
            companyId: string;
            name: string;
            isActive: boolean;
            updatedAt: Date;
            departmentId: string;
            branchId: string;
            deletedAt: Date | null;
            deletionReason: string | null;
            sectionCode: string;
            academicYearId: string | null;
            capacity: number;
        };
        slots: {
            id: string;
            createdAt: Date;
            companyId: string;
            updatedAt: Date;
            subjectId: string;
            facultyMasterId: string | null;
            dayOfWeek: number;
            startTime: string;
            endTime: string;
            room: string | null;
            timetableId: string;
        }[];
    } & {
        academicYear: string;
        semester: number;
        id: string;
        createdAt: Date;
        companyId: string;
        updatedAt: Date;
        sectionId: string;
        validFrom: Date;
        validTo: Date;
    })[]>;
    getTimetablesCountForCompany(companyId: string): Promise<number>;
    getTimetableBySection(sectionId: string, companyId: string): Promise<({
        slots: ({
            subject: {
                id: string;
                createdAt: Date;
                companyId: string;
                name: string;
                isActive: boolean;
                updatedAt: Date;
                description: string | null;
                deletedAt: Date | null;
                deletionReason: string | null;
                code: string;
                credits: number;
            };
            facultyMaster: {
                id: string;
                createdAt: Date;
                companyId: string;
                name: string;
                isActive: boolean;
                updatedAt: Date;
                departmentId: string | null;
                code: string;
                employeeProfileId: string | null;
            } | null;
        } & {
            id: string;
            createdAt: Date;
            companyId: string;
            updatedAt: Date;
            subjectId: string;
            facultyMasterId: string | null;
            dayOfWeek: number;
            startTime: string;
            endTime: string;
            room: string | null;
            timetableId: string;
        })[];
    } & {
        academicYear: string;
        semester: number;
        id: string;
        createdAt: Date;
        companyId: string;
        updatedAt: Date;
        sectionId: string;
        validFrom: Date;
        validTo: Date;
    }) | null>;
    updateTimetable(timetableId: string, companyId: string, updateTimetableDto: UpdateTimetableDto): Promise<{
        slots: ({
            subject: {
                id: string;
                createdAt: Date;
                companyId: string;
                name: string;
                isActive: boolean;
                updatedAt: Date;
                description: string | null;
                deletedAt: Date | null;
                deletionReason: string | null;
                code: string;
                credits: number;
            };
        } & {
            id: string;
            createdAt: Date;
            companyId: string;
            updatedAt: Date;
            subjectId: string;
            facultyMasterId: string | null;
            dayOfWeek: number;
            startTime: string;
            endTime: string;
            room: string | null;
            timetableId: string;
        })[];
    } & {
        academicYear: string;
        semester: number;
        id: string;
        createdAt: Date;
        companyId: string;
        updatedAt: Date;
        sectionId: string;
        validFrom: Date;
        validTo: Date;
    }>;
    addSlot(timetableId: string, companyId: string, addSlotDto: AddTimetableSlotDto): Promise<{
        subject: {
            id: string;
            createdAt: Date;
            companyId: string;
            name: string;
            isActive: boolean;
            updatedAt: Date;
            description: string | null;
            deletedAt: Date | null;
            deletionReason: string | null;
            code: string;
            credits: number;
        };
        facultyMaster: {
            id: string;
            createdAt: Date;
            companyId: string;
            name: string;
            isActive: boolean;
            updatedAt: Date;
            departmentId: string | null;
            code: string;
            employeeProfileId: string | null;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        companyId: string;
        updatedAt: Date;
        subjectId: string;
        facultyMasterId: string | null;
        dayOfWeek: number;
        startTime: string;
        endTime: string;
        room: string | null;
        timetableId: string;
    }>;
    addBulkSlots(timetableId: string, companyId: string, bulkAddDto: BulkAddTimetableSlotsDto): Promise<any[]>;
    saveWeeklySchedule(timetableId: string, companyId: string, scheduleDto: SaveWeeklyScheduleDto): Promise<{
        section: {
            academicYear: string;
            id: string;
            createdAt: Date;
            companyId: string;
            name: string;
            isActive: boolean;
            updatedAt: Date;
            departmentId: string;
            branchId: string;
            deletedAt: Date | null;
            deletionReason: string | null;
            sectionCode: string;
            academicYearId: string | null;
            capacity: number;
        };
        slots: ({
            subject: {
                id: string;
                createdAt: Date;
                companyId: string;
                name: string;
                isActive: boolean;
                updatedAt: Date;
                description: string | null;
                deletedAt: Date | null;
                deletionReason: string | null;
                code: string;
                credits: number;
            };
            facultyMaster: {
                id: string;
                createdAt: Date;
                companyId: string;
                name: string;
                isActive: boolean;
                updatedAt: Date;
                departmentId: string | null;
                code: string;
                employeeProfileId: string | null;
            } | null;
        } & {
            id: string;
            createdAt: Date;
            companyId: string;
            updatedAt: Date;
            subjectId: string;
            facultyMasterId: string | null;
            dayOfWeek: number;
            startTime: string;
            endTime: string;
            room: string | null;
            timetableId: string;
        })[];
    } & {
        academicYear: string;
        semester: number;
        id: string;
        createdAt: Date;
        companyId: string;
        updatedAt: Date;
        sectionId: string;
        validFrom: Date;
        validTo: Date;
    }>;
    getSlot(slotId: string, companyId: string): Promise<{
        subject: {
            id: string;
            createdAt: Date;
            companyId: string;
            name: string;
            isActive: boolean;
            updatedAt: Date;
            description: string | null;
            deletedAt: Date | null;
            deletionReason: string | null;
            code: string;
            credits: number;
        };
        timetable: {
            academicYear: string;
            semester: number;
            id: string;
            createdAt: Date;
            companyId: string;
            updatedAt: Date;
            sectionId: string;
            validFrom: Date;
            validTo: Date;
        };
    } & {
        id: string;
        createdAt: Date;
        companyId: string;
        updatedAt: Date;
        subjectId: string;
        facultyMasterId: string | null;
        dayOfWeek: number;
        startTime: string;
        endTime: string;
        room: string | null;
        timetableId: string;
    }>;
    updateSlot(slotId: string, companyId: string, updateSlotDto: UpdateTimetableSlotDto): Promise<{
        subject: {
            id: string;
            createdAt: Date;
            companyId: string;
            name: string;
            isActive: boolean;
            updatedAt: Date;
            description: string | null;
            deletedAt: Date | null;
            deletionReason: string | null;
            code: string;
            credits: number;
        };
        facultyMaster: {
            id: string;
            createdAt: Date;
            companyId: string;
            name: string;
            isActive: boolean;
            updatedAt: Date;
            departmentId: string | null;
            code: string;
            employeeProfileId: string | null;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        companyId: string;
        updatedAt: Date;
        subjectId: string;
        facultyMasterId: string | null;
        dayOfWeek: number;
        startTime: string;
        endTime: string;
        room: string | null;
        timetableId: string;
    }>;
    deleteSlot(slotId: string, companyId: string): Promise<{
        id: string;
        createdAt: Date;
        companyId: string;
        updatedAt: Date;
        subjectId: string;
        facultyMasterId: string | null;
        dayOfWeek: number;
        startTime: string;
        endTime: string;
        room: string | null;
        timetableId: string;
    }>;
    getTimetableDaySchedule(timetableId: string, dayOfWeek: number, companyId: string): Promise<({
        subject: {
            id: string;
            createdAt: Date;
            companyId: string;
            name: string;
            isActive: boolean;
            updatedAt: Date;
            description: string | null;
            deletedAt: Date | null;
            deletionReason: string | null;
            code: string;
            credits: number;
        };
        facultyMaster: {
            id: string;
            createdAt: Date;
            companyId: string;
            name: string;
            isActive: boolean;
            updatedAt: Date;
            departmentId: string | null;
            code: string;
            employeeProfileId: string | null;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        companyId: string;
        updatedAt: Date;
        subjectId: string;
        facultyMasterId: string | null;
        dayOfWeek: number;
        startTime: string;
        endTime: string;
        room: string | null;
        timetableId: string;
    })[]>;
    deleteTimetable(timetableId: string, companyId: string): Promise<{
        academicYear: string;
        semester: number;
        id: string;
        createdAt: Date;
        companyId: string;
        updatedAt: Date;
        sectionId: string;
        validFrom: Date;
        validTo: Date;
    }>;
}
