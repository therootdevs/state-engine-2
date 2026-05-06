export declare class CreateTimetableDto {
    sectionId: string;
    academicYear: string;
    semester: number;
    validFrom: string;
    validTo: string;
}
export declare class UpdateTimetableDto {
    validFrom?: string;
    validTo?: string;
}
export declare class TimetableSlotDto {
    subjectId: string;
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    room?: string;
    facultyMasterId?: string;
}
export declare class AddTimetableSlotDto extends TimetableSlotDto {
}
export declare class UpdateTimetableSlotDto {
    room?: string;
    facultyMasterId?: string;
    startTime?: string;
    endTime?: string;
}
export declare class BulkAddTimetableSlotsDto {
    slots: TimetableSlotDto[];
}
export declare class WeeklySlotAssignmentDto {
    dayOfWeek: number;
    lectureIndex: number;
    subjectId: string;
    room?: string;
    facultyMasterId?: string;
}
export declare class SaveWeeklyScheduleDto {
    slots: WeeklySlotAssignmentDto[];
}
export declare class TimetableResponseDto {
    id: string;
    sectionId: string;
    academicYear: string;
    semester: number;
    validFrom: Date;
    validTo: Date;
    createdAt: Date;
    updatedAt: Date;
}
