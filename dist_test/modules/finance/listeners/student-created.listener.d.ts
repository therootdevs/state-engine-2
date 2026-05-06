import { FinanceBootstrapService } from '@/modules/finance/services/finance-bootstrap.service';
export declare class StudentCreatedListener {
    private bootstrapService;
    private logger;
    constructor(bootstrapService: FinanceBootstrapService);
    handleStudentCreated(payload: any): Promise<void>;
}
