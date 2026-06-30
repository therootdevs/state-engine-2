import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/common/database/prisma.service';

@Injectable()
export class StudentProfileService {
  constructor(private prisma: PrismaService) {}

  /**
   * Get student profile with aggregated data from multiple modules
   * Includes: attendance stats, fee status, academic performance, recent activity
   */
  async getStudentProfile(studentId: string, companyId: string) {
    // Fetch student profile
    const student = await this.prisma.studentProfile.findFirst({
      where: {
        id: studentId,
        companyId,
        isActive: true,
      },
      include: {
        user: true,
        enrollments: {
          include: {
            section: {
              include: {
                department: true,
              },
            },
          },
        },
      },
    });

    if (!student) {
      throw new NotFoundException('Student not found');
    }

    // Fetch attendance stats
    const attendanceStats = await this.getAttendanceStats(studentId, companyId);

    // Fetch fee status
    const feeStatus = await this.getFeesStatus(studentId, companyId);

    // Fetch recent activity
    const recentActivity = await this.getRecentActivity(studentId, companyId);

    // Fetch academic stats
    const academicStats = await this.getAcademicStats(studentId, companyId);

    return {
      student: {
        id: student.id,
        userId: student.userId,
        registrationNo: student.registrationNo,
        name: `${student.user.firstName} ${student.user.lastName}`,
        firstName: student.user.firstName,
        lastName: student.user.lastName,
        email: student.user.email,
        phone: student.user.phone,
        avatar: student.user.avatar,
        dateOfBirth: student.dateOfBirth,
        gender: student.gender,
        studentClass: student.studentClass,
        rollNumber: student.rollNumber,
        admissionDate: student.admissionDate,
        enrollments: student.enrollments.map((e) => ({
          sectionId: e.sectionId,
          sectionName: e.section.name,
          departmentId: e.section.department.id,
          departmentName: e.section.department.name,
          enrollmentDate: e.enrollmentDate,
        })),
      },
      attendanceStats,
      feeStatus,
      academicStats,
      recentActivity,
    };
  }

  /**
   * Get attendance statistics for student
   */
  private async getAttendanceStats(studentId: string, companyId: string) {
    const records = await this.prisma.attendanceRecord.findMany({
      where: {
        studentId,
        companyId,
      },
      include: {
        session: true,
      },
    });

    const total = records.length;
    const present = records.filter((r) => r.status === 'PRESENT').length;
    const absent = records.filter((r) => r.status === 'ABSENT').length;
    const late = records.filter((r) => r.status === 'LATE').length;
    const leave = records.filter((r) => r.status === 'LEAVE').length;

    const attendancePercentage =
      total > 0 ? Math.round((present / total) * 100) : 0;

    return {
      totalDays: total,
      present,
      absent,
      late,
      leave,
      attendancePercentage,
      status:
        attendancePercentage >= 75
          ? 'GOOD'
          : attendancePercentage >= 60
            ? 'WARNING'
            : 'CRITICAL',
    };
  }

  /**
   * Get fee status for student
   */
  private async getFeesStatus(studentId: string, companyId: string) {
    const demands = await this.prisma.feeDemand.findMany({
      where: {
        studentId,
        companyId,
      },
    });

    const payments = await this.prisma.feePayment.findMany({
      where: {
        studentId,
        companyId,
      },
      orderBy: {
        paymentDate: 'desc',
      },
      take: 5,
    });

    const totalDemand = demands.reduce((sum, d) => sum + d.amount, 0);
    const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
    const pendingFees = totalDemand - totalPaid;

    // Calculate overdue days
    const now = new Date();
    const overdueDemand = demands.find(
      (d) => d.dueDate < now && d.status !== 'PAID',
    );
    const daysOverdue = overdueDemand
      ? Math.floor(
          (now.getTime() - overdueDemand.dueDate.getTime()) /
            (1000 * 60 * 60 * 24),
        )
      : 0;

    return {
      totalFees: totalDemand,
      paidFees: totalPaid,
      pendingFees,
      daysOverdue,
      paymentPercentage:
        totalDemand > 0 ? Math.round((totalPaid / totalDemand) * 100) : 0,
      status:
        pendingFees === 0
          ? 'CLEARED'
          : daysOverdue > 30
            ? 'CRITICAL'
            : daysOverdue > 0
              ? 'OVERDUE'
              : 'PENDING',
      recentPayments: payments.map((p) => ({
        amount: p.amount,
        date: p.paymentDate,
        method: p.paymentMethod,
      })),
    };
  }

