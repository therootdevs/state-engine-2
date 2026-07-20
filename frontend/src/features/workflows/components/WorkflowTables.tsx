'use client';

import { Eye, RotateCcw } from 'lucide-react';
import { Button } from '@/components/Button';
import { Table } from '@/components/Table';
import {
  WorkflowApprovalTask,
  WorkflowDeadLetter,
  WorkflowDefinition,
  WorkflowInstance,
} from '../types';
import { formatDateTime, getInboxWorkflow } from '../utils';
import { WorkflowStatusBadge } from './WorkflowStatusBadge';
import { WorkflowEmptyState } from './WorkflowStates';

interface WorkflowTableProps {
  rows: WorkflowInstance[];
  emptyTitle: string;
  emptyMessage: string;
  onReview?: (workflow: WorkflowInstance) => void;
  onDetails: (workflow: WorkflowInstance) => void;
}

interface WorkflowRow extends WorkflowInstance {
  entityLabel: string;
  createdLabel: string;
  actionLabel: string;
}

export function WorkflowTable({
  rows,
  emptyTitle,
  emptyMessage,
  onReview,
  onDetails,
}: WorkflowTableProps) {
  if (rows.length === 0) {
    return <WorkflowEmptyState title={emptyTitle} message={emptyMessage} />;
  }

  const tableRows: WorkflowRow[] = rows.map((workflow) => ({
    ...workflow,
    entityLabel: `${workflow.entityType}: ${workflow.entityId}`,
    createdLabel: formatDateTime(workflow.createdAt),
    actionLabel: 'Actions',
  }));

  return (
    <Table<WorkflowRow>
      data={tableRows}
      columns={[
        {
          key: 'type',
          label: 'Workflow',
          render: (_value, row) => (
            <div>
              <p className="font-medium text-neutral-950">{row.type}</p>
              <p className="mt-1 text-xs text-neutral-500">{row.id}</p>
            </div>
          ),
        },
        { key: 'entityLabel', label: 'Entity' },
        {
          key: 'state',
          label: 'Status',
          render: (_value, row) => <WorkflowStatusBadge state={row.state} />,
        },
        { key: 'createdLabel', label: 'Created' },
        {
          key: 'actionLabel',
          label: 'Action',
          render: (_value, row) => (
            <div className="flex flex-wrap gap-2">
              {onReview ? (
                <Button type="button" size="sm" onClick={() => onReview(row)}>
                  Review
                </Button>
              ) : null}
              <Button
                type="button"
                size="sm"
                variant="secondary"
                className="gap-2"
                onClick={() => onDetails(row)}
              >
                <Eye className="h-4 w-4" />
                Details
              </Button>
            </div>
          ),
        },
      ]}
    />
  );
}

interface InboxTableProps {
  tasks: WorkflowApprovalTask[];
  onReview: (workflow: WorkflowInstance) => void;
  onDetails: (workflow: WorkflowInstance) => void;
}

interface InboxRow extends WorkflowApprovalTask {
  workflowLabel: string;
  dueLabel: string;
  actionLabel: string;
}

export function InboxTable({ tasks, onReview, onDetails }: InboxTableProps) {
  if (tasks.length === 0) {
    return (
      <WorkflowEmptyState
        title="Inbox is empty"
        message="Workflow tasks assigned to your roles will appear here."
      />
    );
  }

  const rows: InboxRow[] = tasks.map((task) => {
    const workflow = getInboxWorkflow(task);
    return {
      ...task,
      workflowLabel: workflow
        ? `${workflow.type} / ${workflow.entityType}: ${workflow.entityId}`
        : task.workflowInstanceId,
      dueLabel: formatDateTime(task.dueAt),
      actionLabel: 'Actions',
    };
  });

  return (
    <Table<InboxRow>
      data={rows}
      columns={[
        { key: 'workflowLabel', label: 'Workflow' },
        { key: 'roleName', label: 'Role' },
        { key: 'dueLabel', label: 'Due' },
        {
          key: 'actionLabel',
          label: 'Action',
          render: (_value, row) => {
            const workflow = getInboxWorkflow(row);
            return workflow ? (
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={() => onReview(workflow)}
                >
                  Review
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => onDetails(workflow)}
                >
                  Details
                </Button>
              </div>
            ) : (
              '-'
            );
          },
        },
      ]}
    />
  );
}

interface DefinitionsTableProps {
  rows: WorkflowDefinition[];
}

interface DefinitionRow extends WorkflowDefinition {
  approverLabel: string;
  activeLabel: string;
  slaLabel: string;
}

export function DefinitionsTable({ rows }: DefinitionsTableProps) {
  if (rows.length === 0) {
    return (
      <WorkflowEmptyState
        title="No workflow definitions"
        message="Saved workflow definitions and approval rules will appear here."
      />
    );
  }

  const tableRows: DefinitionRow[] = rows.map((row) => ({
    ...row,
    approverLabel: row.steps?.approverRoles?.join(', ') || '-',
    activeLabel: row.isActive ? 'YES' : 'NO',
    slaLabel: `${row.slaMinutes || 0} min`,
  }));

  return (
    <Table<DefinitionRow>
      data={tableRows}
      columns={[
        { key: 'type', label: 'Type' },
        { key: 'approverLabel', label: 'Approvers' },
        { key: 'slaLabel', label: 'SLA' },
        { key: 'activeLabel', label: 'Active' },
      ]}
    />
  );
}

interface DeadLetterListProps {
  rows: WorkflowDeadLetter[];
  recoveringId?: string | null;
  onRecover: (id: string) => void;
}

export function DeadLetterList({
  rows,
  recoveringId,
  onRecover,
}: DeadLetterListProps) {
  if (rows.length === 0) {
    return (
      <WorkflowEmptyState
        title="No dead-letter items"
        message="Failed workflow transitions will appear here for recovery."
      />
    );
  }

  return (
    <div className="space-y-3">
      {rows.map((row) => (
        <div
          key={row.id}
          className="flex flex-col gap-3 rounded-lg border border-neutral-200 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="min-w-0">
            <p className="break-words text-sm font-semibold text-neutral-950">
              {row.workflowInstanceId}
            </p>
            <p className="mt-1 text-sm text-neutral-600">{row.reason}</p>
            <p className="mt-1 text-xs text-neutral-500">
              {formatDateTime(row.createdAt)}
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            className="gap-2"
            isLoading={recoveringId === row.id}
            onClick={() => onRecover(row.id)}
          >
            <RotateCcw className="h-4 w-4" />
            Recover
          </Button>
        </div>
      ))}
    </div>
  );
}
