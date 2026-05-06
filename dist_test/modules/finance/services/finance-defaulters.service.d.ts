import { PrismaService } from '@/common/database/prisma.service';
export interface DefaulterStudent {
    studentId: string;
    userId: string;
    registrationNo: string;
    name: string;
    email: string;
    phone?: string;
    class: string;
    totalFees: number;
    paidFees: number;
    pendingFees: number;
    daysOverdue: number;
    lastPaymentDate?: string;
    paymentHistory: Array<{
        amount: number;
        date: string;
        mode: string;
    }>;
    status: 'critical' | 'warning' | 'due';
}
export declare class FinanceDefaultersService {
    private prisma;
    constructor(prisma: PrismaService);
    getDefaulters(companyId: string, minDaysOverdue?: number): Promise<DefaulterStudent[]>;
    getDefaultersWithStats(companyId: string): Promise<{
        defaulters: DefaulterStudent[];
        stats: {
            totalStudents: number;
            totalOutstanding: number;
            criticalDefaulters: number;
            warningDefaulters: number;
            collectionPercentage: number;
            averageOverdueDays: number;
        };
    }>;
    sendPaymentReminder(email: string, studentName: string, pendingAmount: number): Promise<{
        status: string;
        message: string;
        email: string;
        timestamp: Date;
    }>;
    getDefaultersReport(companyId: string): Promise<{
        reportDate: Date;
        summary: {
            totalDefaulters: number;
            totalPendingAmount: number;
            criticalCount: number;
            warningCount: number;
            dueCount: number;
            criticalAmountPercentage: number;
        };
        byStatus: {
            critical: DefaulterStudent[];
            warning: DefaulterStudent[];
            due: DefaulterStudent[];
        };
        topDefaulters: DefaulterStudent[];
    }>;
}