  /**
   * Get academic statistics for student
   */
  private async getAcademicStats(studentId: string, companyId: string) {
    const results = await this.prisma.result.findMany({
      where: {
        studentId,
        company: { id: companyId },
      },
      include: {
        exam: true,
      },
    });

    if (results.length === 0) {
      return {
        totalExamsAppeared: 0,
        averageMarks: 0,
        highestScore: 0,
        lowestScore: 0,
        passedCount: 0,
        failedCount: 0,
        overallGrade: 'N/A',
      };
    }

    const passed = results.filter((r) => r.isPassed).length;
    const failed = results.filter((r) => !r.isPassed).length;
    const marks = results.map((r) => r.marksObtained);
    const average = marks.reduce((a, b) => a + b, 0) / marks.length;

    return {
      totalExamsAppeared: results.length,
      averageMarks: Math.round(average * 100) / 100,
      highestScore: Math.max(...marks),
      lowestScore: Math.min(...marks),
      passedCount: passed,
      failedCount: failed,
      overallGrade:
        average >= 70 ? 'A' : average >= 60 ? 'B' : average >= 50 ? 'C' : 'D',
    };
  }

  /**
   * Get recent activity (attendance, fees, grades, enrollment)
   */
  private async getRecentActivity(studentId: string, companyId: string) {
    const activities: any[] = [];

    // Recent attendance
    const latestAttendance = await this.prisma.attendanceRecord.findMany({
      where: { studentId, companyId },
      orderBy: { recordedAt: 'desc' },
      take: 2,
      include: { session: true },
    });

    latestAttendance.forEach((a) => {
      activities.push({
        type: 'ATTENDANCE',
        title: `Marked ${a.status.toLowerCase()}`,
        date: a.recordedAt,
        details: new Date(a.session.sessionDate).toLocaleDateString(),
      });
    });

    // Recent payments
    const latestPayments = await this.prisma.feePayment.findMany({
      where: { studentId, companyId },
      orderBy: { paymentDate: 'desc' },
      take: 2,
    });

    latestPayments.forEach((p) => {
      activities.push({
        type: 'FEE_PAYMENT',
        title: `Fee paid`,
        date: p.paymentDate,
        details: `৳${p.amount} via ${p.paymentMethod}`,
      });
    });

    // Recent exam results
    const latestResults = await this.prisma.result.findMany({
      where: { studentId, company: { id: companyId } },
      orderBy: { createdAt: 'desc' },
      take: 2,
      include: { exam: true },
    });

    latestResults.forEach((r) => {
      activities.push({
        type: 'EXAM_RESULT',
        title: `${r.exam.name}: ${r.marksObtained}/${r.exam.totalMarks}`,
        date: r.createdAt,
        details: r.isPassed ? 'PASSED' : 'FAILED',
      });
    });

    // Sort by date descending and return top 6
    return (activities as any[])
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 6)
      .map((a) => ({
        id: Math.random().toString(36).substr(2, 9),
        ...a,
      }));
  }

  /**
   * Get attendance statistics - standalone endpoint
   */
  async getAttendanceStatsOnly(studentId: string, companyId: string) {
    const student = await this.prisma.studentProfile.findFirst({
      where: { id: studentId, companyId: companyId },
    });

    if (!student) {
      throw new NotFoundException('Student not found');
    }

    return this.getAttendanceStats(studentId, companyId);
  }

  /**
   * Get fee status - standalone endpoint
   */
  async getFeeStatusOnly(studentId: string, companyId: string) {
    const student = await this.prisma.studentProfile.findFirst({
      where: { id: studentId, companyId },
    });

    if (!student) {
      throw new NotFoundException('Student not found');
    }

    return this.getFeesStatus(studentId, companyId);
  }
}
