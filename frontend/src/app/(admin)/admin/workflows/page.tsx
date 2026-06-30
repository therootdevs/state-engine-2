'use client';

import { FormEvent, useMemo, useState } from 'react';
import { Alert, ToastManager } from '@/components/Alert';
import { Button } from '@/components/Button';
import { Card, MetricCard } from '@/components/Card';
import { Input, TextArea } from '@/components/Input';
import { useApi } from '@/hooks/useApi';
import apiClient from '@/lib/api';
import { Activity, Clock3, ListChecks, RotateCcw, Settings } from 'lucide-react';
import { safeJsonParse } from '@/utils/json';

type WorkflowType =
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

interface WorkflowInstance {
  id: string;
  type: WorkflowType;
  state: string;
  entityType: string;
  entityId: string;
  createdAt: string;
  transitions?: Array<{ id: string }>;
}

interface WorkflowDefinition {
  id: string;
  type: WorkflowType;
  slaMinutes?: number;
  isActive: boolean;
  steps?: Record<string, any>;
  createdAt: string;
}

interface DeadLetter {
  id: string;
  workflowInstanceId: string;
  reason: string;
  createdAt: string;
}

interface WorkflowStats {
  totalWorkflows: number;
  pending: number;
  active: number;
  byType?: Record<string, number>;
}

const TYPES: WorkflowType[] = [
  'ENROLLMENT',
  'PAYMENT',
  'EXAM',
  'ATTENDANCE',
  'ADMISSION',
  'LEAVE_REQUEST',
  'CERTIFICATE_REQUEST',
  'FEE_WAIVER',
  'ATTENDANCE_CORRECTION',
  'DOCUMENT_VERIFICATION',
  'GRADE_CORRECTION',
  'TIMETABLE_CHANGE',
];

