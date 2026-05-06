import { PrismaService } from '@/common/database/prisma.service';
import { FinanceBootstrapService } from '@/modules/finance/services/finance-bootstrap.service';
export declare class FinanceReconciliationService {
    private prisma;
    private bootstrapService;
    private readonly logger;
    constructor(prisma: PrismaService, bootstrapService: FinanceBootstrapService);
    reconcileMissingStudentFinance(): Promise<void>;
}
