import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/common/database/prisma.service';

export interface DefaulterStudent {
  studentId: string;
  userId: string;
  registrationNo: string;
  name: string;
  email: string;
  phone?: string;
  class: string;
  totalFees: number;
  paidFees: number;
  pendingFees: number;
  daysOverdue: number;
  lastPaymentDate?: string;
  paymentHistory: Array<{
    amount: number;
    date: string;
    mode: string;
  }>;
  status: 'critical' | 'warning' | 'due';
}

@Injectable()
export class FinanceDefaultersService {
  constructor(private prisma: PrismaService) {}

  /**
   * Get all defaulters (students with pending fees)
   */
  async getDefaulters(companyId: string, minDaysOverdue = 0) {
    const now = new Date();

    // Get all students
    const students = await this.prisma.studentProfile.findMany({
      where: {
        companyId,
        isActive: true,
      },
      include: {
        user: true,
        enrollments: {
          include: {
            section: true,
          },
        },
      },
    });

    // CRITICAL: Get ALL demands and payments for the company in 2 queries instead of per-student loops
    // This replaces 2N queries (2 per student) with just 2 queries
    const [allDemands, allPayments] = await Promise.all([
      this.prisma.feeDemand.findMany({
        where: { companyId },
      }),
      this.prisma.feePayment.findMany({
        where: { companyId },
        orderBy: { paymentDate: 'desc' },
      }),
    ]);

    // Index demands and payments by studentId for O(1) lookup
    const demandsByStudent = new Map<string, any[]>();
    const paymentsByStudent = new Map<string, any[]>();

    for (const demand of allDemands) {
      if (!demandsByStudent.has(demand.studentId)) {
        demandsByStudent.set(demand.studentId, []);
      }
      demandsByStudent.get(demand.studentId)!.push(demand);
    }

    for (const payment of allPayments) {
      if (!paymentsByStudent.has(payment.studentId)) {
        paymentsByStudent.set(payment.studentId, []);
      }
      paymentsByStudent.get(payment.studentId)!.push(payment);
    }

    // Compute defaulters in memory
    const defaulters: DefaulterStudent[] = [];

    for (const student of students) {
      const demands = demandsByStudent.get(student.id) || [];
      const payments = paymentsByStudent.get(student.id) || [];

      const totalDemand = demands.reduce((sum, d) => sum + d.amount, 0);
      const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
      const pendingFees = totalDemand - totalPaid;

      // Only include if there are pending fees
      if (pendingFees > 0) {
        // Calculate days overdue
        const overdueDemands = demands.filter(
          (d) => d.dueDate < now && d.status !== 'PAID',
        );
        const daysOverdue =
          overdueDemands.length > 0
            ? Math.floor(
                (now.getTime() - overdueDemands[0].dueDate.getTime()) /
                  (1000 * 60 * 60 * 24),
              )
            : 0;

        if (daysOverdue >= minDaysOverdue) {
          // Determine status
          let status: 'critical' | 'warning' | 'due' = 'due';
          if (daysOverdue > 30) {
            status = 'critical';
          } else if (daysOverdue > 0) {
            status = 'warning';
          }

          defaulters.push({
            studentId: student.id,
            userId: student.userId,
            registrationNo: student.registrationNo,
            name: `${student.user.firstName} ${student.user.lastName}`,
            email: student.user.email,
            phone: student.user.phone || undefined,
            class: student.studentClass,
            totalFees: totalDemand,
            paidFees: totalPaid,
            pendingFees,
            daysOverdue,
            lastPaymentDate: payments[0]?.paymentDate?.toISOString(),
            paymentHistory: payments.slice(0, 5).map((p) => ({
              amount: p.amount,
              date: p.paymentDate.toISOString(),
              mode: p.paymentMethod,
            })),
            status,
          });
        }
      }
    }

    // Sort by days overdue (critical first)
    return defaulters.sort((a, b) => b.daysOverdue - a.daysOverdue);
  }

