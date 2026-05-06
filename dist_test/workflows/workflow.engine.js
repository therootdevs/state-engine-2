"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var WorkflowEngine_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorkflowEngine = void 0;
const common_1 = require("@nestjs/common");
const event_emitter_1 = require("@nestjs/event-emitter");
const prisma_service_1 = require("@/common/database/prisma.service");
const app_events_1 = require("../events/app.events");
let WorkflowEngine = WorkflowEngine_1 = class WorkflowEngine {
    constructor(eventEmitter, prisma) {
        this.eventEmitter = eventEmitter;
        this.prisma = prisma;
        this.logger = new common_1.Logger(WorkflowEngine_1.name);
        this.workflowConfigs = this.initializeConfigs();
    }
    initializeConfigs() {
        return new Map([
            [
                'ENROLLMENT',
                {
                    requiresApproval: true,
                    approvers: ['ADMIN', 'HOD'],
                    allowedTransitions: {
                        PENDING: ['APPROVED', 'REJECTED', 'CANCELLED'],
                        APPROVED: ['PROCESSING', 'CANCELLED'],
                        REJECTED: [],
                        PROCESSING: ['COMPLETED', 'CANCELLED'],
                        COMPLETED: [],
                        CANCELLED: [],
                    },
                },
            ],
            [
                'PAYMENT',
                {
                    requiresApproval: true,
                    approvers: ['ADMIN', 'FINANCE_OFFICER'],
                    allowedTransitions: {
                        PENDING: ['APPROVED', 'REJECTED'],
                        APPROVED: ['PROCESSING', 'REJECTED'],
                        REJECTED: [],
                        PROCESSING: ['COMPLETED', 'REJECTED'],
                        COMPLETED: [],
                        CANCELLED: [],
                    },
                },
            ],
            [
                'EXAM',
                {
                    requiresApproval: false,
                    allowedTransitions: {
                        PENDING: ['APPROVED', 'CANCELLED'],
                        APPROVED: ['PROCESSING', 'CANCELLED'],
                        REJECTED: [],
                        PROCESSING: ['COMPLETED', 'CANCELLED'],
                        COMPLETED: [],
                        CANCELLED: [],
                    },
                },
            ],
            [
                'ATTENDANCE',
                {
                    requiresApproval: false,
                    allowedTransitions: {
                        PENDING: ['PROCESSING'],
                        APPROVED: [],
                        REJECTED: [],
                        PROCESSING: ['COMPLETED'],
                        COMPLETED: [],
                        CANCELLED: [],
                    },
                },
            ],
        ]);
    }
    createWorkflow(companyId, type, entityType, entityId, data, initiatedBy) {
        return this.prisma.$transaction(async (tx) => {
            const workflow = await tx.workflowInstance.create({
                data: {
                    companyId,
                    type,
                    state: 'PENDING',
                    entityType,
                    entityId,
                    initiatedByUserId: initiatedBy,
                    data: data || {},
                },
            });
            await tx.workflowTransition.create({
                data: {
                    workflowInstanceId: workflow.id,
                    fromState: null,
                    toState: 'PENDING',
                    performedByUserId: initiatedBy,
                    reason: 'Created',
                },
            });
            this.logger.log(`✅ Workflow created: ${type} (${workflow.id}) for entity ${entityId}`);
            this.eventEmitter.emit('workflow.created', new app_events_1.WorkflowStateChangedEvent(workflow.id, type, 'INITIAL', 'PENDING', entityId, initiatedBy));
            if (this.workflowConfigs.get(type)?.requiresApproval) {
                this.logger.log(`⏳ Workflow awaiting approval: ${workflow.id}`);
                const config = this.workflowConfigs.get(type);
                const approvers = config?.approvers || [];
                this.eventEmitter.emit('workflow.awaiting-approval', new app_events_1.WorkflowAwaitingApprovalEvent(workflow.id, type, approvers));
            }
            return this.mapWorkflowInstance(workflow, []);
        });
    }
    async transitionWorkflow(workflowId, newState, performedBy, reason) {
        const workflow = await this.prisma.workflowInstance.findUnique({
            where: { id: workflowId },
            include: {
                transitions: {
                    orderBy: { createdAt: 'asc' },
                },
            },
        });
        if (!workflow) {
            this.logger.error(`Workflow not found: ${workflowId}`);
            throw new Error(`Workflow not found: ${workflowId}`);
        }
        const config = this.workflowConfigs.get(workflow.type);
        const allowedTransitions = config?.allowedTransitions[workflow.state] || [];
        if (!allowedTransitions.includes(newState)) {
            this.logger.error(`❌ Invalid transition: ${workflow.state} → ${newState}`);
            throw new Error(`Invalid transition from ${workflow.state} to ${newState}`);
        }
        const previousState = workflow.state;
        const updated = await this.prisma.$transaction(async (tx) => {
            const completedAt = newState === 'COMPLETED' ||
                newState === 'REJECTED' ||
                newState === 'CANCELLED'
                ? new Date()
                : null;
            await tx.workflowTransition.create({
                data: {
                    workflowInstanceId: workflowId,
                    fromState: previousState,
                    toState: newState,
                    reason,
                    performedByUserId: performedBy,
                },
            });
            return tx.workflowInstance.update({
                where: { id: workflowId },
                data: {
                    state: newState,
                    completedAt,
                    completedByUserId: completedAt ? performedBy : undefined,
                },
                include: {
                    transitions: {
                        orderBy: { createdAt: 'asc' },
                    },
                },
            });
        });
        this.logger.log(`🔄 Workflow transitioned: ${workflow.type} (${workflowId}) - ${previousState} → ${newState}`);
        this.eventEmitter.emit('workflow.state-changed', new app_events_1.WorkflowStateChangedEvent(workflowId, workflow.type, previousState, newState, workflow.entityId, performedBy));
        if (newState === 'COMPLETED') {
            this.eventEmitter.emit('workflow.completed', new app_events_1.WorkflowCompletedEvent(workflowId, workflow.type, 'APPROVED', workflow.entityId, performedBy));
        }
        if (newState === 'REJECTED' || newState === 'CANCELLED') {
            this.eventEmitter.emit('workflow.completed', new app_events_1.WorkflowCompletedEvent(workflowId, workflow.type, newState === 'REJECTED' ? 'REJECTED' : 'REJECTED', workflow.entityId, performedBy));
        }
        return this.mapWorkflowInstance(updated, updated.transitions);
    }
    async approveWorkflow(workflowId, approvedBy, nextState = 'APPROVED') {
        const workflow = await this.prisma.workflowInstance.findUnique({
            where: { id: workflowId },
        });
        if (!workflow) {
            throw new Error(`Workflow not found: ${workflowId}`);
        }
        this.logger.log(`✅ Workflow approved: ${workflow.type} (${workflowId}) by ${approvedBy}`);
        return this.transitionWorkflow(workflowId, nextState, approvedBy, 'Approved');
    }
    async rejectWorkflow(workflowId, rejectedBy, reason) {
        this.logger.log(`❌ Workflow rejected: ${workflowId} - Reason: ${reason}`);
        return this.transitionWorkflow(workflowId, 'REJECTED', rejectedBy, reason);
    }
    async getWorkflow(workflowId) {
        const workflow = await this.prisma.workflowInstance.findUnique({
            where: { id: workflowId },
            include: {
                transitions: {
                    orderBy: { createdAt: 'asc' },
                },
            },
        });
        if (!workflow)
            return undefined;
        return this.mapWorkflowInstance(workflow, workflow.transitions);
    }
    async getWorkflowsByType(type) {
        const workflows = await this.prisma.workflowInstance.findMany({
            where: { type },
            include: {
                transitions: {
                    orderBy: { createdAt: 'asc' },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
        return workflows.map((w) => this.mapWorkflowInstance(w, w.transitions));
    }
    async getActiveWorkflows() {
        const workflows = await this.prisma.workflowInstance.findMany({
            where: {
                state: {
                    notIn: ['COMPLETED', 'REJECTED', 'CANCELLED'],
                },
            },
            include: {
                transitions: {
                    orderBy: { createdAt: 'asc' },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
        return workflows.map((w) => this.mapWorkflowInstance(w, w.transitions));
    }
    async getPendingApprovals(role) {
        const workflows = await this.prisma.workflowInstance.findMany({
            where: { state: 'PENDING' },
            include: {
                transitions: {
                    orderBy: { createdAt: 'asc' },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
        const mapped = workflows.map((w) => this.mapWorkflowInstance(w, w.transitions));
        if (!role)
            return mapped;
        return mapped.filter((w) => {
            const config = this.workflowConfigs.get(w.type);
            return config?.approvers?.includes(role);
        });
    }
    async getAuditTrail(workflowId) {
        const transitions = await this.prisma.workflowTransition.findMany({
            where: { workflowInstanceId: workflowId },
            orderBy: { createdAt: 'asc' },
        });
        return transitions.map((t) => ({
            id: t.id,
            fromState: t.fromState || 'PENDING',
            toState: t.toState,
            reason: t.reason || undefined,
            performedBy: t.performedByUserId,
            timestamp: t.createdAt,
        }));
    }
    async getStatistics() {
        const all = await this.prisma.workflowInstance.findMany({
            select: {
                type: true,
                state: true,
            },
        });
        const byState = new Map();
        all.forEach((w) => {
            byState.set(w.state, (byState.get(w.state) || 0) + 1);
        });
        const byType = new Map();
        all.forEach((w) => {
            byType.set(w.type, (byType.get(w.type) || 0) + 1);
        });
        return {
            totalWorkflows: all.length,
            byState: Object.fromEntries(byState),
            byType: Object.fromEntries(byType),
            pending: await this.prisma.workflowInstance.count({
                where: { state: 'PENDING' },
            }),
            active: await this.prisma.workflowInstance.count({
                where: {
                    state: {
                        notIn: ['COMPLETED', 'REJECTED', 'CANCELLED'],
                    },
                },
            }),
        };
    }
    mapWorkflowInstance(workflow, transitions) {
        return {
            id: workflow.id,
            companyId: workflow.companyId,
            type: workflow.type,
            state: workflow.state,
            entityType: workflow.entityType,
            entityId: workflow.entityId,
            data: workflow.data || {},
            initiatedBy: workflow.initiatedByUserId,
            approvedBy: undefined,
            createdAt: workflow.createdAt,
            completedAt: workflow.completedAt || undefined,
            transitions: transitions.map((t) => ({
                id: t.id,
                fromState: t.fromState || 'PENDING',
                toState: t.toState,
                reason: t.reason || undefined,
                performedBy: t.performedByUserId,
                timestamp: t.createdAt,
            })),
            metadata: workflow.metadata || undefined,
        };
    }
};
exports.WorkflowEngine = WorkflowEngine;
exports.WorkflowEngine = WorkflowEngine = WorkflowEngine_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [event_emitter_1.EventEmitter2,
        prisma_service_1.PrismaService])
], WorkflowEngine);
//# sourceMappingURL=workflow.engine.js.map