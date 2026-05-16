import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/common/database/prisma.service';
import {
  MapTenantDomainDto,
  UpdateTenantModuleDto,
} from '@/modules/platform/tenant-management/dto/tenant-management.dto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class TenantManagementService {
  constructor(private readonly prisma: PrismaService) {}

  async suspendTenant(companyId: string) {
    return this.setTenantStatus(companyId, false, 'SUSPENDED');
  }

  async activateTenant(companyId: string) {
    return this.setTenantStatus(companyId, true, 'ACTIVATED');
  }

  async listTenantModules(companyId: string) {
    const modules = await (this.prisma as any).tenantModule.findMany({
      where: { companyId },
      orderBy: [{ moduleKey: 'asc' }],
    });

    return { companyId, modules };
  }

  async updateTenantModule(
    companyId: string,
    moduleKey: string,
    dto: UpdateTenantModuleDto,
  ) {
    const normalizedKey = moduleKey.trim().toLowerCase();

    const moduleConfig = await (this.prisma as any).tenantModule.upsert({
      where: {
        companyId_moduleKey: {
          companyId,
          moduleKey: normalizedKey,
        },
      },
      update: {
        isEnabled: dto.isEnabled,
        metadata: {
          updatedReason: dto.reason || null,
          updatedAt: new Date().toISOString(),
        },
      },
      create: {
        id: uuidv4(),
        companyId,
        moduleKey: normalizedKey,
        isEnabled: dto.isEnabled,
        metadata: {
          createdReason: dto.reason || null,
        },
      },
    });

    await (this.prisma as any).tenantLifecycleEvent.create({
      data: {
        id: uuidv4(),
        companyId,
        eventType: dto.isEnabled ? 'MODULE_ENABLED' : 'MODULE_DISABLED',
        payload: { moduleKey: normalizedKey, reason: dto.reason || null },
      },
    });

    return moduleConfig;
  }

  async mapTenantDomain(companyId: string, dto: MapTenantDomainDto) {
    const existing = await (this.prisma as any).tenantDomain.findFirst({
      where: {
        domain: dto.domain.toLowerCase().trim(),
      },
    });

    if (existing && existing.companyId !== companyId) {
      throw new NotFoundException(
        'Domain is already mapped to a different tenant',
      );
    }

    if (dto.isPrimary) {
      await (this.prisma as any).tenantDomain.updateMany({
        where: { companyId, isPrimary: true },
        data: { isPrimary: false },
      });
    }

    return (this.prisma as any).tenantDomain.upsert({
      where: {
        companyId_domain: {
          companyId,
          domain: dto.domain.toLowerCase().trim(),
        },
      },
      update: { isPrimary: !!dto.isPrimary, isVerified: false },
      create: {
        id: uuidv4(),
        companyId,
        domain: dto.domain.toLowerCase().trim(),
        isPrimary: !!dto.isPrimary,
        isVerified: false,
      },
    });
  }

  private async setTenantStatus(
    companyId: string,
    isActive: boolean,
    eventType: string,
  ) {
    const company = await this.prisma.company.findUnique({
      where: { id: companyId },
      select: { id: true },
    });
    if (!company) {
      throw new NotFoundException('Tenant not found');
    }

    const updated = await this.prisma.company.update({
      where: { id: companyId },
      data: { isActive },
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
        eventType,
        payload: { isActive },
      },
    });

    return updated;
  }
}
