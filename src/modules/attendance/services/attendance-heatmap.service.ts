import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/common/database/prisma.service';
import * as XLSX from 'xlsx';
import { join } from 'path';
import { promises as fs } from 'fs';

export interface HeatmapDay {
  date: string;
  presentCount: number;
  absentCount: number;
  lateCount: number;
  leaveCount: number;
  totalStudents: number;
  attendancePercentage: number;
}

export interface StudentAttendanceRow {
  studentId: string;
  name: string;
  rollNumber: number;
  registrationNo: string;
  attendancePercentage: number;
  presentCount: number;
  absentCount: number;
  lateCount: number;
  leaveCount: number;
  status: 'good' | 'warning' | 'critical';
  attendance: Array<'P' | 'A' | 'L' | 'E' | '-'>;
}

@Injectable()
export class AttendanceHeatmapService {
  constructor(private prisma: PrismaService) {}

  /**
   * Get attendance heatmap for a section in a given month
   */
  async getHeatmapData(
    sectionId: string,
    month: string, // Format: YYYY-MM
    companyId: string,
  ) {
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

    // Parse month (e.g., "2026-04")
    const [year, monthNum] = month.split('-').map(Number);
    const startDate = new Date(year, monthNum - 1, 1);
    const endDate = new Date(year, monthNum, 0, 23, 59, 59, 999);

    // Get all attendance sessions for the month
    const sessions = await this.prisma.attendanceSession.findMany({
      where: {
        sectionId,
        companyId,
        sessionDate: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        records: true,
      },
      orderBy: {
        sessionDate: 'asc',
      },
    });

    // Group by date and calculate stats
    const dateMap = new Map<string, any>();

    sessions.forEach((session) => {
      const dateKey = session.sessionDate.toISOString().split('T')[0];

      if (!dateMap.has(dateKey)) {
        dateMap.set(dateKey, {
          date: dateKey,
          presentCount: 0,
          absentCount: 0,
          lateCount: 0,
          leaveCount: 0,
          totalStudents: 0,
        });
      }

      const entry = dateMap.get(dateKey);
      entry.totalStudents = Math.max(
        entry.totalStudents,
        session.totalStudents,
      );

      session.records.forEach((record) => {
        if (record.status === 'PRESENT') entry.presentCount++;
        else if (record.status === 'ABSENT') entry.absentCount++;
        else if (record.status === 'LATE') entry.lateCount++;
        else if (record.status === 'LEAVE') entry.leaveCount++;
      });
    });

    // Convert to heatmap format with attendance percentage
    const heatmapDays: HeatmapDay[] = Array.from(dateMap.values()).map(
      (entry) => ({
        ...entry,
        attendancePercentage:
          entry.totalStudents > 0
            ? Math.round(
                ((entry.presentCount + entry.lateCount) / entry.totalStudents) *
                  100,
              )
            : 0,
      }),
    );

    // Get student-wise attendance for the month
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

    // Get all attendance records for these students in the month
    const allRecords = await this.prisma.attendanceRecord.findMany({
      where: {
        companyId,
        session: {
          sectionId,
          sessionDate: {
            gte: startDate,
            lte: endDate,
          },
        },
        studentId: {
          in: enrollments.map((e) => e.studentProfile.id),
        },
      },
      include: {
        session: true,
      },
      orderBy: {
        session: {
          sessionDate: 'asc',
        },
      },
    });

    // Group records by student
    const studentRecordsMap = new Map<string, any[]>();
    allRecords.forEach((record) => {
      if (!studentRecordsMap.has(record.studentId)) {
        studentRecordsMap.set(record.studentId, []);
      }
      studentRecordsMap.get(record.studentId)!.push(record);
    });

    // Calculate student-wise stats
    const studentAttendance: StudentAttendanceRow[] = enrollments.map(
      (enrollment) => {
        const records =
          studentRecordsMap.get(enrollment.studentProfile.id) || [];

        const presentCount = records.filter(
          (r) => r.status === 'PRESENT',
        ).length;
        const absentCount = records.filter((r) => r.status === 'ABSENT').length;
        const lateCount = records.filter((r) => r.status === 'LATE').length;
        const leaveCount = records.filter((r) => r.status === 'LEAVE').length;
        const total = records.length;

        const attendancePercentage =
          total > 0
            ? Math.round(((presentCount + lateCount) / total) * 100)
            : 0;

        // Generate attendance array (P/A/L/E/-)
        const attendance: Array<'P' | 'A' | 'L' | 'E' | '-'> = heatmapDays.map(
          (day) => {
            const record = records.find(
              (r) =>
                r.session.sessionDate.toISOString().split('T')[0] === day.date,
            );

            if (!record) return '-';
            if (record.status === 'PRESENT') return 'P';
            if (record.status === 'ABSENT') return 'A';
            if (record.status === 'LATE') return 'L';
            if (record.status === 'LEAVE') return 'E';
            return '-';
          },
        );

        return {
          studentId: enrollment.studentProfile.id,
          name: `${enrollment.studentProfile.user.firstName} ${enrollment.studentProfile.user.lastName}`,
          rollNumber: enrollment.studentProfile.rollNumber,
          registrationNo: enrollment.studentProfile.registrationNo,
          attendancePercentage,
          presentCount,
          absentCount,
          lateCount,
          leaveCount,
          status:
            attendancePercentage >= 75
              ? 'good'
              : attendancePercentage >= 60
                ? 'warning'
                : 'critical',
          attendance,
        };
      },
    );

    return {
      heatmapDays,
      studentAttendance,
      stats: {
        totalStudents: enrollments.length,
        averageAttendance: Math.round(
          studentAttendance.reduce(
            (sum, s) => sum + s.attendancePercentage,
            0,
          ) / studentAttendance.length,
        ),
        criticalCount: studentAttendance.filter((s) => s.status === 'critical')
          .length,
        warningCount: studentAttendance.filter((s) => s.status === 'warning')
          .length,
      },
    };
  }

