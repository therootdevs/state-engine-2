/**
 * Workflow Store - Manages workflow instances and states
 */
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

export interface Workflow {
  id: string;
  type: 'ENROLLMENT' | 'PAYMENT' | 'EXAM' | 'ATTENDANCE';
  state:
    | 'PENDING'
    | 'APPROVED'
    | 'REJECTED'
    | 'PROCESSING'
    | 'COMPLETED'
    | 'CANCELLED';
  entityId: string;
  data: Record<string, any>;
  initiatedBy: string;
  approvedBy?: string;
  createdAt: Date;
  completedAt?: Date;
}

interface WorkflowState {
  workflows: Record<string, Workflow>;
  activeWorkflows: string[];
  pendingApprovals: string[];

  // Actions
  addWorkflow: (workflow: Workflow) => void;
  updateWorkflow: (id: string, updates: Partial<Workflow>) => void;
  removeWorkflow: (id: string) => void;
  setActiveWorkflows: (ids: string[]) => void;
  setPendingApprovals: (ids: string[]) => void;
  getWorkflow: (id: string) => Workflow | undefined;
  getActiveWorkflows: () => Workflow[];
  getPendingApprovals: () => Workflow[];
}

export const useWorkflowStore = create<WorkflowState>()(
  immer((set, get) => ({
    workflows: {},
    activeWorkflows: [],
    pendingApprovals: [],

    addWorkflow: (workflow) =>
      set((state) => {
        state.workflows[workflow.id] = workflow;
      }),

    updateWorkflow: (id, updates) =>
      set((state) => {
        if (state.workflows[id]) {
          Object.assign(state.workflows[id], updates);
        }
      }),

    removeWorkflow: (id) =>
      set((state) => {
        delete state.workflows[id];
        state.activeWorkflows = state.activeWorkflows.filter(
          (wfId) => wfId !== id,
        );
        state.pendingApprovals = state.pendingApprovals.filter(
          (wfId) => wfId !== id,
        );
      }),

    setActiveWorkflows: (ids) =>
      set((state) => {
        state.activeWorkflows = ids;
      }),

    setPendingApprovals: (ids) =>
      set((state) => {
        state.pendingApprovals = ids;
      }),

    getWorkflow: (id) => {
      const state = get();
      return state.workflows[id];
    },

    getActiveWorkflows: () => {
      const state = get();
      return state.activeWorkflows
        .map((id) => state.workflows[id])
        .filter((w): w is Workflow => !!w);
    },

    getPendingApprovals: () => {
      const state = get();
      return state.pendingApprovals
        .map((id) => state.workflows[id])
        .filter((w): w is Workflow => !!w);
    },
  })),
);
