import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '@/common/database/prisma.service';
import { v4 as uuidv4 } from 'uuid';
import {
  CreateAttendanceSessionDto,
  CreateAttendancePolicyDto,
  CreateAttendanceCorrectionRequestDto,
  ReviewAttendanceCorrectionRequestDto,
  MarkAttendanceDto,
  MarkBulkAttendanceDto,
  FreezeAttendanceMonthDto,
  MarkMedicalLeaveDto,
  MarkOdAttendanceDto,
  CreateCondonationRequestDto,
  ReviewCondonationRequestDto,
} from '@/modules/attendance/dtos/attendance.dto';
import { join } from 'path';
import { promises as fs } from 'fs';

@Injectable()
export class AttendanceService {
  constructor(private prisma: PrismaService) {}

  private async ensureNotFrozen(
    companyId: string,
    sectionId?: string,
    date?: Date,
  ) {
    if (!sectionId || !date) return;
    const month = date.getMonth() + 1;
    const year = date.getFullYear();
    const freeze = await (this.prisma as any).attendanceMonthFreeze.findFirst({
      where: { companyId, sectionId, month, year, status: 'LOCKED' },
    });
    if (freeze) {
      throw new BadRequestException(
        `Attendance is frozen for section ${sectionId} for ${month}/${year}`,
      );
    }
  }

  async createAttendancePolicy(
    companyId: string,
    dto: CreateAttendancePolicyDto,
  ) {
    await (this.prisma as any).attendancePolicy.updateMany({
      where: { companyId, isActive: true },
      data: { isActive: false },
    });

    return (this.prisma as any).attendancePolicy.create({
      data: {
        id: uuidv4(),
        companyId,
        name: dto.name,
        minPercentage: Number(dto.minPercentage),
        lateThresholdMinutes: Number(dto.lateThresholdMinutes),
        gracePerMonth: Number(dto.gracePerMonth),
        isActive: true,
      },
    });
  }

  async getAttendancePolicies(companyId: string) {
    return (this.prisma as any).attendancePolicy.findMany({
      where: { companyId },
      orderBy: [{ isActive: 'desc' }, { createdAt: 'desc' }],
    });
  }

  async createCorrectionRequest(
    companyId: string,
    dto: CreateAttendanceCorrectionRequestDto,
    requestedByUserId: string,
  ) {
    const record = await this.prisma.attendanceRecord.findUnique({
      where: { id: dto.attendanceRecordId },
    });

    if (!record || record.companyId !== companyId) {
      throw new NotFoundException('Attendance record not found');
    }

    if (record.studentId !== dto.studentId) {
      throw new BadRequestException('Student does not match attendance record');
    }

    const existingOpenRequest = await (
      this.prisma as any
    ).attendanceCorrectionRequest.findFirst({
      where: {
        companyId,
        attendanceRecordId: dto.attendanceRecordId,
        studentId: dto.studentId,
        status: 'REQUESTED',
      },
    });

    if (existingOpenRequest) {
      throw new ConflictException(
        'A correction request is already pending for this attendance record',
      );
    }

    return (this.prisma as any).attendanceCorrectionRequest.create({
      data: {
        id: uuidv4(),
        companyId,
        attendanceRecordId: dto.attendanceRecordId,
        studentId: dto.studentId,
        requestedByUserId,
        requestedStatus: dto.requestedStatus,
        reason: dto.reason,
        status: 'REQUESTED',
      },
    });
  }

  async reviewCorrectionRequest(
    requestId: string,
    companyId: string,
    dto: ReviewAttendanceCorrectionRequestDto,
    reviewerUserId: string,
  ) {
    const correction = await (
      this.prisma as any
    ).attendanceCorrectionRequest.findUnique({
      where: { id: requestId },
    });

    if (!correction || correction.companyId !== companyId) {
      throw new NotFoundException('Correction request not found');
    }

    if (correction.status !== 'REQUESTED') {
      throw new ConflictException('Correction request already reviewed');
    }

    const updated = await (
      this.prisma as any
    ).attendanceCorrectionRequest.update({
      where: { id: requestId },
      data: {
        status: dto.status,
        reviewRemark: dto.reviewRemark,
        reviewedByUserId: reviewerUserId,
      },
    });

    if (dto.status === 'APPROVED') {
      await this.prisma.attendanceRecord.update({
        where: { id: correction.attendanceRecordId },
        data: {
          status: correction.requestedStatus,
          remark: correction.reason,
        },
      });
    }

    return updated;
  }

