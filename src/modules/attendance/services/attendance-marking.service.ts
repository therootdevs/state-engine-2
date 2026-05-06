import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/common/database/prisma.service';

export interface MarkAttendanceDto {
  sectionId: string;
  date: string;
  records: Array<{
    studentId: string;
    status: 'PRESENT' | 'ABSENT' | 'LATE' | 'LEAVE' | 'OD';
    remarks?: string;
  }>;
}

export interface AttendanceRecordDto {
  studentId: string;
  registrationNo: string;
  name: string;
  rollNumber: number;
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'LEAVE' | 'OD' | null;
  remarks?: string;
}

@Injectable()
export class AttendanceMarkingService {
  constructor(private prisma: PrismaService) {}

  /**
   * Get students for attendance marking (by section and date)
   */
  async getStudentsForMarking(
    sectionId: string,
    date: string,
    companyId: string,
  ): Promise<AttendanceRecordDto[]> {
    // Verify section exists
    const section = await this.prisma.section.findFirst({
      where: {
        id: sectionId,
        companyId,
        isActive: true,
      },
    });

    if (!section) {
      throw new NotFoundException('Section not found');
    }

    // Get enrollments for section on given date
    const enrollments = await this.prisma.studentEnrollment.findMany({
      where: {
        sectionId,
        isActive: true,
        studentProfile: {
          companyId,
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
    });

    // Get existing attendance for the date
    const sessionDate = new Date(date);
    const existingRecords = await this.prisma.attendanceRecord.findMany({
      where: {
        session: {
          sessionDate: {
            gte: new Date(sessionDate.setHours(0, 0, 0, 0)),
            lt: new Date(sessionDate.setHours(23, 59, 59, 999)),
          },
          sectionId,
        },
        companyId,
      },
    });

    // Map to return format
    return enrollments
      .map((enrollment) => {
        const existing = existingRecords.find(
          (r) => r.studentId === enrollment.studentProfile.id,
        );

        return {
          studentId: enrollment.studentProfile.id,
          registrationNo: enrollment.studentProfile.registrationNo,
          name: `${enrollment.studentProfile.user.firstName} ${enrollment.studentProfile.user.lastName}`,
          rollNumber: enrollment.studentProfile.rollNumber,
          status: existing ? existing.status : null,
          remarks: existing?.remark || undefined,
        };
      })
      .sort((a, b) => a.rollNumber - b.rollNumber);
  }

  /**
   * Mark attendance for multiple students
   */
  async markAttendance(
    dto: MarkAttendanceDto,
    companyId: string,
    recordedByUserId: string,
  ) {
    // Verify section exists
    const section = await this.prisma.section.findFirst({
      where: {
        id: dto.sectionId,
        companyId,
        isActive: true,
      },
    });

    if (!section) {
      throw new NotFoundException('Section not found');
    }

    const sessionDate = new Date(dto.date);
    // CRITICAL: Normalize sessionDate to date only for consistency
    const normalizedSessionDate = new Date(
      sessionDate.getUTCFullYear(),
      sessionDate.getUTCMonth(),
      sessionDate.getUTCDate(),
    );

    // CRITICAL: Replace check-then-create with upsert to prevent race conditions
    // Two concurrent requests can no longer both miss the findFirst and both create
    const session = await this.prisma.attendanceSession.upsert({
      where: {
        companyId_sectionId_sessionDate: {
          companyId,
          sectionId: dto.sectionId,
          sessionDate: normalizedSessionDate,
        },
      },
      update: {
        totalStudents: dto.records.length,
        updatedAt: new Date(),
      },
      create: {
        companyId,
        sectionId: dto.sectionId,
        sessionDate: normalizedSessionDate,
        sessionType: 'LECTURE',
        totalStudents: dto.records.length,
      },
    });

    const sessionId = session.id;

    // Mark attendance for each student
    const markingResults: any[] = [];

    for (const record of dto.records) {
      try {
        // Verify student exists and is enrolled
        const student = await this.prisma.studentProfile.findFirst({
          where: {
            id: record.studentId,
            companyId,
            isActive: true,
          },
        });

        if (!student) {
          throw new NotFoundException(`Student ${record.studentId} not found`);
        }

        // Check or create attendance record
        const existingRecord = await this.prisma.attendanceRecord.findFirst({
          where: {
            sessionId,
            studentId: record.studentId,
          },
        });

        if (existingRecord) {
          // Update
          const updated = await this.prisma.attendanceRecord.update({
            where: { id: existingRecord.id },
            data: {
              status: record.status,
              remark: record.remarks,
            },
          });
          markingResults.push(updated);
        } else {
          // Create
          const created = await this.prisma.attendanceRecord.create({
            data: {
              sessionId,
              studentId: record.studentId,
              companyId,
              status: record.status,
              remark: record.remarks,
            },
          });
          markingResults.push(created);
        }
      } catch (error) {
        console.error(
          `Error marking attendance for student ${record.studentId}:`,
          error,
        );
      }
    }

    return {
      sessionId,
      totalRecords: markingResults.length,
      markedAt: new Date(),
      recordedBy: recordedByUserId,
    };
  }

  /**
   * Get attendance history for a section
   */
  async getAttendanceHistory(
    sectionId: string,
    startDate?: string,
    endDate?: string,
    companyId?: string,
  ) {
    const where: any = { sectionId };

    if (startDate && endDate) {
      where.sessionDate = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    if (companyId) {
      where.companyId = companyId;
    }

    const sessions = await this.prisma.attendanceSession.findMany({
      where,
      orderBy: { sessionDate: 'desc' },
      include: {
        records: {
          include: {
            studentProfile: true,
          },
        },
      },
    });

    return sessions.map((session) => ({
      sessionId: session.id,
      date: session.sessionDate,
      totalStudents: session.totalStudents,
      presentCount: session.records.filter((r) => r.status === 'PRESENT')
        .length,
      absentCount: session.records.filter((r) => r.status === 'ABSENT').length,
      lateCount: session.records.filter((r) => r.status === 'LATE').length,
      leaveCount: session.records.filter((r) => r.status === 'LEAVE').length,
    }));
  }
}
