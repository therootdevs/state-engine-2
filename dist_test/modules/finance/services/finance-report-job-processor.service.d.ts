import { PrismaService } from '@/common/database/prisma.service';
export declare class FinanceReportJobProcessorService {
    private prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    processQueuedReportJobs(): Promise<void>;
}