  async listCorrectionRequests(companyId: string, status?: string) {
    return (this.prisma as any).attendanceCorrectionRequest.findMany({
      where: {
        companyId,
        status: status || undefined,
      },
      include: {
        studentProfile: {
          include: { user: true },
        },
        attendanceRecord: {
          include: { session: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createSession(
    companyId: string,
    createAttendanceSessionDto: CreateAttendanceSessionDto,
  ) {
    const activeSession = await (this.prisma as any).academicSession.findFirst({
      where: { companyId, status: 'ACTIVE' },
    });
    if (activeSession?.isAttendanceLocked) {
      throw new BadRequestException(
        'Attendance is locked for the active academic session',
      );
    }

    const sessionDate = new Date(createAttendanceSessionDto.sessionDate);
    await this.ensureNotFrozen(
      companyId,
      createAttendanceSessionDto.sectionId,
      sessionDate,
    );
    // CRITICAL: Normalize sessionDate to date only (00:00:00 UTC) for uniqueness constraint
    const normalizedSessionDate = new Date(
      sessionDate.getUTCFullYear(),
      sessionDate.getUTCMonth(),
      sessionDate.getUTCDate(),
    );

    // CRITICAL: Replace check-then-create with upsert using unique constraint
    // This prevents race conditions where two concurrent requests create duplicates
    return this.prisma.attendanceSession.upsert(<any>{
      where: {
        companyId_sectionId_sessionDate: {
          companyId,
          sectionId: createAttendanceSessionDto.sectionId || '',
          sessionDate: normalizedSessionDate,
        },
      },
      update: {
        sessionType: createAttendanceSessionDto.sessionType,
        totalStudents: createAttendanceSessionDto.totalStudents,
        subjectId: createAttendanceSessionDto.subjectId,
        timetableSlotId: createAttendanceSessionDto.timetableSlotId,
        updatedAt: new Date(),
      },
      create: {
        id: uuidv4(),
        companyId,
        sessionDate: normalizedSessionDate,
        sessionType: createAttendanceSessionDto.sessionType,
        totalStudents: createAttendanceSessionDto.totalStudents,
        sectionId: createAttendanceSessionDto.sectionId,
        subjectId: createAttendanceSessionDto.subjectId,
        timetableSlotId: createAttendanceSessionDto.timetableSlotId,
      },
    });
  }

  async getSession(sessionId: string, companyId: string) {
    const session = await this.prisma.attendanceSession.findUnique({
      where: { id: sessionId },
      include: {
        records: {
          take: 100, // Limit records to prevent loading massive datasets
        },
      },
    });

    if (!session || session.companyId !== companyId) {
      throw new NotFoundException('Session not found');
    }

    return session;
  }

  async getSessionsForCompany(
    companyId: string,
    skip = 0,
    take = 10,
    date?: string,
  ) {
    return this.prisma.attendanceSession.findMany({
      where: this.buildSessionWhere(companyId, date),
      include: {
        records: {
          take: 100, // Limit records to prevent loading massive datasets
        },
      },
      skip,
      take,
      orderBy: { sessionDate: 'desc' },
    });
  }

  async getSessionsCountForCompany(
    companyId: string,
    date?: string,
  ): Promise<number> {
    return this.prisma.attendanceSession.count({
      where: this.buildSessionWhere(companyId, date),
    });
  }

  async markAttendance(
    sessionId: string,
    companyId: string,
    markAttendanceDto: MarkAttendanceDto,
  ) {
    const session = await this.getSession(sessionId, companyId);
    await this.ensureNotFrozen(
      companyId,
      session.sectionId || undefined,
      session.sessionDate,
    );

    // Check if student exists
    const student = await this.prisma.studentProfile.findUnique({
      where: { id: markAttendanceDto.studentId },
    });

    if (!student || student.companyId !== companyId) {
      throw new NotFoundException('Student not found');
    }

    // Check if record already exists
    const existingRecord = await this.prisma.attendanceRecord.findUnique({
      where: {
        sessionId_studentId: {
          sessionId,
          studentId: markAttendanceDto.studentId,
        },
      },
    });

    if (existingRecord) {
      // Update existing record
      const updated = await this.prisma.attendanceRecord.update({
        where: { id: existingRecord.id },
        data: {
          status: markAttendanceDto.status,
          remark: markAttendanceDto.remark,
        },
      });
      if (markAttendanceDto.status === 'ABSENT') {
        await this.dispatchSameDayAbsentAlert(
          companyId,
          markAttendanceDto.studentId,
        );
      }
      return updated;
    }

    // Create new record
    const created = await this.prisma.attendanceRecord.create({
      data: {
        id: uuidv4(),
        sessionId,
        studentId: markAttendanceDto.studentId,
        companyId,
        status: markAttendanceDto.status,
        remark: markAttendanceDto.remark,
      },
    });
    if (markAttendanceDto.status === 'ABSENT') {
      await this.dispatchSameDayAbsentAlert(
        companyId,
        markAttendanceDto.studentId,
      );
    }
    return created;
  }

  async markBulkAttendance(
    sessionId: string,
    companyId: string,
    markBulkAttendanceDto: MarkBulkAttendanceDto,
  ) {
    const session = await this.getSession(sessionId, companyId);
    await this.ensureNotFrozen(
      companyId,
      session.sectionId || undefined,
      session.sessionDate,
    );

    // CRITICAL: Replace N queries with 2 queries (check existing + bulk upsert)
    return this.prisma.$transaction(async (tx: any) => {
      // Get all existing attendance records for this session in one query
      const existingRecords = new Map(
        (
          await tx.attendanceRecord.findMany({
            where: { sessionId },
            select: { sessionId: true, studentId: true, id: true },
          })
        ).map((r: any) => [`${r.sessionId}|${r.studentId}`, r.id]),
      );

      // Prepare batch operations
      const createData: any[] = [];
      const updateOps: any[] = [];

      for (const record of markBulkAttendanceDto.records) {
        const key = `${sessionId}|${record.studentId}`;

        if (existingRecords.has(key)) {
          // Queue update
          updateOps.push(
            (tx as any).attendanceRecord.update({
              where: { id: existingRecords.get(key) },
              data: {
                status: record.status,
                remark: record.remark,
              },
            }),
          );
        } else {
          // Queue create
          createData.push({
            id: uuidv4(),
            sessionId,
            studentId: record.studentId,
            companyId,
            status: record.status,
            remark: record.remark,
          });
        }
      }

      // Execute all updates and creates in parallel within transaction
      const results: any[] = [];

      // Batch create (one query if there are creates)
      if (createData.length > 0) {
        results.push(
          ...(await (tx as any).attendanceRecord.createMany({
            data: createData,
            skipDuplicates: true,
          })),
        );
      }

      // Execute all updates in parallel
      if (updateOps.length > 0) {
        results.push(...(await Promise.all(updateOps)));
      }

      const absentStudentIds = markBulkAttendanceDto.records
        .filter((r) => r.status === 'ABSENT')
        .map((r) => r.studentId);
      for (const studentId of absentStudentIds) {
        await this.dispatchSameDayAbsentAlert(companyId, studentId);
      }
      return results;
    });
  }

  async getStudentAttendanceReport(
    studentId: string,
    companyId: string,
    fromDate?: Date,
    toDate?: Date,
  ) {
    const student = await this.prisma.studentProfile.findUnique({
      where: { id: studentId },
    });

    if (!student || student.companyId !== companyId) {
      throw new NotFoundException('Student not found');
    }

    // Build where clause with proper Prisma syntax
    const sessionWhere: any = {};
    if (fromDate || toDate) {
      sessionWhere.sessionDate = {};
      if (fromDate) sessionWhere.sessionDate.gte = fromDate;
      if (toDate) sessionWhere.sessionDate.lte = toDate;
    }

    const whereClause: any = {
      studentId,
      companyId,
    };

    // Only add session filter if we have date filters
    if (Object.keys(sessionWhere).length > 0) {
      whereClause.session = sessionWhere;
    }

    const records = await this.prisma.attendanceRecord.findMany({
      where: whereClause,
      include: {
        session: true,
      },
      orderBy: { recordedAt: 'desc' },
      take: 1000, // Prevent loading massive datasets
    });

    const holidayDates = await this.getHolidayDatesInRange(
      companyId,
      fromDate,
      toDate,
    );
    // Calculate attendance statistics
    const stats = {
      total: records.length,
      present: records.filter((r) => r.status === 'PRESENT').length,
      absent: records.filter((r) => r.status === 'ABSENT').length,
      late: records.filter((r) => r.status === 'LATE').length,
      leave: records.filter((r) => r.status === 'LEAVE').length,
      attendancePercentage:
        records.length > 0
          ? (
              ((records.filter((r) => r.status === 'PRESENT').length +
                records.filter((r) => r.status === 'LATE').length / 2) /
                records.length) *
              100
            ).toFixed(2)
          : '0.00',
      excludedHolidaysCount: holidayDates.size,
    };

    return {
      data: records,
      statistics: stats,
    };
  }

  async getCurrentStudentAttendanceOverview(companyId: string, userId: string) {
    const student = await this.prisma.studentProfile.findFirst({
      where: {
        companyId,
        userId,
        isActive: true,
      },
    });

    if (!student) {
      throw new NotFoundException('Student profile not found');
    }

    const report = await this.getStudentAttendanceReport(student.id, companyId);
    const attendancePercentage = Number(
      report.statistics.attendancePercentage || 0,
    );

    return {
      studentId: student.id,
      attendancePercentage,
      summary: report.statistics,
      recent: report.data.slice(0, 10),
    };
  }

  async getClassAttendanceReport(sessionId: string, companyId: string) {
    const session = await this.getSession(sessionId, companyId);

    const records = await this.prisma.attendanceRecord.findMany({
      where: {
        sessionId,
        companyId,
        // Only include records for active students
        studentProfile: {
          isActive: true,
        },
      },
      include: {
        studentProfile: {
          include: {
            user: true,
          },
        },
      },
      orderBy: { recordedAt: 'desc' },
      take: 500, // Prevent loading massive datasets
    });

    const stats = {
      total: records.length,
      present: records.filter((r) => r.status === 'PRESENT').length,
      absent: records.filter((r) => r.status === 'ABSENT').length,
      late: records.filter((r) => r.status === 'LATE').length,
      leave: records.filter((r) => r.status === 'LEAVE').length,
      attendancePercentage:
        records.length > 0
          ? (
              ((records.filter((r) => r.status === 'PRESENT').length +
                records.filter((r) => r.status === 'LATE').length / 2) /
                records.length) *
              100
            ).toFixed(2)
          : '0.00',
    };

    return {
      session,
      records,
      statistics: stats,
    };
  }

  async deleteSession(sessionId: string, companyId: string) {
    const session = await this.getSession(sessionId, companyId);
    await this.ensureNotFrozen(
      companyId,
      session.sectionId || undefined,
      session.sessionDate,
    );

    return this.prisma.attendanceSession.delete({
      where: { id: sessionId },
    });
  }

  async freezeAttendanceMonth(
    companyId: string,
    approvedByUserId: string,
    dto: FreezeAttendanceMonthDto,
  ) {
    return (this.prisma as any).attendanceMonthFreeze.upsert({
      where: {
        companyId_sectionId_month_year: {
          companyId,
          sectionId: dto.sectionId,
          month: dto.month,
          year: dto.year,
        },
      },
      update: {
        status: 'LOCKED',
        approvedByUserId,
        approvedAt: new Date(),
      },
      create: {
        id: uuidv4(),
        companyId,
        sectionId: dto.sectionId,
        month: dto.month,
        year: dto.year,
        status: 'LOCKED',
        approvedByUserId,
      },
    });
  }

  async markMedicalLeave(
    sessionId: string,
    companyId: string,
    dto: MarkMedicalLeaveDto,
  ) {
    const session = await this.getSession(sessionId, companyId);
    await this.ensureNotFrozen(
      companyId,
      session.sectionId || undefined,
      session.sessionDate,
    );
    const existing = await this.prisma.attendanceRecord.findUnique({
      where: { sessionId_studentId: { sessionId, studentId: dto.studentId } },
    });
    if (existing) {
      return this.prisma.attendanceRecord.update({
        where: { id: existing.id },
        data: {
          status: 'LEAVE',
          remark: dto.remark,
          isMedicalLeave: true,
          medicalDocumentUrl: dto.medicalDocumentUrl,
        } as any,
      });
    }
    return this.prisma.attendanceRecord.create({
      data: {
        id: uuidv4(),
        sessionId,
        studentId: dto.studentId,
        companyId,
        status: 'LEAVE',
        remark: dto.remark,
        isMedicalLeave: true,
        medicalDocumentUrl: dto.medicalDocumentUrl,
      } as any,
    });
  }

  async markOnDutyAttendance(
    sessionId: string,
    companyId: string,
    dto: MarkOdAttendanceDto,
  ) {
    return this.markAttendance(sessionId, companyId, {
      studentId: dto.studentId,
      status: 'OD' as any,
      remark: dto.remark,
    });
  }

  async detectProxyAttendanceAnomalies(companyId: string, date: Date) {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(startOfDay);
    endOfDay.setHours(23, 59, 59, 999);
    const records = await this.prisma.attendanceRecord.findMany({
      where: {
        companyId,
        session: { sessionDate: { gte: startOfDay, lte: endOfDay } },
      },
      include: { session: true },
      orderBy: [{ studentId: 'asc' }, { session: { sectionId: 'asc' } as any }],
    });

    const byStudent = new Map<string, any[]>();
    for (const r of records) {
      const list = byStudent.get(r.studentId) || [];
      list.push(r);
      byStudent.set(r.studentId, list);
    }
    const anomalies: any[] = [];
    byStudent.forEach((list, studentId) => {
      const sections = new Set(
        list.map((x) => x.session.sectionId).filter(Boolean),
      );
      if (sections.size > 1) {
        anomalies.push({
          studentId,
          sectionIds: Array.from(sections),
          recordIds: list.map((x) => x.id),
        });
      }
    });
    return { date: startOfDay, anomalyCount: anomalies.length, anomalies };
  }

  async createCondonationRequest(
    companyId: string,
    dto: CreateCondonationRequestDto,
  ) {
    return (this.prisma as any).attendanceCondonationRequest.create({
      data: { id: uuidv4(), companyId, ...dto, status: 'PENDING' },
    });
  }

  async reviewCondonationRequest(
    companyId: string,
    requestId: string,
    dto: ReviewCondonationRequestDto,
  ) {
    const req = await (
      this.prisma as any
    ).attendanceCondonationRequest.findFirst({
      where: { id: requestId, companyId },
    });
    if (!req) throw new NotFoundException('Condonation request not found');
    const updated = await (
      this.prisma as any
    ).attendanceCondonationRequest.update({
      where: { id: requestId },
      data: {
        status: dto.status,
        reviewRemark: dto.reviewRemark ?? null,
      },
    });
    if (dto.status === 'APPROVED') {
      await this.prisma.attendanceRecord.updateMany({
        where: { companyId, studentId: req.studentId },
        data: {
          isCondoned: true,
          condonationPercent: req.requestedPercent,
        } as any,
      });
    }
    return updated;
  }

  async exportSectionAttendance(
    companyId: string,
    sectionId: string,
    fromDate?: Date,
    toDate?: Date,
  ) {
    const sessions: any[] = await this.prisma.attendanceSession.findMany(<any>{
      where: {
        companyId,
        sectionId,
        sessionDate: {
          gte: fromDate || new Date('2000-01-01'),
          lte: toDate || new Date('2999-12-31'),
        },
      },
      include: { records: true },
      orderBy: { sessionDate: 'asc' },
    });
    const csv = [
      'sessionDate,sessionType,studentId,status,remark',
      ...sessions.flatMap((s: any) =>
        s.records.map(
          (r: any) =>
            `${s.sessionDate.toISOString()},${s.sessionType},${r.studentId},${r.status},"${(r.remark || '').replace(/"/g, '""')}"`,
        ),
      ),
    ].join('\n');
    const textRollCall = sessions
      .map(
        (s: any) =>
          `Date: ${s.sessionDate.toISOString()} Type: ${s.sessionType}\n${s.records.map((r: any) => `${r.studentId} - ${r.status}`).join('\n')}\n`,
      )
      .join('\n');

    const folder = join(process.cwd(), 'uploads', 'attendance-exports');
    await fs.mkdir(folder, { recursive: true });
    const stamp = Date.now();
    const csvPath = join(folder, `section-${sectionId}-${stamp}.csv`);
    const pdfPath = join(folder, `section-${sectionId}-${stamp}.pdf`);
    await fs.writeFile(csvPath, csv, 'utf-8');
    await fs.writeFile(pdfPath, textRollCall, 'utf-8');
    return {
      csvUrl: `/uploads/attendance-exports/section-${sectionId}-${stamp}.csv`,
      pdfUrl: `/uploads/attendance-exports/section-${sectionId}-${stamp}.pdf`,
    };
  }

  async getFacultyAttendanceSummary(
    companyId: string,
    fromDate?: Date,
    toDate?: Date,
  ) {
    const slots = await this.prisma.timetableSlot.findMany({
      where: { companyId, facultyMasterId: { not: null } },
    });
    const sessions = await this.prisma.attendanceSession.findMany({
      where: {
        companyId,
        sessionDate: {
          gte: fromDate || new Date('2000-01-01'),
          lte: toDate || new Date('2999-12-31'),
        },
      },
    });
    const byFaculty = new Map<
      string,
      { scheduled: number; conducted: number }
    >();
    for (const slot of slots) {
      const key = String(slot.facultyMasterId);
      const existing = byFaculty.get(key) || { scheduled: 0, conducted: 0 };
      existing.scheduled += 1;
      byFaculty.set(key, existing);
    }
    for (const s of sessions) {
      if (!s.timetableSlotId) continue;
      const slot = slots.find((x) => x.id === s.timetableSlotId);
      if (!slot?.facultyMasterId) continue;
      const key = String(slot.facultyMasterId);
      const existing = byFaculty.get(key) || { scheduled: 0, conducted: 0 };
      existing.conducted += 1;
      byFaculty.set(key, existing);
    }
    return Array.from(byFaculty.entries()).map(([facultyMasterId, v]) => ({
      facultyMasterId,
      scheduledSessions: v.scheduled,
      conductedSessions: v.conducted,
    }));
  }

  async getAggregateAttendanceReport(
    companyId: string,
    fromDate?: Date,
    toDate?: Date,
  ) {
    const records = await this.prisma.attendanceRecord.findMany({
      where: {
        companyId,
        session: {
          sessionDate: {
            gte: fromDate || new Date('2000-01-01'),
            lte: toDate || new Date('2999-12-31'),
          },
        },
      },
      include: { session: true, studentProfile: true },
    });
    const total = records.length;
    const present = records.filter((r) =>
      ['PRESENT', 'LATE', 'OD'].includes(r.status),
    ).length;
    const byDept = new Map<string, { total: number; present: number }>();
    for (const r of records) {
      const dept = r.studentProfile.departmentId || 'UNKNOWN';
      const row = byDept.get(dept) || { total: 0, present: 0 };
      row.total += 1;
      if (['PRESENT', 'LATE', 'OD'].includes(r.status)) row.present += 1;
      byDept.set(dept, row);
    }
    return {
      totalRecords: total,
      overallPercentage:
        total > 0 ? Number(((present / total) * 100).toFixed(2)) : 0,
      departmentBreakdown: Array.from(byDept.entries()).map(
        ([departmentId, v]) => ({
          departmentId,
          total: v.total,
          percentage:
            v.total > 0 ? Number(((v.present / v.total) * 100).toFixed(2)) : 0,
        }),
      ),
    };
  }

  private buildSessionWhere(companyId: string, date?: string) {
    const where: any = { companyId };

    if (!date) {
      return where;
    }

    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(startOfDay);
    endOfDay.setHours(23, 59, 59, 999);

    where.sessionDate = {
      gte: startOfDay,
      lte: endOfDay,
    };

    return where;
  }

  private async dispatchSameDayAbsentAlert(
    companyId: string,
    studentId: string,
  ) {
    const student: any = await this.prisma.studentProfile.findUnique(<any>{
      where: { id: studentId },
      include: {
        user: true,
        parentMaps: {
          include: { parent: { include: { user: true } } },
        },
      },
    });
    if (!student || student.companyId !== companyId) return;

    const parentUsers = (student as any).parentMaps
      ?.map((m: any) => m.parent?.user)
      .filter(Boolean);
    for (const parentUser of parentUsers || []) {
      await (this.prisma as any).attendanceAlertDispatch.create({
        data: {
          id: uuidv4(),
          companyId,
          studentId,
          parentUserId: parentUser.id,
          channel: 'SMS',
          message: `Absent alert: ${student.registrationNo} marked absent today`,
          status: 'DISPATCHED',
          dispatchedAt: new Date(),
        },
      });
      await this.prisma.notification.create({
        data: {
          id: uuidv4(),
          companyId,
          userId: parentUser.id,
          type: 'ATTENDANCE',
          title: 'Same-day absent alert',
          message: `${student.user.firstName} ${student.user.lastName} was marked absent today.`,
        },
      });
    }
  }

  private async getHolidayDatesInRange(
    companyId: string,
    fromDate?: Date,
    toDate?: Date,
  ) {
    if (!fromDate || !toDate) return new Set<string>();
    const holidays = await (this.prisma as any).academicCalendarEvent.findMany({
      where: {
        companyId,
        eventType: 'HOLIDAY',
        startDate: { lte: toDate },
        endDate: { gte: fromDate },
      },
    });
    const set = new Set<string>();
    for (const h of holidays) {
      const cur = new Date(h.startDate);
      const end = new Date(h.endDate);
      while (cur <= end) {
        set.add(cur.toISOString().slice(0, 10));
        cur.setDate(cur.getDate() + 1);
      }
    }
    return set;
  }
}
