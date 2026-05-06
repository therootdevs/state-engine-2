import { PrismaService } from '@/common/database/prisma.service';
interface BootstrapInput {
    studentId: string;
    companyId: string;
    category: 'GENERAL' | 'SC_ST' | 'OBC';
    admissionDate: Date;
    defaultFeeAmount?: number;
    initialFeePayment?: number;
}
export declare class FinanceBootstrapService {
    private prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    ensureStudentFinanceBootstrap(input: BootstrapInput): Promise<{
        created: boolean;
        reason?: string;
    }>;
    private resolveDefaultFeeAmount;
}
export {};
