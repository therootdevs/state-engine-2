import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '@/common/database/prisma.service';
import {
  CreateOrganizationDto,
  UpdateOrganizationCodeDto,
  UpdateOrganizationStatusDto,
} from '@/modules/platform/organization-management/dto/organization.dto';
import { v4 as uuidv4 } from 'uuid';
import * as bcrypt from 'bcrypt';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { IdentityGeneratorService } from '@/common/services/identity-generator.service';

@Injectable()
export class OrganizationManagementService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly eventEmitter: EventEmitter2,
    private readonly identityGenerator: IdentityGeneratorService,
  ) {}

  async listOrganizations() {
    const organizations = await this.prisma.company.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        companyCode: true,
        name: true,
        email: true,
        city: true,
        country: true,
        isActive: true,
        createdAt: true,
      },
    });

    return { data: organizations, total: organizations.length };
  }

  async createOrganization(dto: CreateOrganizationDto) {
    const code =
      dto.organizationCode || (await this.generateOrganizationCode());

    const existingCode = await this.prisma.company.findFirst({
      where: { companyCode: code },
      select: { id: true },
    });
    if (existingCode) {
      throw new ConflictException('Organization code already exists');
    }

    const existingOrgEmail = await this.prisma.company.findUnique({
      where: { email: dto.email.toLowerCase().trim() },
      select: { id: true },
    });
    if (existingOrgEmail) {
      throw new ConflictException('Organization email already exists');
    }

    const existingAdminUser = await this.prisma.user.findUnique({
      where: { email: dto.adminEmail.toLowerCase().trim() },
      select: { id: true },
    });
    if (existingAdminUser) {
      throw new ConflictException('Admin user email already exists');
    }

    const hashedPassword = await bcrypt.hash(dto.adminPassword, 10);

    const result = await this.prisma.$transaction(async (tx) => {
      const company = await tx.company.create({
        data: {
          id: uuidv4(),
          companyCode: code,
          name: dto.name.trim(),
          email: dto.email.toLowerCase().trim(),
          phone: dto.phone,
          city: dto.city,
          country: dto.country,
          isActive: true,
        },
      });

      // Provision a default branch so tenant-scoped branch selectors work immediately.
      await tx.branch.create({
        data: {
          id: uuidv4(),
          companyId: company.id,
          name: `${company.name} Main Campus`,
          code: `${company.companyCode}-MAIN`,
          email: company.email,
          phone: company.phone || undefined,
          address:
            dto.city || dto.country
              ? [dto.city, dto.country].filter(Boolean).join(', ')
              : undefined,
        },
      });

      const adminRole = await tx.role.upsert({
        where: {
          name: `ADMIN_${company.id}`,
        } as any,
        update: {},
        create: {
          id: uuidv4(),
          name: `ADMIN_${company.id}`,
          description: 'Tenant administrator role',
          permissions: ['*'],
          companyId: company.id,
        },
      });

      const superAdminRole = await tx.role.upsert({
        where: {
          name: `SUPER_ADMIN_${company.id}`,
        } as any,
        update: {},
        create: {
          id: uuidv4(),
          name: `SUPER_ADMIN_${company.id}`,
          description: 'Platform super admin role alias',
          permissions: ['platform:*'],
          companyId: company.id,
        },
      });

      const adminId = await this.identityGenerator.generateAdminId(
        company.id,
        tx,
      );

      const user = await tx.user.create({
        data: {
          id: uuidv4(),
          email: dto.adminEmail.toLowerCase().trim(),
          password: hashedPassword,
          firstName: dto.adminFirstName.trim(),
          lastName: dto.adminLastName.trim(),
          companyId: company.id,
          userRoles: {
            create: [
              {
                id: uuidv4(),
                roleId: adminRole.id,
                companyId: company.id,
              },
            ],
          },
        },
      });

      await (tx as any).tenantSubscription.upsert({
        where: { companyId: company.id },
        update: {},
        create: {
          id: uuidv4(),
          companyId: company.id,
          planCode: process.env.SAAS_PLAN || 'growth',
          status: 'ACTIVE',
          moduleEntitlements: {
            admissions: true,
            attendance: true,
            finance: true,
            exams: true,
          },
        },
      });

      await (tx as any).tenantLifecycleEvent.create({
        data: {
          id: uuidv4(),
          companyId: company.id,
          eventType: 'PROVISIONED',
          payload: {
            createdBy: 'platform',
            adminUserId: user.id,
            adminId,
            superAdminRoleTemplateId: superAdminRole.id,
          },
        },
      });

      return {
        organization: company,
        adminIdentity: adminId,
        adminUser: {
          id: user.id,
          email: user.email,
        },
      };
    });

    this.eventEmitter.emit('platform.organization.created', {
      companyId: result.organization.id,
      companyCode: result.organization.companyCode,
    });

    return result;
  }

  async updateOrganizationCode(
    companyId: string,
    dto: UpdateOrganizationCodeDto,
  ) {
    const code = dto.organizationCode.trim().toUpperCase();
    const existing = await this.prisma.company.findFirst({
      where: { companyCode: code, id: { not: companyId } },
      select: { id: true },
    });
    if (existing) {
      throw new ConflictException('Organization code already in use');
    }

    const company = await this.prisma.company.update({
      where: { id: companyId },
      data: { companyCode: code },
      select: {
        id: true,
        companyCode: true,
        name: true,
        updatedAt: true,
      },
    });

    await (this.prisma as any).tenantLifecycleEvent.create({
      data: {
        id: uuidv4(),
        companyId,
        eventType: 'CODE_UPDATED',
        payload: { companyCode: code },
      },
    });

    return company;
  }

  async updateOrganizationStatus(
    companyId: string,
    dto: UpdateOrganizationStatusDto,
  ) {
    const company = await this.prisma.company.findUnique({
      where: { id: companyId },
      select: { id: true, isActive: true },
    });
    if (!company) {
      throw new NotFoundException('Organization not found');
    }

    const updated = await this.prisma.company.update({
      where: { id: companyId },
      data: { isActive: dto.isActive },
      select: {
        id: true,
        companyCode: true,
        isActive: true,
        updatedAt: true,
      },
    });

    await (this.prisma as any).tenantLifecycleEvent.create({
      data: {
        id: uuidv4(),
        companyId,
        eventType: dto.isActive ? 'ACTIVATED' : 'SUSPENDED',
        payload: { previousStatus: company.isActive },
      },
    });

    return updated;
  }

  async deleteOrganization(companyId: string) {
    const company = await this.prisma.company.findUnique({
      where: { id: companyId },
      select: { id: true, isActive: true },
    });
    if (!company) {
      throw new NotFoundException('Organization not found');
    }

    const updated = await this.prisma.company.update({
      where: { id: companyId },
      data: { isActive: false },
      select: {
        id: true,
        companyCode: true,
        name: true,
        isActive: true,
        updatedAt: true,
      },
    });

    await (this.prisma as any).tenantLifecycleEvent.create({
      data: {
        id: uuidv4(),
        companyId,
        eventType: 'DELETED',
        payload: { previousStatus: company.isActive, mode: 'SOFT_DELETE' },
      },
    });

    return updated;
  }

  private async generateOrganizationCode() {
    const companies = await this.prisma.company.findMany({
      select: { companyCode: true },
      take: 5000,
    });

    const numericCodes = companies
      .map((c) => Number.parseInt(String(c.companyCode || ''), 10))
      .filter((n) => Number.isFinite(n) && n > 0);
    const maxCode = numericCodes.length ? Math.max(...numericCodes) : 6418;
    return String(maxCode + 1);
  }
}
