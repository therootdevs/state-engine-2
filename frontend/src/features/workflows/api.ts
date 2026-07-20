'use client';

import apiClient from '@/lib/api';
import {
  CreateWorkflowPayload,
  UpsertWorkflowDefinitionPayload,
  WorkflowApprovalTask,
  WorkflowDeadLetter,
  WorkflowDefinition,
  WorkflowInstance,
  WorkflowStats,
  WorkflowTransition,
} from './types';

function unwrapData<T>(payload: unknown): T {
  if (payload && typeof payload === 'object' && 'data' in payload) {
    return (payload as { data: T }).data;
  }
  return payload as T;
}

export async function getWorkflowStats() {
  const response = await apiClient.get('/workflows/stats');
  return unwrapData<WorkflowStats>(response.data);
}

export async function getActiveWorkflows() {
  const response = await apiClient.get('/workflows/active');
  return unwrapData<WorkflowInstance[]>(response.data) || [];
}

export async function getPendingWorkflows(role?: string) {
  const response = await apiClient.get('/workflows/pending', {
    params: role ? { role } : undefined,
  });
  return unwrapData<WorkflowInstance[]>(response.data) || [];
}

export async function getWorkflowInbox() {
  const response = await apiClient.get('/workflows/inbox/me');
  return unwrapData<WorkflowApprovalTask[]>(response.data) || [];
}

export async function getWorkflowDefinitions() {
  const response = await apiClient.get('/workflows/definitions');
  return unwrapData<WorkflowDefinition[]>(response.data) || [];
}

export async function getDeadLetters() {
  const response = await apiClient.get('/workflows/dead-letter');
  return unwrapData<WorkflowDeadLetter[]>(response.data) || [];
}

export async function getWorkflow(id: string) {
  const response = await apiClient.get(`/workflows/${id}`);
  return unwrapData<WorkflowInstance | null>(response.data);
}

export async function getWorkflowAudit(id: string) {
  const response = await apiClient.get(`/workflows/${id}/audit`);
  return unwrapData<WorkflowTransition[]>(response.data) || [];
}

export async function getEntityWorkflowHistory(payload: {
  entityType: string;
  entityId: string;
}) {
  const response = await apiClient.get('/workflows/history/entity', {
    params: payload,
  });
  return unwrapData<WorkflowInstance[]>(response.data) || [];
}

export async function createWorkflow(payload: CreateWorkflowPayload) {
  const response = await apiClient.post('/workflows', payload);
  return unwrapData<WorkflowInstance>(response.data);
}

export async function upsertWorkflowDefinition(
  payload: UpsertWorkflowDefinitionPayload,
) {
  const response = await apiClient.post('/workflows/definitions', payload);
  return unwrapData<WorkflowDefinition>(response.data);
}

export async function approveWorkflow(id: string) {
  const response = await apiClient.post(`/workflows/${id}/approve`);
  return unwrapData<WorkflowInstance>(response.data);
}

export async function rejectWorkflow(payload: { id: string; reason: string }) {
  const response = await apiClient.post(`/workflows/${payload.id}/reject`, {
    reason: payload.reason,
  });
  return unwrapData<WorkflowInstance>(response.data);
}

export async function recoverDeadLetter(id: string) {
  const response = await apiClient.post(`/workflows/dead-letter/${id}/recover`);
  return unwrapData<{ recovered: boolean; workflowInstanceId: string }>(
    response.data,
  );
}

