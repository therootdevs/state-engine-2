import { ExamType } from '@prisma/client';
export declare class CreateExamDto {
    name: string;
    code: string;
    subjectId: string;
    gradingSchemeId?: string;
    type: ExamType;
    totalMarks: number;
    passingMarks: number;
    examDate: string;
    duration: number;
}
export declare class UpdateExamDto {
    name?: string;
    passingMarks?: number;
    examDate?: string;
    gradingSchemeId?: string;
}
export declare class CreateResultDto {
    studentId: string;
    examId: string;
    marksObtained: number;
    grade?: string;
    remarks?: string;
    gradingSchemeId?: string;
}
export declare class UpdateResultDto {
    marksObtained?: number;
    grade?: string;
    remarks?: string;
    gradingSchemeId?: string;
}
export declare class GradingBandDto {
    grade: string;
    minPercentage: number;
    maxPercentage: number;
    gradePoint?: number;
    isPassing?: boolean;
}
export declare class CreateGradingSchemeDto {
    name: string;
    isActive?: boolean;
    grades: GradingBandDto[];
}
export declare class UpdateGradingSchemeDto {
    name?: string;
    isActive?: boolean;
    grades?: GradingBandDto[];
}
export declare class ExamResponseDto {
    id: string;
    name: string;
    code: string;
    subjectId: string;
    type: ExamType;
    totalMarks: number;
    passingMarks: number;
    examDate: Date;
    duration: number;
    createdAt: Date;
    updatedAt: Date;
}
