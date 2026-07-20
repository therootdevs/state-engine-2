import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { PrismaService } from '@/common/database/prisma.service';
import {
  WorkflowStateChangedEvent,
  WorkflowCompletedEvent,
  WorkflowAwaitingApprovalEvent,
} from '../events/app.events';
import { v4 as uuidv4 } from 'uuid';

export type WorkflowType =
  | 'ENROLLMENT'
  | 'PAYMENT'
  | 'EXAM'
  | 'ATTENDANCE'
  | 'ADMISSION'
  | 'LEAVE_REQUEST'
  | 'CERTIFICATE_REQUEST'
  | 'FEE_WAIVER'
  | 'ATTENDANCE_CORRECTION'
  | 'DOCUMENT_VERIFICATION'
  | 'GRADE_CORRECTION'
  | 'TIMETABLE_CHANGE';

export type WorkflowState =
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'PROCESSING'
  | 'COMPLETED'
  | 'CANCELLED';

export interface WorkflowTransition {
  id: string;
  fromState: WorkflowState;
  toState: WorkflowState;
  reason?: string;
  performedBy: string;
  timestamp: Date;
}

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

interface WorkflowConfig {
  allowedTransitions: Record<WorkflowState, WorkflowState[]>;
  requiresApproval?: boolean;
  approvers?: string[];
  maxDuration?: number;
  parallelApproval?: boolean;
  requiredApprovals?: number;
}

@Injectable()
export class WorkflowEngine {
  private readonly logger = new Logger(WorkflowEngine.name);
  private workflowConfigs = this.initializeConfigs();

  constructor(
    private eventEmitter: EventEmitter2,
    private prisma: PrismaService,
  ) {}

  private initializeConfigs(): Map<WorkflowType, WorkflowConfig> {
    const common: WorkflowConfig = {
      requiresApproval: true,
      approvers: ['ADMIN', 'HOD'],
      parallelApproval: false,
      requiredApprovals: 1,
      maxDuration: 24 * 60 * 60 * 1000,
      allowedTransitions: {
        PENDING: ['APPROVED', 'REJECTED', 'CANCELLED'],
        APPROVED: ['PROCESSING', 'CANCELLED'],
        REJECTED: [],
        PROCESSING: ['COMPLETED', 'CANCELLED'],
        COMPLETED: [],
        CANCELLED: [],
      },
    };
    return new Map<WorkflowType, WorkflowConfig>([
      ['ENROLLMENT', common],
      ['PAYMENT', { ...common, approvers: ['ADMIN', 'FINANCE'] }],
      ['EXAM', { ...common, requiresApproval: false }],
      ['ATTENDANCE', { ...common, requiresApproval: false }],
      ['ADMISSION', common],
      ['LEAVE_REQUEST', common],
      ['CERTIFICATE_REQUEST', common],
      ['FEE_WAIVER', { ...common, approvers: ['ADMIN', 'FINANCE'] }],
      ['ATTENDANCE_CORRECTION', common],
      ['DOCUMENT_VERIFICATION', common],
      ['GRADE_CORRECTION', common],
      ['TIMETABLE_CHANGE', common],
    ]);
  }

  private async getConfigForCompany(
    companyId: string,
    type: WorkflowType,
  ): Promise<WorkflowConfig> {
    const def = await (this.prisma as any).workflowDefinition.findFirst({
      where: { companyId, type, isActive: true },
      orderBy: { createdAt: 'desc' },
    });
    const base = this.workflowConfigs.get(type)!;
    if (!def) return base;
    const steps = (def.steps || {}) as Record<string, any>;
    return {
      ...base,
      approvers: steps.approverRoles || base.approvers,
      requiresApproval:
        typeof steps.requiresApproval === 'boolean'
          ? steps.requiresApproval
          : base.requiresApproval,
      parallelApproval:
        typeof steps.parallelApproval === 'boolean'
          ? steps.parallelApproval
          : base.parallelApproval,
      requiredApprovals:
        Number(steps.requiredApprovals || base.requiredApprovals || 1) || 1,
      maxDuration:
        Number(def.slaMinutes || 0) > 0
          ? Number(def.slaMinutes) * 60 * 1000
          : base.maxDuration,
    };
  }

