import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/common/database/prisma.service';

@Injectable()
export class PlatformService {
  constructor(private readonly prisma: PrismaService) {}

  async tenantContext(companyId: string) {
    const company = await this.prisma.company.findUnique({
      where: { id: companyId },
      select: {
        id: true,
        companyCode: true,
        name: true,
        email: true,
        country: true,
        isActive: true,
        createdAt: true,
      },
    });

    if (!company) {
      throw new NotFoundException('Tenant not found');
    }

    const plan = process.env.SAAS_PLAN || 'growth';
    const planFeatures = this.resolvePlanFeatures(plan);

    return {
      tenant: company,
      plan: {
        code: plan,
        features: planFeatures,
      },
    };
  }

  private resolvePlanFeatures(plan: string): string[] {
    const matrix: Record<string, string[]> = {
      starter: ['core.erp', 'role.access', 'basic.audit'],
      growth: [
        'core.erp',
        'role.access',
        'basic.audit',
        'api.rate-limit',
        'tenant.metrics',
      ],
      enterprise: [
        'core.erp',
        'role.access',
        'basic.audit',
        'api.rate-limit',
        'tenant.metrics',
        'priority.support',
        'custom.integrations',
      ],
    };

    return matrix[plan] || matrix.growth;
  }
}
