import { FinanceService } from '@/modules/finance/services/finance.service';
export declare class ReceiptDispatchListener {
    private financeService;
    private logger;
    constructor(financeService: FinanceService);
    handleReceiptDispatch(payload: {
        paymentId: string;
        companyId: string;
        receiptNo: string;
    }): Promise<void>;
}