  private async notifyUser(
    companyId: string,
    userId: string,
    title: string,
    message: string,
    metadata?: any,
  ) {
    await this.prisma.notification.create({
      data: {
        id: uuidv4(),
        companyId,
        userId,
        type: 'SYSTEM',
        title,
        message,
        metadata: metadata ? JSON.stringify(metadata) : null,
      },
    });
  }

  private async notifyRoles(
    companyId: string,
    roles: string[],
    title: string,
    message: string,
    metadata?: any,
  ) {
    const users = await this.prisma.user.findMany({
      where: {
        companyId,
        userRoles: { some: { role: { name: { in: roles } } } },
      },
      select: { id: true },
    });
    for (const u of users) {
      await this.notifyUser(companyId, u.id, title, message, metadata);
    }
  }

  async createWorkflow(
    companyId: string,
    type: WorkflowType,
    entityType: string,
    entityId: string,
    data: Record<string, any>,
    initiatedBy: string,
  ): Promise<WorkflowInstance> {
    const config = await this.getConfigForCompany(companyId, type);
    const workflow = await this.prisma.$transaction(async (tx) => {
      const instance = await tx.workflowInstance.create({
        data: {
          companyId,
          type: type as any,
          state: 'PENDING',
          entityType,
          entityId,
          initiatedByUserId: initiatedBy,
          data: data || {},
          metadata: {
            requiresApproval: config.requiresApproval,
            parallelApproval: config.parallelApproval,
            requiredApprovals: config.requiredApprovals || 1,
          },
        },
      });

      await tx.workflowTransition.create({
        data: {
          workflowInstanceId: instance.id,
          fromState: null,
          toState: 'PENDING',
          performedByUserId: initiatedBy,
          reason: 'Created',
        },
      });

      if (config.requiresApproval) {
        const dueAt = config.maxDuration
          ? new Date(Date.now() + config.maxDuration)
          : null;
        for (const roleName of config.approvers || []) {
          await (tx as any).workflowApprovalTask.create({
            data: {
              id: uuidv4(),
              workflowInstanceId: instance.id,
              companyId,
              roleName,
              status: 'PENDING',
              dueAt,
            },
          });
        }
      }

      return tx.workflowInstance.findUnique({
        where: { id: instance.id },
        include: { transitions: { orderBy: { createdAt: 'asc' } } },
      });
    });

    this.eventEmitter.emit(
      'workflow.created',
      new WorkflowStateChangedEvent(
        workflow!.id,
        type,
        'INITIAL',
        'PENDING',
        entityId,
        initiatedBy,
      ),
    );
    if (config.requiresApproval) {
      this.eventEmitter.emit(
        'workflow.awaiting-approval',
        new WorkflowAwaitingApprovalEvent(
          workflow!.id,
          type,
          config.approvers || [],
        ),
      );
      await this.notifyRoles(
        companyId,
        config.approvers || [],
        `Approval required: ${type}`,
        `Workflow ${workflow!.id} is pending your approval`,
        { workflowId: workflow!.id, entityType, entityId },
      );
    }
    await this.notifyUser(
      companyId,
      initiatedBy,
      `Workflow started: ${type}`,
      `Workflow ${workflow!.id} created for ${entityType}`,
      { workflowId: workflow!.id, entityId },
    );
    return this.mapWorkflowInstance(workflow!, workflow!.transitions as any[]);
  }