export default function AdminWorkflowsPage() {
  const [mutatingId, setMutatingId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [savingDefinition, setSavingDefinition] = useState(false);
  const [recoveringId, setRecoveringId] = useState<string | null>(null);
  const [pendingRole, setPendingRole] = useState('ALL');
  const [pendingQuery, setPendingQuery] = useState('');
  const [selectedWorkflowId, setSelectedWorkflowId] = useState('');
  const [rejectReasons, setRejectReasons] = useState<Record<string, string>>({});
  const [entityHistoryForm, setEntityHistoryForm] = useState({
    entityType: '',
    entityId: '',
  });

  const [createForm, setCreateForm] = useState({
    type: 'ADMISSION' as WorkflowType,
    entityType: 'AdmissionApplication',
    entityId: '',
    dataJson: '{}',
  });

  const [definitionForm, setDefinitionForm] = useState({
    type: 'ADMISSION' as WorkflowType,
    slaMinutes: '1440',
    approverRolesCsv: 'ADMIN,HOD',
    requiredApprovals: '1',
    parallelApproval: false,
    requiresApproval: true,
  });

  const {
    data: stats,
    loading,
    error,
    refetch,
  } = useApi<WorkflowStats>('/workflows/stats', {
    staleTimeMs: 3000,
    refetchIntervalMs: 10000,
  });
  const activeApi = useApi<WorkflowInstance[]>('/workflows/active', {
    staleTimeMs: 3000,
    refetchIntervalMs: 10000,
  });
  const pendingUrl =
    pendingRole === 'ALL'
      ? '/workflows/pending'
      : `/workflows/pending?role=${encodeURIComponent(pendingRole)}`;

  const pendingApi = useApi<WorkflowInstance[]>(pendingUrl, {
    staleTimeMs: 3000,
    refetchIntervalMs: 10000,
  });
  const inboxApi = useApi<any[]>('/workflows/inbox/me', {
    staleTimeMs: 3000,
    refetchIntervalMs: 10000,
  });
  const definitionsApi = useApi<WorkflowDefinition[]>('/workflows/definitions');
  const deadLetterApi = useApi<DeadLetter[]>('/workflows/dead-letter');
  const entityHistoryUrl =
    entityHistoryForm.entityType.trim() && entityHistoryForm.entityId.trim()
      ? `/workflows/history/entity?entityType=${encodeURIComponent(entityHistoryForm.entityType.trim())}&entityId=${encodeURIComponent(entityHistoryForm.entityId.trim())}`
      : null;
  const entityHistoryApi = useApi<any[]>(entityHistoryUrl);
  const auditUrl = selectedWorkflowId
    ? `/workflows/${selectedWorkflowId}/audit`
    : null;
  const auditApi = useApi<any[]>(auditUrl);
  const workflowDetailsUrl = selectedWorkflowId
    ? `/workflows/${selectedWorkflowId}`
    : null;
  const workflowDetailsApi = useApi<any>(workflowDetailsUrl);

  const activeRows = useMemo(() => activeApi.data || [], [activeApi.data]);
  const pendingRows = useMemo(() => pendingApi.data || [], [pendingApi.data]);
  const filteredPendingRows = useMemo(() => {
    if (!pendingQuery.trim()) return pendingRows;
    const q = pendingQuery.toLowerCase();
    return pendingRows.filter(
      (wf) =>
        wf.id.toLowerCase().includes(q) ||
        wf.type.toLowerCase().includes(q) ||
        wf.entityType.toLowerCase().includes(q) ||
        wf.entityId.toLowerCase().includes(q),
    );
  }, [pendingRows, pendingQuery]);
  const definitionRows = useMemo(
    () => definitionsApi.data || [],
    [definitionsApi.data],
  );
  const deadRows = useMemo(() => deadLetterApi.data || [], [deadLetterApi.data]);

  const refreshAll = async () => {
    await Promise.all([
      refetch(),
      activeApi.refetch(),
      pendingApi.refetch(),
      inboxApi.refetch(),
      definitionsApi.refetch(),
      deadLetterApi.refetch(),
      entityHistoryApi.refetch(),
      auditApi.refetch(),
      workflowDetailsApi.refetch(),
    ]);
  };

  const createWorkflow = async (e: FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const parsed = safeJsonParse(createForm.dataJson || '{}');
      if (!parsed.ok) {
        ToastManager.notify({
          type: 'error',
          title: 'Invalid JSON',
          message: `Workflow data JSON is invalid: ${parsed.error}`,
        });
        return;
      }
      await apiClient.post('/workflows', {
        type: createForm.type,
        entityType: createForm.entityType,
        entityId: createForm.entityId,
        data: parsed.value,
      });
      setCreateForm((prev) => ({ ...prev, entityId: '', dataJson: '{}' }));
      await refreshAll();
      ToastManager.notify({
        type: 'success',
        title: 'Workflow Created',
        message: 'New workflow instance created successfully.',
      });
    } catch (err: any) {
      ToastManager.notify({
        type: 'error',
        title: 'Create Failed',
        message:
          err?.message ||
          'Unable to create workflow. Ensure JSON data is valid.',
      });
    } finally {
      setCreating(false);
    }
  };

  const upsertDefinition = async (e: FormEvent) => {
    e.preventDefault();
    setSavingDefinition(true);
    try {
      const approverRoles = definitionForm.approverRolesCsv
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean);

      await apiClient.post('/workflows/definitions', {
        type: definitionForm.type,
        slaMinutes: Number(definitionForm.slaMinutes || 0),
        steps: {
          approverRoles,
          requiredApprovals: Number(definitionForm.requiredApprovals || 1),
          parallelApproval: definitionForm.parallelApproval,
          requiresApproval: definitionForm.requiresApproval,
        },
      });
      await definitionsApi.refetch();
      ToastManager.notify({
        type: 'success',
        title: 'Definition Saved',
        message: `Definition updated for ${definitionForm.type}.`,
      });
    } catch (err: any) {
      ToastManager.notify({
        type: 'error',
        title: 'Save Failed',
        message: err?.message || 'Unable to save workflow definition.',
      });
    } finally {
      setSavingDefinition(false);
    }
  };

  const recoverDeadLetter = async (id: string) => {
    setRecoveringId(id);
    try {
      await apiClient.post(`/workflows/dead-letter/${id}/recover`);
      await deadLetterApi.refetch();
      await activeApi.refetch();
      ToastManager.notify({
        type: 'success',
        title: 'Recovered',
        message: 'Dead-letter workflow recovered to processing.',
      });
    } catch (err: any) {
      ToastManager.notify({
        type: 'error',
        title: 'Recovery Failed',
        message: err?.message || 'Unable to recover dead-letter workflow.',
      });
    } finally {
      setRecoveringId(null);
    }
  };

  const approveWorkflow = async (id: string) => {
    setMutatingId(id);
    try {
      await apiClient.post(`/workflows/${id}/approve`);
      await refreshAll();
      ToastManager.notify({
        type: 'success',
        title: 'Approved',
        message: 'Workflow approved successfully.',
      });
    } catch (err: any) {
      ToastManager.notify({
        type: 'error',
        title: 'Approve Failed',
        message: err?.message || 'Unable to approve workflow.',
      });
    } finally {
      setMutatingId(null);
    }
  };

  const rejectWorkflow = async (id: string) => {
    const reason = rejectReasons[id]?.trim();
    if (!reason) {
      ToastManager.notify({
        type: 'error',
        title: 'Reason Required',
        message: 'Please enter a rejection reason before rejecting.',
      });
      return;
    }
    setMutatingId(id);
    try {
      await apiClient.post(`/workflows/${id}/reject`, { reason });
      await refreshAll();
      ToastManager.notify({
        type: 'success',
        title: 'Rejected',
        message: 'Workflow rejected with reason.',
      });
    } catch (err: any) {
      ToastManager.notify({
        type: 'error',
        title: 'Reject Failed',
        message: err?.message || 'Unable to reject workflow.',
      });
    } finally {
      setMutatingId(null);
    }
  };

  return (
    <div className="space-y-5">
      {error ? (
        <Alert
          type="error"
          title="Workflow Load Failed"
          message={error.message}
          autoClose={false}
        />
      ) : null}

      <section className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <MetricCard
          title="Total Workflows"
          value={loading ? '...' : stats?.totalWorkflows || 0}
          subtitle="All instances"
          icon={Activity}
          tone="neutral"
        />
        <MetricCard
          title="Active"
          value={loading ? '...' : stats?.active || activeRows.length}
          subtitle="In progress"
          icon={ListChecks}
          tone="success"
        />
        <MetricCard
          title="Pending"
          value={loading ? '...' : stats?.pending || pendingRows.length}
          subtitle="Awaiting approval"
          icon={Clock3}
          tone="warning"
        />
        <MetricCard
          title="My Inbox"
          value={inboxApi.loading ? '...' : (inboxApi.data || []).length}
          subtitle="Tasks assigned to me"
          icon={Settings}
          tone="danger"
        />
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card>
          <h2 className="text-lg font-semibold text-slate-900">
            Create Workflow Instance
          </h2>
          <form className="mt-4 space-y-3" onSubmit={createWorkflow}>
            <label className="block text-sm font-medium text-slate-700">
              Type
              <select
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                value={createForm.type}
                onChange={(e) =>
                  setCreateForm((p) => ({
                    ...p,
                    type: e.target.value as WorkflowType,
                  }))
                }
              >
                {TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </label>
            <Input
              label="Entity Type"
              value={createForm.entityType}
              onChange={(e) =>
                setCreateForm((p) => ({ ...p, entityType: e.target.value }))
              }
              required
            />
            <Input
              label="Entity ID"
              value={createForm.entityId}
              onChange={(e) =>
                setCreateForm((p) => ({ ...p, entityId: e.target.value }))
              }
              required
            />
            <TextArea
              label="Data (JSON)"
              rows={6}
              value={createForm.dataJson}
              onChange={(e) =>
                setCreateForm((p) => ({ ...p, dataJson: e.target.value }))
              }
            />
            <Button type="submit" isLoading={creating}>
              Create Workflow
            </Button>
          </form>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-slate-900">
            Workflow Definition
          </h2>
          <form className="mt-4 space-y-3" onSubmit={upsertDefinition}>
            <label className="block text-sm font-medium text-slate-700">
              Type
              <select
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                value={definitionForm.type}
                onChange={(e) =>
                  setDefinitionForm((p) => ({
                    ...p,
                    type: e.target.value as WorkflowType,
                  }))
                }
              >
                {TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </label>
            <Input
              label="SLA Minutes"
              type="number"
              value={definitionForm.slaMinutes}
              onChange={(e) =>
                setDefinitionForm((p) => ({ ...p, slaMinutes: e.target.value }))
              }
            />
            <Input
              label="Approver Roles (CSV)"
              value={definitionForm.approverRolesCsv}
              onChange={(e) =>
                setDefinitionForm((p) => ({
                  ...p,
                  approverRolesCsv: e.target.value,
                }))
              }
            />
            <Input
              label="Required Approvals"
              type="number"
              value={definitionForm.requiredApprovals}
              onChange={(e) =>
                setDefinitionForm((p) => ({
                  ...p,
                  requiredApprovals: e.target.value,
                }))
              }
            />
            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={definitionForm.parallelApproval}
                  onChange={(e) =>
                    setDefinitionForm((p) => ({
                      ...p,
                      parallelApproval: e.target.checked,
                    }))
                  }
                />
                Parallel Approval
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={definitionForm.requiresApproval}
                  onChange={(e) =>
                    setDefinitionForm((p) => ({
                      ...p,
                      requiresApproval: e.target.checked,
                    }))
                  }
                />
                Requires Approval
              </label>
            </div>
            <Button type="submit" isLoading={savingDefinition}>
              Save Definition
            </Button>
          </form>
        </Card>
      </section>

      <Card>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">
            Pending Queue
          </h2>

          <Button
            variant="secondary"
            onClick={() => {
              window.location.href = '/admin/workflow/document-reviews';
            }}
          >
            Document Verification Queue
          </Button>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
          <label className="block text-sm font-medium text-slate-700">
            Role Filter
            <select
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              value={pendingRole}
              onChange={(e) => setPendingRole(e.target.value)}
            >
              <option value="ALL">ALL</option>
              <option value="ADMIN">ADMIN</option>
              <option value="HOD">HOD</option>
              <option value="FACULTY">FACULTY</option>
              <option value="FINANCE">FINANCE</option>
            </select>
          </label>
          <div className="md:col-span-2">
            <Input
              label="Search Queue"
              placeholder="Workflow ID, type, entity type/id"
              value={pendingQuery}
              onChange={(e) => setPendingQuery(e.target.value)}
            />
          </div>
        </div>
        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Workflow</th>
                <th className="px-4 py-3">Entity</th>
                <th className="px-4 py-3">State</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredPendingRows.map((wf) => (
                <tr key={wf.id}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900">{wf.type}</p>
                    <p className="text-xs text-slate-500">{wf.id}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {wf.entityType}: {wf.entityId}
                  </td>
                  <td className="px-4 py-3">{wf.state}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        onClick={() => approveWorkflow(wf.id)}
                        isLoading={mutatingId === wf.id}
                      >
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => rejectWorkflow(wf.id)}
                        isLoading={mutatingId === wf.id}
                      >
                        Reject
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setSelectedWorkflowId(wf.id)}
                      >
                        Open Audit
                      </Button>
                    </div>
                    <div className="mt-2">
                      <Input
                        label="Reject Reason"
                        value={rejectReasons[wf.id] || ''}
                        onChange={(e) =>
                          setRejectReasons((prev) => ({
                            ...prev,
                            [wf.id]: e.target.value,
                          }))
                        }
                        placeholder="Mandatory for reject endpoint"
                      />
                    </div>
                  </td>
                </tr>
              ))}
              {filteredPendingRows.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-5 text-slate-500">
                    No pending workflows for this filter.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </Card>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card>
          <h2 className="text-lg font-semibold text-slate-900">My Approval Inbox</h2>
          <p className="mt-1 text-sm text-slate-600">
            Personal queue from <code>/workflows/inbox/me</code>
          </p>
          <div className="mt-3 space-y-2">
            {(inboxApi.data || []).map((item: any, idx: number) => (
              <div
                key={String(item.id || idx)}
                className="rounded-lg border border-slate-200 p-3"
              >
                <p className="text-sm font-medium text-slate-900">
                  {item.type || item.workflowType || 'Workflow'}
                </p>
                <p className="text-xs text-slate-600">
                  {item.id || item.workflowInstanceId || '-'}
                </p>
              </div>
            ))}
            {(inboxApi.data || []).length === 0 ? (
              <p className="text-sm text-slate-500">Inbox is empty.</p>
            ) : null}
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-slate-900">Entity Workflow History</h2>
          <form
            className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault();
              entityHistoryApi.refetch();
            }}
          >
            <Input
              label="Entity Type"
              value={entityHistoryForm.entityType}
              onChange={(e) =>
                setEntityHistoryForm((p) => ({ ...p, entityType: e.target.value }))
              }
              required
            />
            <Input
              label="Entity ID"
              value={entityHistoryForm.entityId}
              onChange={(e) =>
                setEntityHistoryForm((p) => ({ ...p, entityId: e.target.value }))
              }
              required
            />
            <div className="md:col-span-2">
              <Button type="submit" variant="secondary">
                Load Entity History
              </Button>
            </div>
          </form>
          <pre className="mt-3 max-h-64 overflow-auto rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
            {JSON.stringify(entityHistoryApi.data || [], null, 2)}
          </pre>
        </Card>
      </section>

      <Card>
        <h2 className="text-lg font-semibold text-slate-900">Workflow Audit Explorer</h2>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="md:col-span-2">
            <Input
              label="Workflow ID"
              value={selectedWorkflowId}
              onChange={(e) => setSelectedWorkflowId(e.target.value)}
              placeholder="Paste workflow instance ID"
            />
          </div>
          <div className="flex items-end">
            <Button
              variant="secondary"
              disabled={!selectedWorkflowId.trim()}
              onClick={() =>
                Promise.all([workflowDetailsApi.refetch(), auditApi.refetch()])
              }
            >
              Refresh Audit
            </Button>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
          <div>
            <p className="mb-1 text-sm font-semibold text-slate-700">Workflow Details</p>
            <pre className="max-h-72 overflow-auto rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
              {JSON.stringify(workflowDetailsApi.data || null, null, 2)}
            </pre>
          </div>
          <div>
            <p className="mb-1 text-sm font-semibold text-slate-700">Audit Trail</p>
            <pre className="max-h-72 overflow-auto rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
              {JSON.stringify(auditApi.data || [], null, 2)}
            </pre>
          </div>
        </div>
      </Card>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card>
          <h2 className="text-lg font-semibold text-slate-900">
            Definitions Snapshot
          </h2>
          <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">SLA (min)</th>
                  <th className="px-4 py-3">Active</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {definitionRows.map((row) => (
                  <tr key={row.id}>
                    <td className="px-4 py-3 text-slate-700">{row.type}</td>
                    <td className="px-4 py-3 text-slate-700">
                      {row.slaMinutes || 0}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {row.isActive ? 'YES' : 'NO'}
                    </td>
                  </tr>
                ))}
                {definitionRows.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-4 py-5 text-slate-500">
                      No workflow definitions found.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-slate-900">
            Dead-Letter Recovery
          </h2>
          <div className="mt-4 space-y-2">
            {deadRows.map((row) => (
              <div
                key={row.id}
                className="flex items-center justify-between rounded-lg border border-slate-200 p-3"
              >
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    {row.workflowInstanceId}
                  </p>
                  <p className="text-xs text-slate-600">{row.reason}</p>
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => recoverDeadLetter(row.id)}
                  isLoading={recoveringId === row.id}
                >
                  <RotateCcw className="mr-1 h-3.5 w-3.5" />
                  Recover
                </Button>
              </div>
            ))}
            {deadRows.length === 0 ? (
              <p className="text-sm text-slate-500">No dead-letter items.</p>
            ) : null}
          </div>
        </Card>
      </section>
    </div>
  );
}
