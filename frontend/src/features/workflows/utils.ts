'use client';

import { WorkflowApprovalTask, WorkflowInstance } from './types';

export function formatDateTime(value?: string | null) {
  if (!value) return '-';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

export function getWorkflowLabel(workflow?: WorkflowInstance | null) {
  if (!workflow) return 'Workflow';
  return `${workflow.type} / ${workflow.entityType}`;
}

export function getInboxWorkflow(task: WorkflowApprovalTask) {
  return task.workflowInstance || null;
}

export function matchesWorkflowQuery(
  workflow: WorkflowInstance,
  query: string,
) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [
    workflow.id,
    workflow.type,
    workflow.state,
    workflow.entityType,
    workflow.entityId,
  ].some((value) =>
    String(value || '')
      .toLowerCase()
      .includes(q),
  );
}

export function getErrorMessage(error: unknown, fallback: string) {
  if (error && typeof error === 'object' && 'message' in error) {
    return String((error as { message?: string }).message || fallback);
  }
  return fallback;
}
