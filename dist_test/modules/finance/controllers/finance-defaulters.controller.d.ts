import { FinanceDefaultersService } from '@/modules/finance/services/finance-defaulters.service';
export declare class FinanceDefaultersController {
    private defaultersService;
    constructor(defaultersService: FinanceDefaultersService);
    getDefaulters(companyId: string): Promise<{
        data: {
            defaulters: import("@/modules/finance/services/finance-defaulters.service").DefaulterStudent[];
            stats: {
                totalStudents: number;
                totalOutstanding: number;
                criticalDefaulters: number;
                warningDefaulters: number;
                collectionPercentage: number;
                averageOverdueDays: number;
            };
        };
        meta: {
            totalDefaulters: number;
            criticalCount: number;
            warningCount: number;
        };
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
            critical: import("@/modules/finance/services/finance-defaulters.service").DefaulterStudent[];
            warning: import("@/modules/finance/services/finance-defaulters.service").DefaulterStudent[];
            due: import("@/modules/finance/services/finance-defaulters.service").DefaulterStudent[];
        };
        topDefaulters: import("@/modules/finance/services/finance-defaulters.service").DefaulterStudent[];
    }>;
    sendReminder(body: {
        email: string;
        studentName: string;
        pendingAmount: number;
    }): Promise<{
        status: string;
        message: string;
        email: string;
        timestamp: Date;
    }>;
}
