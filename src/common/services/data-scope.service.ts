import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/common/database/prisma.service';

@Injectable()
export class DataScopeService {
  constructor(private readonly prisma: PrismaService) {}

  async getScope(
    companyId: string,
    userId: string,
    feature: string,
  ): Promise<'ALL' | 'DEPARTMENT' | 'SELF'> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        employeeProfile: { select: { departmentId: true } },
        userRoles: {
          include: { role: true },
        },
      },
    });

    if (!user || user.companyId !== companyId) return 'SELF';

    const roles = (user.userRoles || []).map((x) =>
      String(x.role?.name || '').toUpperCase(),
    );
    if (roles.includes('ADMIN')) return 'ALL';

    const roleIds = (user.userRoles || []).map((x) => x.roleId);
    if (!roleIds.length) return 'SELF';

    const rows = await this.prisma.rolePermission.findMany({
      where: {
        companyId,
        feature,
        roleId: { in: roleIds },
      },
      select: { dataScope: true },
    });

    const scopes = rows.map((r) => String(r.dataScope || '').toUpperCase());
    if (scopes.includes('ALL')) return 'ALL';
    if (scopes.includes('DEPARTMENT')) return 'DEPARTMENT';
    return 'SELF';
  }
}