  async transitionWorkflow(
    workflowId: string,
    newState: WorkflowState,
    performedBy: string,
    reason?: string,
  ): Promise<WorkflowInstance> {
    const workflow = await this.prisma.workflowInstance.findUnique({
      where: { id: workflowId },
      include: { transitions: { orderBy: { createdAt: 'asc' } } },
    });
    if (!workflow) throw new Error(`Workflow not found: ${workflowId}`);

    const config = await this.getConfigForCompany(
      workflow.companyId,
      workflow.type as WorkflowType,
    );
    const allowedTransitions = config.allowedTransitions[
      workflow.state as WorkflowState
    ] || ['PENDING'];
    if (!allowedTransitions.includes(newState)) {
      await this.pushDeadLetter(
        workflow,
        `Invalid transition ${workflow.state} -> ${newState}`,
      );
      throw new Error(
        `Invalid transition from ${workflow.state} to ${newState}`,
      );
    }

    const previousState = workflow.state as WorkflowState;
    const completedAt = ['COMPLETED', 'REJECTED', 'CANCELLED'].includes(
      newState,
    )
      ? new Date()
      : null;
    const updated = await this.prisma.$transaction(async (tx) => {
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
        include: { transitions: { orderBy: { createdAt: 'asc' } } },
      });
    });

    this.eventEmitter.emit(
      'workflow.state-changed',
      new WorkflowStateChangedEvent(
        workflowId,
        workflow.type as WorkflowType,
        previousState,
        newState,
        workflow.entityId,
        performedBy,
      ),
    );
    if (['COMPLETED', 'REJECTED', 'CANCELLED'].includes(newState)) {
      this.eventEmitter.emit(
        'workflow.completed',
        new WorkflowCompletedEvent(
          workflowId,
          workflow.type,
          newState === 'COMPLETED' ? 'APPROVED' : 'REJECTED',
          workflow.entityId,
          performedBy,
        ),
      );
      await this.notifyUser(
        workflow.companyId,
        workflow.initiatedByUserId,
        `Workflow ${newState.toLowerCase()}: ${workflow.type}`,
        reason || `Workflow ${workflowId} moved to ${newState}`,
        { workflowId, reason },
      );
    }
    return this.mapWorkflowInstance(updated, updated.transitions as any[]);
  }

  async approveWorkflow(
    workflowId: string,
    approvedBy: string,
    nextState: WorkflowState = 'APPROVED',
  ): Promise<WorkflowInstance> {
    const workflow = await this.prisma.workflowInstance.findUnique({
      where: { id: workflowId },
    });
    if (!workflow) throw new Error(`Workflow not found: ${workflowId}`);

    const roles = await this.prisma.userRoleAssignment.findMany({
      where: { userId: approvedBy, companyId: workflow.companyId },
      include: { role: true },
    });
    const roleNames = roles.map((x) => String(x.role.name).toUpperCase());
    const pendingTasks = await (
      this.prisma as any
    ).workflowApprovalTask.findMany({
      where: { workflowInstanceId: workflowId, status: 'PENDING' },
    });
    const mine = pendingTasks.find((t: any) =>
      roleNames.includes(String(t.roleName).toUpperCase()),
    );
    if (mine) {
      await (this.prisma as any).workflowApprovalTask.update({
        where: { id: mine.id },
        data: {
          status: 'APPROVED',
          approverUserId: approvedBy,
          completedAt: new Date(),
        },
      });
    }

    const allTasks = await (this.prisma as any).workflowApprovalTask.findMany({
      where: { workflowInstanceId: workflowId },
    });
    const cfg = await this.getConfigForCompany(
      workflow.companyId,
      workflow.type as WorkflowType,
    );
    const approvedCount = allTasks.filter(
      (t: any) => t.status === 'APPROVED',
    ).length;
    const required = Number(
      (workflow.metadata as any)?.requiredApprovals ||
        cfg.requiredApprovals ||
        1,
    );
    const remaining = allTasks.filter(
      (t: any) => t.status === 'PENDING',
    ).length;

    if (approvedCount >= required || remaining === 0) {
      return this.transitionWorkflow(
        workflowId,
        nextState,
        approvedBy,
        'Approved',
      );
    }
    return this.getWorkflow(workflowId) as Promise<WorkflowInstance>;
  }

  async rejectWorkflow(
    workflowId: string,
    rejectedBy: string,
    reason: string,
  ): Promise<WorkflowInstance> {
    if (!String(reason || '').trim()) {
      throw new Error('Rejection reason is mandatory');
    }
    await (this.prisma as any).workflowApprovalTask.updateMany({
      where: { workflowInstanceId: workflowId, status: 'PENDING' },
      data: {
        status: 'REJECTED',
        approverUserId: rejectedBy,
        reason,
        completedAt: new Date(),
      },
    });
    return this.transitionWorkflow(workflowId, 'REJECTED', rejectedBy, reason);
  }

  async getWorkflow(workflowId: string): Promise<WorkflowInstance | undefined> {
    const workflow = await this.prisma.workflowInstance.findUnique({
      where: { id: workflowId },
      include: { transitions: { orderBy: { createdAt: 'asc' } } },
    });
    if (!workflow) return undefined;
    return this.mapWorkflowInstance(workflow, workflow.transitions as any[]);
  }

  async getWorkflowsByType(type: WorkflowType): Promise<WorkflowInstance[]> {
    const rows: any[] = await this.prisma.workflowInstance.findMany({
      where: { type: type as any },
      include: { transitions: { orderBy: { createdAt: 'asc' } } },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((w) => this.mapWorkflowInstance(w, w.transitions as any[]));
  }

  async getActiveWorkflows(): Promise<WorkflowInstance[]> {
    const rows = await this.prisma.workflowInstance.findMany({
      where: { state: { notIn: ['COMPLETED', 'REJECTED', 'CANCELLED'] } },
      include: { transitions: { orderBy: { createdAt: 'asc' } } },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((w) => this.mapWorkflowInstance(w, w.transitions as any[]));
  }

  async getPendingApprovals(role?: string): Promise<WorkflowInstance[]> {
    const taskWhere: any = { status: 'PENDING' };
    if (role) taskWhere.roleName = role;
    const tasks = await (this.prisma as any).workflowApprovalTask.findMany({
      where: taskWhere,
      select: { workflowInstanceId: true },
    });
    const ids = [
      ...new Set(tasks.map((t: any) => String(t.workflowInstanceId))),
    ] as string[];
    if (!ids.length) return [];
    const rows: any[] = await this.prisma.workflowInstance.findMany({
      where: { id: { in: ids } },
      include: { transitions: { orderBy: { createdAt: 'asc' } } },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((w) => this.mapWorkflowInstance(w, w.transitions as any[]));
  }

  async getApprovalInbox(companyId: string, userId: string) {
    const roles = await this.prisma.userRoleAssignment.findMany({
      where: { companyId, userId },
      include: { role: true },
    });
    const roleNames = roles.map((r) => r.role.name);
    return (this.prisma as any).workflowApprovalTask.findMany({
      where: {
        companyId,
        status: 'PENDING',
        roleName: { in: roleNames },
      },
      include: { workflowInstance: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getWorkflowHistoryForEntity(
    companyId: string,
    entityType: string,
    entityId: string,
  ) {
    const rows = await this.prisma.workflowInstance.findMany({
      where: { companyId, entityType, entityId },
      include: { transitions: { orderBy: { createdAt: 'asc' } } },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((w) => this.mapWorkflowInstance(w, w.transitions as any[]));
  }

  async getAuditTrail(workflowId: string): Promise<WorkflowTransition[]> {
    const transitions = await this.prisma.workflowTransition.findMany({
      where: { workflowInstanceId: workflowId },
      orderBy: { createdAt: 'asc' },
    });
    return transitions.map((t) => ({
      id: t.id,
      fromState: (t.fromState as WorkflowState) || 'PENDING',
      toState: t.toState as WorkflowState,
      reason: t.reason || undefined,
      performedBy: t.performedByUserId,
      timestamp: t.createdAt,
    }));
  }

  async getStatistics() {
    const all = await this.prisma.workflowInstance.findMany({
      select: { type: true, state: true },
    });
    const byState = new Map<WorkflowState, number>();
    const byType = new Map<WorkflowType, number>();
    for (const w of all) {
      byState.set(
        w.state as WorkflowState,
        (byState.get(w.state as WorkflowState) || 0) + 1,
      );
      byType.set(
        w.type as WorkflowType,
        (byType.get(w.type as WorkflowType) || 0) + 1,
      );
    }
    return {
      totalWorkflows: all.length,
      byState: Object.fromEntries(byState),
      byType: Object.fromEntries(byType),
      pending: await this.prisma.workflowInstance.count({
        where: { state: 'PENDING' },
      }),
      active: await this.prisma.workflowInstance.count({
        where: { state: { notIn: ['COMPLETED', 'REJECTED', 'CANCELLED'] } },
      }),
    };
  }

  async upsertWorkflowDefinition(
    companyId: string,
    type: WorkflowType,
    steps: Record<string, any>,
    slaMinutes?: number,
  ) {
    await (this.prisma as any).workflowDefinition.updateMany({
      where: { companyId, type, isActive: true },
      data: { isActive: false },
    });
    return (this.prisma as any).workflowDefinition.create({
      data: {
        id: uuidv4(),
        companyId,
        type,
        steps: steps || {},
        slaMinutes: Number(slaMinutes || 0),
        isActive: true,
      },
    });
  }

  async listWorkflowDefinitions(companyId: string) {
    return (this.prisma as any).workflowDefinition.findMany({
      where: { companyId },
      orderBy: [{ type: 'asc' }, { createdAt: 'desc' }],
    });
  }

  private async pushDeadLetter(workflow: any, reason: string) {
    await (this.prisma as any).workflowDeadLetter.create({
      data: {
        id: uuidv4(),
        workflowInstanceId: workflow.id,
        companyId: workflow.companyId,
        reason,
        payload: workflow,
      },
    });
  }

  async listDeadLetters(companyId: string) {
    return (this.prisma as any).workflowDeadLetter.findMany({
      where: { companyId, recoveredAt: null },
      orderBy: { createdAt: 'desc' },
    });
  }

  async recoverDeadLetter(
    companyId: string,
    deadLetterId: string,
    recoveredBy: string,
  ) {
    const dead = await (this.prisma as any).workflowDeadLetter.findFirst({
      where: { id: deadLetterId, companyId },
    });
    if (!dead) throw new Error('Dead letter not found');
    await (this.prisma as any).workflowDeadLetter.update({
      where: { id: deadLetterId },
      data: { recoveredAt: new Date() },
    });
    await this.prisma.workflowTransition.create({
      data: {
        workflowInstanceId: dead.workflowInstanceId,
        fromState: null,
        toState: 'PROCESSING',
        performedByUserId: recoveredBy,
        reason: 'Recovered from dead-letter queue',
      },
    });
    return { recovered: true, workflowInstanceId: dead.workflowInstanceId };
  }

  @Cron('0 */5 * * * *')
  async monitorWorkflowSla() {
    const overdue = await (this.prisma as any).workflowApprovalTask.findMany({
      where: { status: 'PENDING', dueAt: { lt: new Date() } },
      take: 200,
    });
    for (const task of overdue) {
      const wf = await this.prisma.workflowInstance.findUnique({
        where: { id: task.workflowInstanceId },
      });
      if (!wf) continue;
      const marker = `ESCALATED:${task.id}`;
      if (String(task.reason || '').includes(marker)) continue;
      await (this.prisma as any).workflowApprovalTask.update({
        where: { id: task.id },
        data: {
          reason: `${task.reason || ''} ${marker}`.trim(),
        },
      });
      await this.notifyRoles(
        wf.companyId,
        ['ADMIN'],
        `Workflow SLA breach`,
        `Workflow ${wf.id} is overdue for approval`,
        { workflowId: wf.id, taskId: task.id },
      );
      await this.notifyUser(
        wf.companyId,
        wf.initiatedByUserId,
        'Workflow delayed',
        `Your workflow ${wf.id} is delayed beyond SLA`,
      );
    }
  }

  private mapWorkflowInstance(
    workflow: any,
    transitions: any[],
  ): WorkflowInstance {
    return {
      id: workflow.id,
      companyId: workflow.companyId,
      type: workflow.type,
      state: workflow.state,
      entityType: workflow.entityType,
      entityId: workflow.entityId,
      data: (workflow.data as Record<string, any>) || {},
      initiatedBy: workflow.initiatedByUserId,
      approvedBy: workflow.completedByUserId || undefined,
      createdAt: workflow.createdAt,
      completedAt: workflow.completedAt || undefined,
      transitions: transitions.map((t: any) => ({
        id: t.id,
        fromState: (t.fromState as WorkflowState) || 'PENDING',
        toState: t.toState as WorkflowState,
        reason: t.reason || undefined,
        performedBy: t.performedByUserId,
        timestamp: t.createdAt,
      })),
      metadata: (workflow.metadata as Record<string, any>) || undefined,
    };
  }
}
