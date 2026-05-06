import { EventEmitter2 } from '@nestjs/event-emitter';
import { PrismaService } from '@/common/database/prisma.service';
export type WorkflowType = 'ENROLLMENT' | 'PAYMENT' | 'EXAM' | 'ATTENDANCE';
export type WorkflowState = 'PENDING' | 'APPROVED' | 'REJECTED' | 'PROCESSING' | 'COMPLETED' | 'CANCELLED';
export interface WorkflowInstance {
    id: string;
    companyId: string;
    type: WorkflowType;
    state: WorkflowState;
    entityType: string;
    entityId: string;
    data: Record<string, any>;
    initiatedBy: string;
    approvedBy?: string;
    createdAt: Date;
    completedAt?: Date;
    transitions: WorkflowTransition[];
    metadata?: Record<string, any>;
}
export interface WorkflowTransition {
    id: string;
    fromState: WorkflowState;
    toState: WorkflowState;
    reason?: string;
    performedBy: string;
    timestamp: Date;
}
export declare class WorkflowEngine {
    private eventEmitter;
    private prisma;
    private readonly logger;
    private workflowConfigs;
    constructor(eventEmitter: EventEmitter2, prisma: PrismaService);
    private initializeConfigs;
    createWorkflow(companyId: string, type: WorkflowType, entityType: string, entityId: string, data: Record<string, any>, initiatedBy: string): Promise<WorkflowInstance>;
    transitionWorkflow(workflowId: string, newState: WorkflowState, performedBy: string, reason?: string): Promise<WorkflowInstance>;
    approveWorkflow(workflowId: string, approvedBy: string, nextState?: WorkflowState): Promise<WorkflowInstance>;
    rejectWorkflow(workflowId: string, rejectedBy: string, reason: string): Promise<WorkflowInstance>;
    getWorkflow(workflowId: string): Promise<WorkflowInstance | undefined>;
    getWorkflowsByType(type: WorkflowType): Promise<WorkflowInstance[]>;
    getActiveWorkflows(): Promise<WorkflowInstance[]>;
    getPendingApprovals(role?: string): Promise<WorkflowInstance[]>;
    getAuditTrail(workflowId: string): Promise<WorkflowTransition[]>;
    getStatistics(): Promise<{
        totalWorkflows: number;
        byState: {
            [k: string]: number;
        };
        byType: {
            [k: string]: number;
        };
        pending: number;
        active: number;
    }>;
    private mapWorkflowInstance;
}
