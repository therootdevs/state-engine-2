import { FinanceLedgerService } from '@/modules/finance/services/finance-ledger.service';
export declare class FinanceLedgerController {
    private ledgerService;
    constructor(ledgerService: FinanceLedgerService);
    getLedger(companyId: string, studentId?: string, startDate?: string, endDate?: string): Promise<{
        data: {
            totalFees: number;
            totalPayments: number;
            totalAdjustments: number;
            netBalance: number;
            collectionPercentage: number;
        };
        meta: {
            companyId: string;
            type: string;
            studentId?: undefined;
            startDate?: undefined;
            endDate?: undefined;
            totalTransactions?: undefined;
        };
    } | {
        data: {
            transactions: any[];
            balances: {
                totalFees: any;
                totalPayments: any;
                netBalance: any;
            };
        };
        meta: {
            studentId: string;
            startDate: string | undefined;
            endDate: string | undefined;
            totalTransactions: number;
            companyId?: undefined;
            type?: undefined;
        };
    }>;
    recordPayment(body: {
        studentId: string;
        amount: number;
        paymentMode: string;
        referenceNo?: string;
        remarks?: string;
    }, companyId: string, userId: string): Promise<{
        id: string;
        createdAt: Date;
        companyId: string;
        updatedAt: Date;
        studentId: string;
        amount: number;
        remarks: string | null;
        paymentDate: Date;
        paymentMethod: string;
        transactionId: string | null;
        approvalStatus: import(".prisma/client").$Enums.PaymentApprovalStatus;
        approvalRemarks: string | null;
        approvedAt: Date | null;
        approvedByUserId: string | null;
    }>;
    recordFeeDemand(body: {
        studentId: string;
        amount: number;
        description: string;
        remarks?: string;
    }, companyId: string, userId: string): Promise<{
        id: string;
        createdAt: Date;
        companyId: string;
        updatedAt: Date;
        description: string | null;
        studentId: string;
        status: import(".prisma/client").$Enums.FeePaymentStatus;
        amount: number;
        dueDate: Date;
    }>;
    getAuditTrail(transactionId: string, companyId: string): Promise<{
        transaction: {
            id: string;
            createdAt: Date;
            companyId: string;
            updatedAt: Date;
            description: string;
            studentId: string;
            debit: number;
            credit: number;
            balance: number;
            transactionType: string;
            transactionDate: Date;
        };
        auditTrail: {
            action: string;
            user: string;
            timestamp: Date;
            oldValues: any;
            newValues: any;
        }[];
    }>;
    getFinanceSummary(companyId: string): Promise<{
        data: {
            totalFees: number;
            totalPayments: number;
            totalAdjustments: number;
            netBalance: number;
            collectionPercentage: number;
        };
        meta: {
            companyId: string;
            generatedAt: Date;
        };
    }>;
}
