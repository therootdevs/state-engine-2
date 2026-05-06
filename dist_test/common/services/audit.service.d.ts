import { PrismaService } from '@/common/database/prisma.service';
export interface AuditLogData {
    userId: string;
    companyId: string;
    action: string;
    entity: string;
    entityId: string;
    oldValues?: Record<string, any>;
    newValues?: Record<string, any>;
    ipAddress?: string;
    userAgent?: string;
    reason?: string;
}
export declare class AuditService {
    private prisma;
    constructor(prisma: PrismaService);
    log(data: AuditLogData): Promise<void>;
    getAuditLogs(companyId: string, entity?: string, skip?: number, take?: number): Promise<({
        user: {
            id: string;
            email: string;
            firstName: string;
            lastName: string;
        };
    } & {
        id: string;
        action: string;
        entity: string;
        entityId: string;
        oldValues: string | null;
        newValues: string | null;
        ipAddress: string | null;
        userAgent: string | null;
        createdAt: Date;
        userId: string;
        companyId: string;
    })[]>;
    getAuditLogsForEntity(companyId: string, entity: string, entityId: string): Promise<({
        user: {
            id: string;
            email: string;
            firstName: string;
            lastName: string;
        };
    } & {
        id: string;
        action: string;
        entity: string;
        entityId: string;
        oldValues: string | null;
        newValues: string | null;
        ipAddress: string | null;
        userAgent: string | null;
        createdAt: Date;
        userId: string;
        companyId: string;
    })[]>;
    countEntityDeletions(companyId: string, entity: string, entityId: string): Promise<number>;
}
