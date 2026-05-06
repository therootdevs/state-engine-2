import { PrismaService } from '@/common/database/prisma.service';
interface TransactionDto {
    studentId: string;
    transactionType: 'payment' | 'fee_charge' | 'adjustment' | 'refund';
    amount: number;
    paymentMode?: string;
    referenceNo?: string;
    description: string;
    remarks?: string;
}
export declare class FinanceLedgerService {
    private prisma;
    constructor(prisma: PrismaService);
    recordPayment(dto: TransactionDto, companyId: string, recordedByUserId: string): Promise<{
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
    recordFeeDemand(dto: TransactionDto, companyId: string, recordedByUserId: string): Promise<{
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
    getStudentLedger(studentId: string, companyId: string, limit?: number): Promise<{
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
    }[]>;
    getTransactionHistory(studentId: string, companyId: string, startDate?: Date, endDate?: Date): Promise<any[]>;
    getFinanceSummary(companyId: string): Promise<{
        totalFees: number;
        totalPayments: number;
        totalAdjustments: number;
        netBalance: number;
        collectionPercentage: number;
    }>;
    private calculateBalance;
    private calculateBalanceInTransaction;
    getTransactionDetails(transactionId: string, companyId: string): Promise<{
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
}
export {};
