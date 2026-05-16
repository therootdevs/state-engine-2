import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/common/database/prisma.service';

@Injectable()
export class PlatformAnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async getPlatformSummary() {
    const [
      totalTenants,
      activeTenants,
      totalUsers,
      totalStudents,
      totalEmployees,
      activeSubscriptions,
    ] = await Promise.all([
      this.prisma.company.count(),
      this.prisma.company.count({ where: { isActive: true } }),
      this.prisma.user.count(),
      this.prisma.studentProfile.count(),
      this.prisma.employeeProfile.count(),
      (this.prisma as any).tenantSubscription.count({
        where: { status: 'ACTIVE' },
      }),
    ]);

    return {
      totals: {
        totalTenants,
        activeTenants,
        suspendedTenants: totalTenants - activeTenants,
        totalUsers,
        totalStudents,
        totalEmployees,
        activeSubscriptions,
      },
      generatedAt: new Date().toISOString(),
    };
  }

  async getTenantUsage(companyId: string) {
    const [users, students, employees, modules] = await Promise.all([
      this.prisma.user.count({ where: { companyId } }),
      this.prisma.studentProfile.count({ where: { companyId } }),
      this.prisma.employeeProfile.count({ where: { companyId } }),
      (this.prisma as any).tenantModule.findMany({
        where: { companyId },
        select: { moduleKey: true, isEnabled: true },
      }),
    ]);

    return {
      companyId,
      usage: {
        users,
        students,
        employees,
      },
      modules,
      generatedAt: new Date().toISOString(),
    };
  }
}
