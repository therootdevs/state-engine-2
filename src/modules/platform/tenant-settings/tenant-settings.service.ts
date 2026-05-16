import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/common/database/prisma.service';
import { UpdateTenantSettingsDto } from '@/modules/platform/tenant-settings/dto/tenant-settings.dto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class TenantSettingsService {
  constructor(private readonly prisma: PrismaService) {}

  async getSettings(companyId: string) {
    const [company, institute, system, subscription] = await Promise.all([
      this.prisma.company.findUnique({
        where: { id: companyId },
        select: {
          id: true,
          name: true,
          companyCode: true,
          email: true,
          city: true,
          country: true,
          isActive: true,
        },
      }),
      (this.prisma as any).instituteSetting.findUnique({
        where: { companyId },
      }),
      (this.prisma as any).systemConfig.findUnique({
        where: { companyId },
      }),
      (this.prisma as any).tenantSubscription.findUnique({
        where: { companyId },
      }),
    ]);

    return { company, institute, system, subscription };
  }

  async updateSettings(companyId: string, dto: UpdateTenantSettingsDto) {
    const [institute, system] = await this.prisma.$transaction([
      (this.prisma as any).instituteSetting.upsert({
        where: { companyId },
        update: {
          instituteName: dto.instituteName,
        },
        create: {
          id: uuidv4(),
          companyId,
          instituteName: dto.instituteName,
        },
      }),
      (this.prisma as any).systemConfig.upsert({
        where: { companyId },
        update: {
          timezone: dto.timezone,
          smtpHost: dto.smtpHost,
          storagePath: dto.storagePath,
        },
        create: {
          id: uuidv4(),
          companyId,
          timezone: dto.timezone,
          smtpHost: dto.smtpHost,
          storagePath: dto.storagePath,
        },
      }),
    ]);

    return { institute, system };
  }
}
