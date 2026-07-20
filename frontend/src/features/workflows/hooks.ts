'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  approveWorkflow,
  createWorkflow,
  getActiveWorkflows,
  getDeadLetters,
  getEntityWorkflowHistory,
  getPendingWorkflows,
  getWorkflow,
  getWorkflowAudit,
  getWorkflowDefinitions,
  getWorkflowInbox,
  getWorkflowStats,
  recoverDeadLetter,
  rejectWorkflow,
  upsertWorkflowDefinition,
} from './api';

export const workflowKeys = {
  root: ['workflows'] as const,
  stats: ['workflows', 'stats'] as const,
  active: ['workflows', 'active'] as const,
  pending: (role?: string) => ['workflows', 'pending', role || 'ALL'] as const,
  inbox: ['workflows', 'inbox'] as const,
  definitions: ['workflows', 'definitions'] as const,
  deadLetters: ['workflows', 'dead-letter'] as const,
  details: (id: string) => ['workflows', 'details', id] as const,
  audit: (id: string) => ['workflows', 'audit', id] as const,
  entityHistory: (entityType: string, entityId: string) =>
    ['workflows', 'entity-history', entityType, entityId] as const,
};

export function useWorkflowDashboard(role?: string) {
  return {
    statsQuery: useQuery({
      queryKey: workflowKeys.stats,
      queryFn: getWorkflowStats,
      refetchInterval: 10000,
    }),
    activeQuery: useQuery({
      queryKey: workflowKeys.active,
      queryFn: getActiveWorkflows,
      refetchInterval: 10000,
    }),
    pendingQuery: useQuery({
      queryKey: workflowKeys.pending(role),
      queryFn: () => getPendingWorkflows(role),
      refetchInterval: 10000,
    }),
    inboxQuery: useQuery({
      queryKey: workflowKeys.inbox,
      queryFn: getWorkflowInbox,
      refetchInterval: 10000,
    }),
    definitionsQuery: useQuery({
      queryKey: workflowKeys.definitions,
      queryFn: getWorkflowDefinitions,
    }),
    deadLettersQuery: useQuery({
      queryKey: workflowKeys.deadLetters,
      queryFn: getDeadLetters,
    }),
  };
}

export function useWorkflowDetails(id: string) {
  return {
    detailsQuery: useQuery({
      queryKey: workflowKeys.details(id),
      queryFn: () => getWorkflow(id),
      enabled: !!id,
    }),
    auditQuery: useQuery({
      queryKey: workflowKeys.audit(id),
      queryFn: () => getWorkflowAudit(id),
      enabled: !!id,
    }),
  };
}

export function useEntityWorkflowHistory(entityType: string, entityId: string) {
  return useQuery({
    queryKey: workflowKeys.entityHistory(entityType, entityId),
    queryFn: () => getEntityWorkflowHistory({ entityType, entityId }),
    enabled: !!entityType && !!entityId,
  });
}

export function useWorkflowMutations() {
  const queryClient = useQueryClient();
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: workflowKeys.root });

  return {
    createMutation: useMutation({
      mutationFn: createWorkflow,
      onSuccess: invalidate,
    }),
    definitionMutation: useMutation({
      mutationFn: upsertWorkflowDefinition,
      onSuccess: invalidate,
    }),
    approveMutation: useMutation({
      mutationFn: approveWorkflow,
      onSuccess: invalidate,
    }),
    rejectMutation: useMutation({
      mutationFn: rejectWorkflow,
      onSuccess: invalidate,
    }),
    recoverMutation: useMutation({
      mutationFn: recoverDeadLetter,
      onSuccess: invalidate,
    }),
  };
}