  /**
   * Get defaulters with statistics
   * CRITICAL: Fetch all data once (no redundant queries)
   */
  async getDefaultersWithStats(companyId: string) {
    const now = new Date();

    // Get all students
    const students = await this.prisma.studentProfile.findMany({
      where: {
        companyId,
        isActive: true,
      },
      include: {
        user: true,
        enrollments: {
          include: {
            section: true,
          },
        },
      },
    });

    // CRITICAL: Fetch ALL data at once (4 queries total: students, demands, payments, count)
    const [allDemands, allPayments, totalStudentCount] = await Promise.all([
      this.prisma.feeDemand.findMany({
        where: { companyId },
      }),
      this.prisma.feePayment.findMany({
        where: { companyId },
        orderBy: { paymentDate: 'desc' },
      }),
      this.prisma.studentProfile.count({
        where: { companyId, isActive: true },
      }),
    ]);

    // Index demands and payments by studentId for O(1) lookup
    const demandsByStudent = new Map<string, any[]>();
    const paymentsByStudent = new Map<string, any[]>();

    for (const demand of allDemands) {
      if (!demandsByStudent.has(demand.studentId)) {
        demandsByStudent.set(demand.studentId, []);
      }
      demandsByStudent.get(demand.studentId)!.push(demand);
    }

    for (const payment of allPayments) {
      if (!paymentsByStudent.has(payment.studentId)) {
        paymentsByStudent.set(payment.studentId, []);
      }
      paymentsByStudent.get(payment.studentId)!.push(payment);
    }

    // Compute defaulters in memory
    const defaulters: DefaulterStudent[] = [];

    for (const student of students) {
      const demands = demandsByStudent.get(student.id) || [];
      const payments = paymentsByStudent.get(student.id) || [];

      const totalDemand = demands.reduce((sum, d) => sum + d.amount, 0);
      const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
      const pendingFees = totalDemand - totalPaid;

      // Only include if there are pending fees
      if (pendingFees > 0) {
        // Calculate days overdue
        const overdueDemands = demands.filter(
          (d) => d.dueDate < now && d.status !== 'PAID',
        );
        const daysOverdue =
          overdueDemands.length > 0
            ? Math.floor(
                (now.getTime() - overdueDemands[0].dueDate.getTime()) /
                  (1000 * 60 * 60 * 24),
              )
            : 0;

        // Only include if overdue
        if (daysOverdue >= 0) {
          // Determine status
          let status: 'critical' | 'warning' | 'due' = 'due';
          if (daysOverdue > 30) {
            status = 'critical';
          } else if (daysOverdue > 0) {
            status = 'warning';
          }

          defaulters.push({
            studentId: student.id,
            userId: student.userId,
            registrationNo: student.registrationNo,
            name: `${student.user.firstName} ${student.user.lastName}`,
            email: student.user.email,
            phone: student.user.phone || undefined,
            class: student.studentClass,
            totalFees: totalDemand,
            paidFees: totalPaid,
            pendingFees,
            daysOverdue,
            lastPaymentDate: payments[0]?.paymentDate?.toISOString(),
            paymentHistory: payments.slice(0, 5).map((p) => ({
              amount: p.amount,
              date: p.paymentDate.toISOString(),
              mode: p.paymentMethod,
            })),
            status,
          });
        }
      }
    }

    // Sort by days overdue (critical first)
    defaulters.sort((a, b) => b.daysOverdue - a.daysOverdue);

    // Compute statistics
    const totalOutstanding = defaulters.reduce(
      (sum, d) => sum + d.pendingFees,
      0,
    );
    const criticalCount = defaulters.filter(
      (d) => d.status === 'critical',
    ).length;
    const warningCount = defaulters.filter(
      (d) => d.status === 'warning',
    ).length;

    const totalFees = allDemands.reduce((sum, d) => sum + d.amount, 0);
    const totalPaid = allPayments.reduce((sum, p) => sum + p.amount, 0);
    const collectionPercentage =
      totalFees > 0 ? Math.round((totalPaid / totalFees) * 100) : 0;

    // Average days overdue
    const averageOverdueDays =
      defaulters.length > 0
        ? Math.round(
            defaulters.reduce((sum, d) => sum + d.daysOverdue, 0) /
              defaulters.length,
          )
        : 0;

    return {
      defaulters,
      stats: {
        totalStudents: totalStudentCount,
        totalOutstanding,
        criticalDefaulters: criticalCount,
        warningDefaulters: warningCount,
        collectionPercentage,
        averageOverdueDays,
      },
    };
  }

  /**
   * Send payment reminder to student
   */
  async sendPaymentReminder(
    email: string,
    studentName: string,
    pendingAmount: number,
  ) {
    // This would integrate with an email service
    console.log(
      `Sending reminder to ${email} for ${studentName}: ৳${pendingAmount}`,
    );

    // TODO: Integrate with email service (e.g., SendGrid, Nodemailer)
    return {
      status: 'success',
      message: `Reminder sent to ${email}`,
      email,
      timestamp: new Date(),
    };
  }

  /**
   * Get defaulters report
   */
  async getDefaultersReport(companyId: string) {
    const defaulters = await this.getDefaulters(companyId);

    // Group by status
    const byStatus = {
      critical: defaulters.filter((d) => d.status === 'critical'),
      warning: defaulters.filter((d) => d.status === 'warning'),
      due: defaulters.filter((d) => d.status === 'due'),
    };

    // Calculate trends
    const totalPending = defaulters.reduce((sum, d) => sum + d.pendingFees, 0);
    const criticalAmount = byStatus.critical.reduce(
      (sum, d) => sum + d.pendingFees,
      0,
    );

    return {
      reportDate: new Date(),
      summary: {
        totalDefaulters: defaulters.length,
        totalPendingAmount: totalPending,
        criticalCount: byStatus.critical.length,
        warningCount: byStatus.warning.length,
        dueCount: byStatus.due.length,
        criticalAmountPercentage:
          totalPending > 0
            ? Math.round((criticalAmount / totalPending) * 100)
            : 0,
      },
      byStatus,
      topDefaulters: defaulters
        .sort((a, b) => b.pendingFees - a.pendingFees)
        .slice(0, 10),
    };
  }
}