  /**
   * Get monthly summary for all sections
   */
  async getMonthlyAttendanceSummary(month: string, companyId: string) {
    const [year, monthNum] = month.split('-').map(Number);
    const startDate = new Date(year, monthNum - 1, 1);
    const endDate = new Date(year, monthNum, 0, 23, 59, 59, 999);

    const sections = await this.prisma.section.findMany({
      where: {
        companyId,
        isActive: true,
      },
    });

    const sectionSummaries = await Promise.all(
      sections.map(async (section) => {
        const sessions = await this.prisma.attendanceSession.findMany({
          where: {
            sectionId: section.id,
            companyId,
            sessionDate: {
              gte: startDate,
              lte: endDate,
            },
          },
          include: {
            records: true,
          },
        });

        if (sessions.length === 0) {
          return {
            sectionId: section.id,
            sectionName: section.name,
            totalSessions: 0,
            totalStudents: 0,
            averageAttendance: 0,
          };
        }

        const totalSessions = sessions.length;
        const totalRecords = sessions.reduce(
          (sum, s) => sum + s.records.length,
          0,
        );
        const presentCount = sessions.reduce(
          (sum, s) =>
            sum + s.records.filter((r) => r.status === 'PRESENT').length,
          0,
        );

        return {
          sectionId: section.id,
          sectionName: section.name,
          totalSessions,
          totalStudents: totalRecords,
          averageAttendance:
            totalRecords > 0
              ? Math.round((presentCount / totalRecords) * 100)
              : 0,
        };
      }),
    );

    return sectionSummaries;
  }

  async exportHeatmap(
    sectionId: string,
    month: string,
    companyId: string,
    format: 'xlsx' | 'pdf' = 'xlsx',
  ) {
    const data = await this.getHeatmapData(sectionId, month, companyId);
    const dir = join(process.cwd(), 'uploads', 'attendance-heatmap', companyId);
    await fs.mkdir(dir, { recursive: true });

    if (format === 'pdf') {
      const fileName = `heatmap-${sectionId}-${month}-${Date.now()}.pdf`;
      const text = [
        `Attendance Heatmap`,
        `Section: ${sectionId}`,
        `Month: ${month}`,
        `Average Attendance: ${data.stats.averageAttendance}%`,
        ``,
        ...data.heatmapDays.map(
          (d) =>
            `${d.date} P:${d.presentCount} A:${d.absentCount} L:${d.lateCount} E:${d.leaveCount} (${d.attendancePercentage}%)`,
        ),
      ].join('\n');
      await fs.writeFile(join(dir, fileName), text, 'utf-8');
      return {
        fileUrl: `/uploads/attendance-heatmap/${companyId}/${fileName}`,
      };
    }

    const wb = XLSX.utils.book_new();
    const daySheet = XLSX.utils.json_to_sheet(data.heatmapDays);
    const studentSheet = XLSX.utils.json_to_sheet(data.studentAttendance);
    XLSX.utils.book_append_sheet(wb, daySheet, 'daily_heatmap');
    XLSX.utils.book_append_sheet(wb, studentSheet, 'student_attendance');
    const buffer = XLSX.write(wb, {
      type: 'buffer',
      bookType: 'xlsx',
    }) as Buffer;
    const fileName = `heatmap-${sectionId}-${month}-${Date.now()}.xlsx`;
    await fs.writeFile(join(dir, fileName), buffer);
    return { fileUrl: `/uploads/attendance-heatmap/${companyId}/${fileName}` };
  }
}
