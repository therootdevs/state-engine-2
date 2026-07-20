import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '@/common/database/prisma.service';

@Injectable()
export class SuperAdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getAuthContext(userId: string, companyId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        userRoles: {
          include: { role: true },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('Super admin user not found');
    }

    const roles = (user.userRoles || []).map((r) =>
      String(r.role?.name || '').toUpperCase(),
    );
    const hasPlatformPermission = (user.userRoles || []).some((r) =>
      (r.role?.permissions || []).includes('platform:*'),
    );

    if (!roles.includes('SUPER_ADMIN') && !hasPlatformPermission) {
      throw new ForbiddenException('SUPER_ADMIN role required');
    }

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      },
      roles,
      activeTenantContext: companyId,
      platformAccess: true,
    };
  }
}
