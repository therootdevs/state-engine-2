import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '@/common/database/prisma.service';
import { v4 as uuidv4 } from 'uuid';
import {
  CreateExamDto,
  UpdateExamDto,
  CreateResultDto,
  UpdateResultDto,
  CreateGradingSchemeDto,
  UpdateGradingSchemeDto,
} from '@/modules/exams/dtos/exams.dto';

@Injectable()
export class ExamsService {
  constructor(private prisma: PrismaService) {}

  private normalizeAndValidateGrades(grades: any[]) {
    if (!Array.isArray(grades) || grades.length === 0) {
      throw new BadRequestException('At least one grade band is required');
    }

    const normalized = grades
      .map((g: any) => ({
        grade: String(g.grade || '').trim(),
        minPercentage: Number(g.minPercentage),
        maxPercentage: Number(g.maxPercentage),
        gradePoint: g.gradePoint == null ? null : Number(g.gradePoint),
        isPassing: g.isPassing ?? true,
      }))
      .sort((a: any, b: any) => b.maxPercentage - a.maxPercentage);

    for (const band of normalized) {
      if (!band.grade) {
        throw new BadRequestException('Grade label is required for each band');
      }
      if (
        Number.isNaN(band.minPercentage) ||
        Number.isNaN(band.maxPercentage) ||
        band.minPercentage < 0 ||
        band.maxPercentage > 100 ||
        band.minPercentage > band.maxPercentage
      ) {
        throw new BadRequestException(
          'Each grade band must define a valid 0-100 range',
        );
      }
    }

    for (let i = 0; i < normalized.length - 1; i++) {
      const current = normalized[i];
      const next = normalized[i + 1];
      if (current.minPercentage <= next.maxPercentage) {
        throw new BadRequestException('Grade band ranges must not overlap');
      }
    }

    return normalized;
  }

