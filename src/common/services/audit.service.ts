import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/common/database/prisma.service';
import { v4 as uuidv4 } from 'uuid';

export interface AuditLogData {
  userId: string;
  companyId: string;
  action: string; // e.g., 'DELETE_STUDENT', 'UPDATE_SUBJECT'
  entity: string; // e.g., 'StudentProfile', 'Subject'
  entityId: string;
  oldValues?: Record<string, any>;
  newValues?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
  reason?: string; // Optional: why the action was taken
}

@Injectable()
export class AuditService {
  constructor(private prisma: PrismaService) {}

  async log(data: AuditLogData): Promise<void> {
    try {
      await this.prisma.auditLog.create({
        data: {
          id: uuidv4(),
          userId: data.userId,
          companyId: data.companyId,
          action: data.action,
          entity: data.entity,
          entityId: data.entityId,
          oldValues: data.oldValues ? JSON.stringify(data.oldValues) : null,
          newValues: data.newValues ? JSON.stringify(data.newValues) : null,
          ipAddress: data.ipAddress,
          userAgent: data.userAgent,
        },
      });
    } catch (error) {
      // Log errors but don't throw - audit failures shouldn't break operations
      console.error('Audit log creation failed:', error);
    }
  }

  async getAuditLogs(companyId: string, entity?: string, skip = 0, take = 50) {
    const where: any = { companyId };
    if (entity) {
      where.entity = entity;
    }

    return this.prisma.auditLog.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
    });
  }

  async getAuditLogsForEntity(
    companyId: string,
    entity: string,
    entityId: string,
  ) {
    return this.prisma.auditLog.findMany({
      where: {
        companyId,
        entity,
        entityId,
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async countEntityDeletions(
    companyId: string,
    entity: string,
    entityId: string,
  ): Promise<number> {
    return this.prisma.auditLog.count({
      where: {
        companyId,
        entity,
        entityId,
        action: { contains: 'DELETE' },
      },
    });
  }
}
