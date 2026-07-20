import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '@/common/database/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { v4 as uuidv4 } from 'uuid';
import { Cron, CronExpression } from '@nestjs/schedule';
import * as XLSX from 'xlsx';
import * as nodemailer from 'nodemailer';
import { join } from 'path';
import { promises as fs } from 'fs';
import {
  RunTenantOnboardingDto,
  UpsertInstituteSettingsDto,
  UpsertSystemConfigDto,
} from '@/modules/admin/dtos/admin.dto';

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async getInstituteSettings(companyId: string) {
    return (this.prisma as any).instituteSetting.findUnique({
      where: { companyId },
    });
  }

  async upsertInstituteSettings(
    companyId: string,
    dto: UpsertInstituteSettingsDto,
  ) {
    return (this.prisma as any).instituteSetting.upsert({
      where: { companyId },
      update: dto,
      create: { id: uuidv4(), companyId, ...dto },
    });
  }

  async getSystemConfig(companyId: string) {
    return (this.prisma as any).systemConfig.findUnique({
      where: { companyId },
    });
  }

  async upsertSystemConfig(companyId: string, dto: UpsertSystemConfigDto) {
    return (this.prisma as any).systemConfig.upsert({
      where: { companyId },
      update: dto,
      create: { id: uuidv4(), companyId, ...dto },
    });
  }

  async upsertNotificationTriggers(
    companyId: string,
    triggers: Array<{ eventKey: string; isEnabled: boolean }>,
  ) {
    return Promise.all(
      triggers.map((item) =>
        (this.prisma as any).notificationTriggerConfig.upsert({
          where: { companyId_eventKey: { companyId, eventKey: item.eventKey } },
          update: { isEnabled: item.isEnabled },
          create: {
            id: uuidv4(),
            companyId,
            eventKey: item.eventKey,
            isEnabled: item.isEnabled,
          },
        }),
      ),
    );
  }

  async listNotificationTriggers(companyId: string) {
    return (this.prisma as any).notificationTriggerConfig.findMany({
      where: { companyId },
      orderBy: { eventKey: 'asc' },
    });
  }

  async setTwoFactorEnabled(
    companyId: string,
    userId: string,
    enabled: boolean,
  ) {
    return (this.prisma as any).adminUserSecuritySetting.upsert({
      where: { userId },
      update: { twoFactorEnabled: enabled },
      create: { id: uuidv4(), companyId, userId, twoFactorEnabled: enabled },
    });
  }

  async requestAdminOtp(identifier: string) {
    const key = identifier.trim().toLowerCase();
    const user = await this.prisma.user.findFirst({
      where: { OR: [{ email: key }, { id: identifier }] },
      include: { userRoles: { include: { role: true } } },
    });
    if (!user) throw new NotFoundException('User not found');
    const hasAdmin = (user.userRoles || []).some(
      (x) => String(x.role?.name || '').toUpperCase() === 'ADMIN',
    );
    if (!hasAdmin)
      throw new UnauthorizedException('Only admin users can use admin OTP');
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    const challenge = await (this.prisma as any).adminOtpChallenge.create({
      data: {
        id: uuidv4(),
        companyId: user.companyId,
        userId: user.id,
        otpCode: otp,
        purpose: 'LOGIN_2FA',
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      },
    });
    return {
      challengeId: challenge.id,
      expiresAt: challenge.expiresAt,
      otpCode: otp,
    };
  }

  async verifyAdminOtp(
    challengeId: string,
    otpCode: string,
    ipAddress?: string,
    userAgent?: string,
  ) {
    const challenge = await (this.prisma as any).adminOtpChallenge.findUnique({
      where: { id: challengeId },
    });
    if (!challenge) throw new NotFoundException('OTP challenge not found');
    if (challenge.verifiedAt) throw new BadRequestException('OTP already used');
    if (new Date(challenge.expiresAt).getTime() < Date.now()) {
      throw new BadRequestException('OTP expired');
    }
    if (String(challenge.otpCode) !== String(otpCode)) {
      throw new UnauthorizedException('Invalid OTP');
    }
    await (this.prisma as any).adminOtpChallenge.update({
      where: { id: challengeId },
      data: { verifiedAt: new Date() },
    });

    const sessionId = uuidv4();
    await (this.prisma as any).adminSession.create({
      data: {
        id: sessionId,
        companyId: challenge.companyId,
        userId: challenge.userId,
        isActive: true,
        ipAddress: ipAddress || null,
        userAgent: userAgent || null,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
    });

    const user = await this.prisma.user.findUnique({
      where: { id: challenge.userId },
    });
    const accessToken = this.jwtService.sign({
      id: user?.id,
      email: user?.email,
      companyId: user?.companyId,
      sessionId,
    });
    return { accessToken, sessionId };
  }

  async listActiveSessions(companyId: string) {
    return (this.prisma as any).adminSession.findMany({
      where: { companyId, isActive: true, revokedAt: null },
      orderBy: { lastSeenAt: 'desc' },
    });
  }

  async forceLogoutSession(
    companyId: string,
    sessionId: string,
    revokedByUserId: string,
  ) {
    return (this.prisma as any).adminSession.updateMany({
      where: { id: sessionId, companyId },
      data: { isActive: false, revokedAt: new Date(), revokedByUserId },
    });
  }

  async addIpAllowlist(companyId: string, cidrOrIp: string, notes?: string) {
    return (this.prisma as any).adminIpAllowlist.upsert({
      where: { companyId_cidrOrIp: { companyId, cidrOrIp } },
      update: { isActive: true, notes: notes ?? null },
      create: {
        id: uuidv4(),
        companyId,
        cidrOrIp,
        notes: notes ?? null,
        isActive: true,
      },
    });
  }

  async listIpAllowlist(companyId: string) {
    return (this.prisma as any).adminIpAllowlist.findMany({
      where: { companyId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async removeIpAllowlist(companyId: string, id: string) {
    return (this.prisma as any).adminIpAllowlist.deleteMany({
      where: { id, companyId },
    });
  }

  async createApprovalDelegation(companyId: string, dto: any) {
    return (this.prisma as any).approvalDelegation.create({
      data: {
        id: uuidv4(),
        companyId,
        ...dto,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
        isActive: true,
      },
    });
  }

  async getActiveDelegations(companyId: string, userId?: string) {
    const now = new Date();
    return (this.prisma as any).approvalDelegation.findMany({
      where: {
        companyId,
        isActive: true,
        startDate: { lte: now },
        endDate: { gte: now },
        ...(userId
          ? { OR: [{ delegatorUserId: userId }, { delegateUserId: userId }] }
          : {}),
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async runTenantOnboarding(dto: RunTenantOnboardingDto) {
    return this.prisma.$transaction(async (tx) => {
      const company = await tx.company.create({
        data: {
          id: uuidv4(),
          name: dto.companyName,
          companyCode: dto.companyCode,
          email: `${dto.companyCode.toLowerCase()}@erp.local`,
          isActive: true,
        },
      });
      const branch = await tx.branch.create({
        data: {
          id: uuidv4(),
          companyId: company.id,
          name: dto.branchName,
          code: `${dto.companyCode}-B1`,
        },
      });
      const department = await tx.department.create({
        data: {
          id: uuidv4(),
          companyId: company.id,
          branchId: branch.id,
          name: dto.departmentName,
          code: dto.departmentCode,
          isActive: true,
        },
      });
      const start = new Date(new Date().getFullYear(), 5, 1);
      const end = new Date(new Date().getFullYear() + 1, 4, 31);
      const academicYear = await (tx as any).academicYear.create({
        data: {
          id: uuidv4(),
          companyId: company.id,
          name: dto.academicYearName,
          startDate: start,
          endDate: end,
          isActive: true,
        },
      });
      const semester = await (tx as any).semester.create({
        data: {
          id: uuidv4(),
          companyId: company.id,
          academicYearId: academicYear.id,
          number: dto.semesterNumber,
          name: dto.semesterName,
          startDate: start,
          endDate: end,
          isActive: true,
        },
      });
      return {
        company,
        branch,
        department,
        academicYear,
        semester,
        feePolicyName: dto.feePolicyName || null,
      };
    });
  }

  async getLiveDashboardKpis(companyId: string) {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);

    const [enrolledToday, attendanceToday, feesToday, pendingApprovals] =
      await Promise.all([
        this.prisma.studentEnrollment.count({
          where: { companyId, createdAt: { gte: start, lte: end } },
        }),
        this.prisma.attendanceRecord.findMany({
          where: { companyId, createdAt: { gte: start, lte: end } },
          select: { status: true },
        }),
        this.prisma.feePayment.aggregate({
          where: {
            companyId,
            paymentDate: { gte: start, lte: end },
            approvalStatus: 'APPROVED',
          },
          _sum: { amount: true },
        }),
        Promise.all([
          this.prisma.workflowInstance.count({
            where: { companyId, state: 'PENDING' as any },
          }),
          (this.prisma as any).financeWaiverRequest.count({
            where: { companyId, status: 'PENDING' },
          }),
          (this.prisma as any).facultyLeaveRequest.count({
            where: { companyId, status: 'PENDING' },
          }),
          this.prisma.leaveRequest.count({
            where: { companyId, status: 'PENDING' as any },
          }),
        ]).then((arr) => arr.reduce((s, v) => s + Number(v || 0), 0)),
      ]);

    const presentLike = attendanceToday.filter((r) =>
      ['PRESENT', 'LATE', 'OD'].includes(String(r.status).toUpperCase()),
    ).length;
    const attendancePct = attendanceToday.length
      ? Math.round((presentLike / attendanceToday.length) * 100)
      : 0;

    return {
      totalEnrolledStudentsToday: enrolledToday,
      attendancePercentToday: attendancePct,
      feeCollectedToday: Number(feesToday._sum.amount || 0),
      pendingApprovalsCount: pendingApprovals,
    };
  }

  async getExamResultAnalytics(companyId: string) {
    const results = await this.prisma.result.findMany({
      where: { companyId },
      include: { exam: true, studentProfile: true },
      take: 20000,
    });
    const total = results.length || 1;
    const pass = results.filter((r) => r.grade !== 'F').length;
    const byGrade = new Map<string, number>();
    let sum = 0;
    for (const r of results) {
      const g = String(r.grade || 'NA');
      byGrade.set(g, (byGrade.get(g) || 0) + 1);
      sum += Number(r.marksObtained || 0);
    }
    return {
      passPercent: Math.round((pass / total) * 100),
      averageMarks: Number((sum / total).toFixed(2)),
      gradeDistribution: Array.from(byGrade.entries()).map(
        ([grade, count]) => ({
          grade,
          count,
        }),
      ),
    };
  }

  async getDepartmentComparativePerformance(companyId: string) {
    const results = await this.prisma.result.findMany({
      where: { companyId },
      include: { studentProfile: true },
      take: 50000,
    });
    const agg = new Map<
      string,
      { total: number; pass: number; marks: number }
    >();
    for (const r of results) {
      const dept = r.studentProfile.departmentId || 'UNKNOWN';
      const row = agg.get(dept) || { total: 0, pass: 0, marks: 0 };
      row.total += 1;
      row.pass += r.grade === 'F' ? 0 : 1;
      row.marks += Number(r.marksObtained || 0);
      agg.set(dept, row);
    }
    return Array.from(agg.entries()).map(([departmentId, v]) => ({
      departmentId,
      passPercent: v.total ? Math.round((v.pass / v.total) * 100) : 0,
      avgMarks: v.total ? Number((v.marks / v.total).toFixed(2)) : 0,
      totalResults: v.total,
    }));
  }

  async getAttritionReport(companyId: string) {
    const dropped = await this.prisma.studentProfile.findMany({
      where: {
        companyId,
        lifecycleStatus: { in: ['DROPPED_OUT', 'RUSTICATED'] as any },
      },
      include: { user: true },
      orderBy: { updatedAt: 'desc' },
    });
    return {
      total: dropped.length,
      students: dropped.map((s) => ({
        id: s.id,
        name: `${s.user.firstName} ${s.user.lastName}`,
        registrationNo: s.registrationNo,
        lifecycleStatus: s.lifecycleStatus,
        updatedAt: s.updatedAt,
      })),
    };
  }

  async getTnpPlacementReport(companyId: string) {
    const apps = await (this.prisma as any).tnpApplication.findMany({
      where: { companyId },
      include: { job: true },
    });
    const offered = apps.filter(
      (a: any) => String(a.status).toUpperCase() === 'OFFERED',
    );
    const byCompany = new Map<string, { count: number; total: number }>();
    for (const a of offered) {
      const key = String(a.job?.companyName || 'UNKNOWN');
      const row = byCompany.get(key) || { count: 0, total: 0 };
      row.count += 1;
      row.total += Number(a.job?.packageLpa || 0);
      byCompany.set(key, row);
    }
    const avgPkg =
      offered.length > 0
        ? Number(
            (
              offered.reduce(
                (s: number, a: any) => s + Number(a.job?.packageLpa || 0),
                0,
              ) / offered.length
            ).toFixed(2),
          )
        : 0;
    return {
      offerCount: offered.length,
      averagePackageLpa: avgPkg,
      companyWise: Array.from(byCompany.entries()).map(([companyName, v]) => ({
        companyName,
        offerCount: v.count,
        avgPackageLpa: v.count ? Number((v.total / v.count).toFixed(2)) : 0,
      })),
    };
  }

  async getFacultyWorkloadUtilization(companyId: string) {
    const snapshots = await (
      this.prisma as any
    ).facultyWorkloadSnapshot.findMany({
      where: { companyId },
      orderBy: { generatedAt: 'desc' },
      take: 5000,
    });
    const byEmp = new Map<string, any>();
    for (const s of snapshots) {
      byEmp.set(s.employeeProfileId, s);
    }
    return Array.from(byEmp.values()).map((s: any) => ({
      employeeProfileId: s.employeeProfileId,
      plannedHoursPerWeek: Number(s.assignedHoursPerWeek || 0),
      deliveredHoursPerWeek: Number(s.actualHoursPerWeek || 0),
      utilizationPercent:
        Number(s.assignedHoursPerWeek || 0) > 0
          ? Math.round(
              (Number(s.actualHoursPerWeek || 0) /
                Number(s.assignedHoursPerWeek || 1)) *
                100,
            )
          : 0,
      generatedAt: s.generatedAt,
    }));
  }

  async getInventoryConsumptionReport(companyId: string) {
    const [items, logs] = await Promise.all([
      (this.prisma as any).inventoryItem.findMany({ where: { companyId } }),
      (this.prisma as any).inventoryLog.findMany({ where: { companyId } }),
    ]);
    const lowStock = items.filter(
      (i: any) =>
        Number(i.quantityOnHand || 0) <= Number(i.minimumQuantity || 0),
    );
    const consumption = logs
      .filter((l: any) => String(l.transactionType).toUpperCase() === 'OUT')
      .reduce((s: number, l: any) => s + Number(l.quantity || 0), 0);
    return {
      lowStockItems: lowStock,
      totalLowStockCount: lowStock.length,
      totalConsumedQuantity: consumption,
    };
  }

  private async writeXlsx(companyId: string, baseName: string, rows: any[]) {
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'report');
    const buffer = XLSX.write(wb, {
      type: 'buffer',
      bookType: 'xlsx',
    }) as Buffer;
    const dir = join(process.cwd(), 'uploads', 'reports', companyId);
    await fs.mkdir(dir, { recursive: true });
    const fileName = `${baseName}-${Date.now()}.xlsx`;
    await fs.writeFile(join(dir, fileName), buffer);
    return `/uploads/reports/${companyId}/${fileName}`;
  }

  async buildCustomReport(
    companyId: string,
    entity: string,
    format: 'xlsx' | 'json' = 'xlsx',
  ) {
    const map: Record<string, () => Promise<any[]>> = {
      students: async () =>
        this.prisma.studentProfile.findMany({
          where: { companyId },
          take: 10000,
        }),
      payments: async () =>
        this.prisma.feePayment.findMany({ where: { companyId }, take: 10000 }),
      attendance: async () =>
        this.prisma.attendanceRecord.findMany({
          where: { companyId },
          take: 10000,
        }),
      results: async () =>
        this.prisma.result.findMany({ where: { companyId }, take: 10000 }),
      inventory: async () =>
        (this.prisma as any).inventoryLog.findMany({
          where: { companyId },
          take: 10000,
        }),
    };
    const rows = await (map[entity] || map.students)();
    if (format === 'json') return { entity, rows };
    const fileUrl = await this.writeXlsx(
      companyId,
      `custom-${entity}`,
      rows as any[],
    );
    return { entity, format, fileUrl, count: rows.length };
  }

  async exportNaacAisheTemplates(companyId: string) {
    const [students, faculty, results] = await Promise.all([
      this.prisma.studentProfile.count({
        where: { companyId, isActive: true },
      }),
      this.prisma.employeeProfile.count({
        where: { companyId, isActive: true },
      }),
      this.prisma.result.count({ where: { companyId } }),
    ]);
    const rows = [
      { metric: 'TOTAL_ACTIVE_STUDENTS', value: students },
      { metric: 'TOTAL_ACTIVE_FACULTY', value: faculty },
      { metric: 'TOTAL_RESULTS_RECORDS', value: results },
    ];
    const fileUrl = await this.writeXlsx(
      companyId,
      'naac-aishe-template',
      rows,
    );
    return { fileUrl, rows };
  }

  async sendScheduledWeeklySummaryEmails() {
    const companies = await this.prisma.company.findMany({
      where: { isActive: true },
    });
    for (const c of companies) {
      const kpi = await this.getLiveDashboardKpis(c.id);
      const subject = `Weekly ERP Summary - ${c.name}`;
      const text = `Enrolled today: ${kpi.totalEnrolledStudentsToday}\nAttendance% today: ${kpi.attendancePercentToday}\nFee collected today: ${kpi.feeCollectedToday}\nPending approvals: ${kpi.pendingApprovalsCount}`;

      const cfg = await (this.prisma as any).systemConfig.findUnique({
        where: { companyId: c.id },
      });
      const to = c.email;
      if (!to) continue;
      const transporter = nodemailer.createTransport({
        host: cfg?.smtpHost || process.env.SMTP_HOST || 'smtp.gmail.com',
        port: Number(cfg?.smtpPort || process.env.SMTP_PORT || 587),
        secure: false,
        auth: {
          user: cfg?.smtpUser || process.env.SMTP_USER,
          pass: cfg?.smtpPassword || process.env.SMTP_PASS,
        },
      });
      await transporter.sendMail({
        from: cfg?.smtpUser || process.env.SMTP_USER,
        to,
        subject,
        text,
      });
    }
    return { sent: companies.length };
  }

  @Cron(CronExpression.EVERY_WEEK)
  async runWeeklySummaryScheduler() {
    await this.sendScheduledWeeklySummaryEmails();
  }
}