  private async resolveGradeDetails(
    schemeId: string | null | undefined,
    examTotalMarks: number,
    marksObtained: number,
  ) {
    if (!schemeId) {
      return {
        grade: undefined,
        gradePoint: undefined,
        gradingSchemeId: undefined,
        isPassedFromScheme: undefined,
      };
    }

    const scheme = await (this.prisma as any).gradingScheme.findUnique({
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

    const percentage =
      examTotalMarks > 0 ? (marksObtained / examTotalMarks) * 100 : 0;
    const gradeBands = this.normalizeAndValidateGrades(scheme.grades as any[]);
    const selected = gradeBands.find(
      (band: any) =>
        percentage >= band.minPercentage && percentage <= band.maxPercentage,
    );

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

  async createGradingScheme(companyId: string, dto: CreateGradingSchemeDto) {
    const grades = this.normalizeAndValidateGrades(dto.grades);

    const existing = await (this.prisma as any).gradingScheme.findFirst({
      where: {
        companyId,
        name: dto.name,
      },
    });

    if (existing) {
      throw new ConflictException('Grading scheme name already exists');
    }

    return (this.prisma as any).gradingScheme.create({
      data: {
        id: uuidv4(),
        companyId,
        name: dto.name.trim(),
        isActive: dto.isActive ?? true,
        grades,
      },
    });
  }

  async listGradingSchemes(companyId: string) {
    return (this.prisma as any).gradingScheme.findMany({
      where: { companyId },
      orderBy: [{ isActive: 'desc' }, { name: 'asc' }],
    });
  }

  async updateGradingScheme(
    schemeId: string,
    companyId: string,
    dto: UpdateGradingSchemeDto,
  ) {
    const existing = await (this.prisma as any).gradingScheme.findUnique({
      where: { id: schemeId },
    });

    if (!existing || existing.companyId !== companyId) {
      throw new NotFoundException('Grading scheme not found');
    }

    if (dto.name && dto.name !== existing.name) {
      const duplicateName = await (this.prisma as any).gradingScheme.findFirst({
        where: {
          companyId,
          name: dto.name,
          id: { not: schemeId },
        },
      });

      if (duplicateName) {
        throw new ConflictException('Grading scheme name already exists');
      }
    }

    const nextGrades = dto.grades
      ? this.normalizeAndValidateGrades(dto.grades as any[])
      : undefined;

    return (this.prisma as any).gradingScheme.update({
      where: { id: schemeId },
      data: {
        name: dto.name?.trim(),
        isActive: dto.isActive,
        grades: nextGrades,
      },
    });
  }

  private buildExamNoticePayload(params: {
    examName: string;
    examCode: string;
    subjectName: string;
    examDate: Date;
    duration: number;
    type: string;
    subjectId: string;
    examId: string;
    sections: Array<{
      sectionId: string;
      sectionCode: string;
      sectionName: string;
    }>;
  }) {
    const sectionCodes = params.sections
      .map((s) => s.sectionCode)
      .filter(Boolean);
    const sectionLabel =
      sectionCodes.length > 0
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

  private async publishExamNotice(
    companyId: string,
    payload: {
      title: string;
      message: string;
      metadata: string;
    },
  ) {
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
        id: uuidv4(),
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

  // EXAM METHODS
  async createExam(companyId: string, createExamDto: CreateExamDto) {
    // Verify subject exists
    const subject = await this.prisma.subject.findUnique({
      where: { id: createExamDto.subjectId },
    });

    if (!subject || subject.companyId !== companyId) {
      throw new NotFoundException('Subject not found');
    }

    // Check for duplicate code
    const existingCode = await this.prisma.exam.findFirst({
      where: { companyId, code: createExamDto.code },
    });

    if (existingCode) {
      throw new ConflictException('Exam code already exists');
    }

    if (createExamDto.gradingSchemeId) {
      const scheme = await (this.prisma as any).gradingScheme.findUnique({
        where: { id: createExamDto.gradingSchemeId },
      });

      if (!scheme || scheme.companyId !== companyId || !scheme.isActive) {
        throw new NotFoundException('Grading scheme not found');
      }
    }

    const examDate = new Date(createExamDto.examDate);
    const examEnd = new Date(
      examDate.getTime() + createExamDto.duration * 60 * 1000,
    );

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
      const createdExam = await tx.exam.create(<any>{
        data: {
          id: uuidv4(),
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
            id: uuidv4(),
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

    const noticesCreated = await this.publishExamNotice(
      companyId,
      noticePayload,
    );

    return {
      ...exam,
      autoGenerated: {
        timetableRows: sections.length,
        noticesCreated,
      },
    };
  }

  async getExam(examId: string, companyId: string) {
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
      throw new NotFoundException('Exam not found');
    }

    return exam;
  }

  async getExamsForCompany(companyId: string, skip = 0, take = 10) {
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

  async getExamTimetable(examId: string, companyId: string) {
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

  async republishExamNotice(examId: string, companyId: string) {
    const exam = await this.getExam(examId, companyId);

    const sectionsPayload = (exam.examTimetables || []).map((row: any) => ({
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

  async getExamsCountForCompany(companyId: string): Promise<number> {
    return this.prisma.exam.count({
      where: { companyId },
    });
  }

  async getExamsBySubject(subjectId: string, companyId: string) {
    const subject = await this.prisma.subject.findUnique({
      where: { id: subjectId },
    });

    if (!subject || subject.companyId !== companyId) {
      throw new NotFoundException('Subject not found');
    }

    return this.prisma.exam.findMany({
      where: { subjectId, companyId },
      orderBy: { examDate: 'desc' },
    });
  }

  async updateExam(
    examId: string,
    companyId: string,
    updateExamDto: UpdateExamDto,
  ) {
    await this.getExam(examId, companyId);

    if (updateExamDto.gradingSchemeId) {
      const scheme = await (this.prisma as any).gradingScheme.findUnique({
        where: { id: updateExamDto.gradingSchemeId },
      });

      if (!scheme || scheme.companyId !== companyId || !scheme.isActive) {
        throw new NotFoundException('Grading scheme not found');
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

  async deleteExam(examId: string, companyId: string) {
    await this.getExam(examId, companyId);

    return this.prisma.exam.delete({
      where: { id: examId },
    });
  }

  // RESULT METHODS
  async createResult(companyId: string, createResultDto: CreateResultDto) {
    const activeSession = await (this.prisma as any).academicSession.findFirst({
      where: { companyId, status: 'ACTIVE' },
    });
    if (activeSession?.isExamLocked) {
      throw new BadRequestException(
        'Exam workflows are locked for the active academic session',
      );
    }

    // Verify student exists
    const student = await this.prisma.studentProfile.findUnique({
      where: { id: createResultDto.studentId },
    });

    if (!student || student.companyId !== companyId) {
      throw new NotFoundException('Student not found');
    }

    // Verify exam exists
    const exam = await this.getExam(createResultDto.examId, companyId);

    if (createResultDto.marksObtained > exam.totalMarks) {
      throw new BadRequestException('Marks obtained cannot exceed total marks');
    }

    // Check if result already exists
    const existingResult = await this.prisma.result.findUnique({
      where: {
        studentId_examId: {
          studentId: createResultDto.studentId,
          examId: createResultDto.examId,
        },
      },
    });

    if (existingResult) {
      throw new ConflictException('Result already exists for this exam');
    }

    const examGradingSchemeId = (exam as Record<string, unknown>)[
      'gradingSchemeId'
    ] as string | undefined;
    const schemeIdToUse =
      createResultDto.gradingSchemeId || examGradingSchemeId;
    const gradeDetails = await this.resolveGradeDetails(
      schemeIdToUse,
      exam.totalMarks,
      createResultDto.marksObtained,
    );

    const isPassed =
      gradeDetails.isPassedFromScheme ??
      createResultDto.marksObtained >= exam.passingMarks;

    return this.prisma.result.create(<any>{
      data: {
        id: uuidv4(),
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

  async getResult(resultId: string, companyId: string) {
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
      throw new NotFoundException('Result not found');
    }

    return result;
  }

  async getResultsByStudent(studentId: string, companyId: string) {
    const student = await this.prisma.studentProfile.findUnique({
      where: { id: studentId },
    });

    if (!student || student.companyId !== companyId) {
      throw new NotFoundException('Student not found');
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

  async getResultsByExam(examId: string, companyId: string) {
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

  async getResultsForCompany(companyId: string, skip = 0, take = 10) {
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

  async updateResult(
    resultId: string,
    companyId: string,
    updateResultDto: UpdateResultDto,
  ) {
    const activeSession = await (this.prisma as any).academicSession.findFirst({
      where: { companyId, status: 'ACTIVE' },
    });
    if (activeSession?.isExamLocked) {
      throw new BadRequestException(
        'Result edits are blocked because exam is locked in active session',
      );
    }

    const result = await this.getResult(resultId, companyId);
    const exam = await this.getExam(result.examId, companyId);

    const marksToUse =
      updateResultDto.marksObtained === undefined
        ? result.marksObtained
        : updateResultDto.marksObtained;

    if (marksToUse > exam.totalMarks) {
      throw new BadRequestException('Marks obtained cannot exceed total marks');
    }

    const resultGradingSchemeId = (result as Record<string, unknown>)[
      'gradingSchemeId'
    ] as string | undefined;
    const examGradingSchemeId = (exam as Record<string, unknown>)[
      'gradingSchemeId'
    ] as string | undefined;
    const schemeIdToUse =
      updateResultDto.gradingSchemeId ||
      resultGradingSchemeId ||
      examGradingSchemeId;
    const gradeDetails = await this.resolveGradeDetails(
      schemeIdToUse,
      exam.totalMarks,
      marksToUse,
    );

    const isPassed =
      gradeDetails.isPassedFromScheme ?? marksToUse >= exam.passingMarks;

    return this.prisma.result.update(<any>{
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

  async deleteResult(resultId: string, companyId: string) {
    await this.getResult(resultId, companyId);

    return this.prisma.result.delete({
      where: { id: resultId },
    });
  }

  async getExamStatistics(examId: string, companyId: string) {
    const exam = await this.getExam(examId, companyId);
    const results = await this.getResultsByExam(examId, companyId);

    const totalAttempted = results.length;
    const totalPassed = results.filter((r) => r.isPassed).length;
    const totalFailed = totalAttempted - totalPassed;
    const passPercentage =
      totalAttempted > 0
        ? ((totalPassed / totalAttempted) * 100).toFixed(2)
        : '0.00';
    const averageMarks =
      totalAttempted > 0
        ? (
            results.reduce((sum, r) => sum + r.marksObtained, 0) /
            totalAttempted
          ).toFixed(2)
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
}
