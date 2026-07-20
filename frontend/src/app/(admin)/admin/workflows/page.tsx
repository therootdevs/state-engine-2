'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { FileCheck2, RefreshCw, Search } from 'lucide-react';
import { ToastManager } from '@/components/Alert';
import { Button } from '@/components/Button';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { Input, Select } from '@/components/Input';
import {
  CreateWorkflowForm,
  WorkflowDefinitionForm,
} from '@/features/workflows/components/WorkflowForms';
import { WorkflowDetailsDialog } from '@/features/workflows/components/WorkflowDetailsDialog';
import { WorkflowReviewDialog } from '@/features/workflows/components/WorkflowReviewDialog';
import { WorkflowErrorState } from '@/features/workflows/components/WorkflowStates';
import { WorkflowSummaryCards } from '@/features/workflows/components/WorkflowSummaryCards';
import {
  DeadLetterList,
  DefinitionsTable,
  InboxTable,
  WorkflowTable,
} from '@/features/workflows/components/WorkflowTables';
import {
  useEntityWorkflowHistory,
  useWorkflowDashboard,
  useWorkflowDetails,
  useWorkflowMutations,
  workflowKeys,
} from '@/features/workflows/hooks';
import { WorkflowInstance } from '@/features/workflows/types';
import {
  getErrorMessage,
  matchesWorkflowQuery,
} from '@/features/workflows/utils';

type RoleFilter = 'ALL' | 'ADMIN' | 'HOD' | 'FACULTY' | 'FINANCE';

const roleOptions: Array<{ value: RoleFilter; label: string }> = [
  { value: 'ALL', label: 'All roles' },
  { value: 'ADMIN', label: 'Admin' },
  { value: 'HOD', label: 'HOD' },
  { value: 'FACULTY', label: 'Faculty' },
  { value: 'FINANCE', label: 'Finance' },
];

export default function AdminWorkflowsPage() {
  const queryClient = useQueryClient();
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('ALL');
  const [query, setQuery] = useState('');
  const [reviewWorkflow, setReviewWorkflow] = useState<WorkflowInstance | null>(
    null,
  );
  const [detailsWorkflowId, setDetailsWorkflowId] = useState('');
  const [entityForm, setEntityForm] = useState({
    entityType: '',
    entityId: '',
  });
  const [entitySearch, setEntitySearch] = useState({
    entityType: '',
    entityId: '',
  });

  const {
    statsQuery,
    activeQuery,
    pendingQuery,
    inboxQuery,
    definitionsQuery,
    deadLettersQuery,
  } = useWorkflowDashboard(roleFilter === 'ALL' ? undefined : roleFilter);
  const { detailsQuery, auditQuery } = useWorkflowDetails(detailsWorkflowId);
  const entityHistoryQuery = useEntityWorkflowHistory(
    entitySearch.entityType,
    entitySearch.entityId,
  );
  const {
    createMutation,
    definitionMutation,
    approveMutation,
    rejectMutation,
    recoverMutation,
  } = useWorkflowMutations();

  const activeRows = useMemo(() => activeQuery.data || [], [activeQuery.data]);
  const pendingRows = useMemo(
    () => pendingQuery.data || [],
    [pendingQuery.data],
  );
  const inboxRows = useMemo(() => inboxQuery.data || [], [inboxQuery.data]);
  const definitionRows = useMemo(
    () => definitionsQuery.data || [],
    [definitionsQuery.data],
  );
  const deadRows = useMemo(
    () => deadLettersQuery.data || [],
    [deadLettersQuery.data],
  );
  const entityHistoryRows = useMemo(
    () => entityHistoryQuery.data || [],
    [entityHistoryQuery.data],
  );

  const filteredPendingRows = useMemo(
    () =>
      pendingRows.filter((workflow) => matchesWorkflowQuery(workflow, query)),
    [pendingRows, query],
  );
  const filteredActiveRows = useMemo(
    () =>
      activeRows.filter((workflow) => matchesWorkflowQuery(workflow, query)),
    [activeRows, query],
  );

  const loading =
    statsQuery.isLoading ||
    activeQuery.isLoading ||
    pendingQuery.isLoading ||
    inboxQuery.isLoading;
  const loadError =
    statsQuery.error ||
    activeQuery.error ||
    pendingQuery.error ||
    inboxQuery.error ||
    definitionsQuery.error ||
    deadLettersQuery.error;
  const reviewLoading = approveMutation.isPending || rejectMutation.isPending;

  const refreshAll = () =>
    queryClient.invalidateQueries({ queryKey: workflowKeys.root });

  const openDetails = (workflow: WorkflowInstance) => {
    setDetailsWorkflowId(workflow.id);
  };

  const approveSelectedWorkflow = async () => {
    if (!reviewWorkflow) return;
    try {
      await approveMutation.mutateAsync(reviewWorkflow.id);
      setReviewWorkflow(null);
      ToastManager.notify({
        type: 'success',
        title: 'Workflow approved',
        message: 'The workflow has moved forward successfully.',
      });
    } catch (error) {
      ToastManager.notify({
        type: 'error',
        title: 'Approve failed',
        message: getErrorMessage(error, 'Unable to approve workflow.'),
      });
    }
  };

  const rejectSelectedWorkflow = async (reason: string) => {
    if (!reviewWorkflow) return;
    if (!reason.trim()) {
      ToastManager.notify({
        type: 'error',
        title: 'Reason required',
        message: 'Please enter a rejection reason before rejecting.',
      });
      return;
    }

    try {
      await rejectMutation.mutateAsync({ id: reviewWorkflow.id, reason });
      setReviewWorkflow(null);
      ToastManager.notify({
        type: 'success',
        title: 'Workflow rejected',
        message: 'The workflow has been rejected with remarks.',
      });
    } catch (error) {
      ToastManager.notify({
        type: 'error',
        title: 'Reject failed',
        message: getErrorMessage(error, 'Unable to reject workflow.'),
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-medium text-neutral-500">
            Admin / Workflows
          </p>
          <h2 className="mt-1 text-2xl font-bold text-neutral-950">
            Workflow Control
          </h2>
          <p className="mt-2 max-w-3xl text-sm text-neutral-600">
            Create workflow instances, review pending approvals, inspect audit
            trails, and recover failed workflow transitions.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="secondary"
            className="gap-2"
            onClick={refreshAll}
            isLoading={loading}
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
          <Link href="/admin/workflow/document-reviews">
            <Button type="button" className="gap-2">
              <FileCheck2 className="h-4 w-4" />
              Document Queue
            </Button>
          </Link>
        </div>
      </div>

      <WorkflowSummaryCards
        stats={statsQuery.data}
        activeCount={activeRows.length}
        pendingCount={pendingRows.length}
        inboxCount={inboxRows.length}
        loading={loading}
      />

      {loadError ? (
        <WorkflowErrorState
          message={getErrorMessage(
            loadError,
            'Please try refreshing the page.',
          )}
          onRetry={refreshAll}
        />
      ) : null}

      <Card>
        <CardHeader
          title="Approval Queues"
          subtitle="Filter pending and active workflows by role, type, state, or entity."
        />
        <CardBody>
          <div className="mb-5 grid gap-3 lg:grid-cols-[220px_1fr]">
            <Select
              label="Role Filter"
              options={roleOptions}
              value={roleFilter}
              onChange={(event) =>
                setRoleFilter(event.target.value as RoleFilter)
              }
            />
            <Input
              label="Search"
              icon={<Search className="h-4 w-4" />}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Workflow ID, type, status, entity type, or entity ID"
            />
          </div>

          <div className="space-y-6">
            <div>
              <h3 className="mb-3 text-sm font-semibold text-neutral-900">
                Pending Approval
              </h3>
              <WorkflowTable
                rows={filteredPendingRows}
                emptyTitle="No pending workflows"
                emptyMessage="Pending approvals for the selected role will appear here."
                onReview={setReviewWorkflow}
                onDetails={openDetails}
              />
            </div>
            <div>
              <h3 className="mb-3 text-sm font-semibold text-neutral-900">
                Active Workflows
              </h3>
              <WorkflowTable
                rows={filteredActiveRows}
                emptyTitle="No active workflows"
                emptyMessage="Active workflow instances will appear here."
                onDetails={openDetails}
              />
            </div>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="My Approval Inbox"
          subtitle="Tasks assigned to your current admin roles."
        />
        <CardBody>
          <InboxTable
            tasks={inboxRows}
            onReview={setReviewWorkflow}
            onDetails={openDetails}
          />
        </CardBody>
      </Card>

      <section className="grid gap-5 xl:grid-cols-2">
        <CreateWorkflowForm
          isLoading={createMutation.isPending}
          onJsonError={(message) =>
            ToastManager.notify({
              type: 'error',
              title: 'Invalid JSON',
              message,
            })
          }
          onSubmit={async (payload) => {
            try {
              await createMutation.mutateAsync(payload);
              ToastManager.notify({
                type: 'success',
                title: 'Workflow created',
                message: 'A new workflow instance has been started.',
              });
            } catch (error) {
              ToastManager.notify({
                type: 'error',
                title: 'Create failed',
                message: getErrorMessage(error, 'Unable to create workflow.'),
              });
            }
          }}
        />
        <WorkflowDefinitionForm
          isLoading={definitionMutation.isPending}
          onSubmit={async (payload) => {
            try {
              await definitionMutation.mutateAsync(payload);
              ToastManager.notify({
                type: 'success',
                title: 'Definition saved',
                message: `Workflow definition updated for ${payload.type}.`,
              });
            } catch (error) {
              ToastManager.notify({
                type: 'error',
                title: 'Save failed',
                message: getErrorMessage(error, 'Unable to save definition.'),
              });
            }
          }}
        />
      </section>

      <section className="grid gap-5 xl:grid-cols-2">
        <Card>
          <CardHeader
            title="Definitions"
            subtitle="Latest approval rules configured by workflow type."
          />
          <CardBody>
            <DefinitionsTable rows={definitionRows} />
          </CardBody>
        </Card>
        <Card>
          <CardHeader
            title="Dead-Letter Recovery"
            subtitle="Recover workflow transitions that failed validation or processing."
          />
          <CardBody>
            <DeadLetterList
              rows={deadRows}
              recoveringId={recoverMutation.variables || null}
              onRecover={async (id) => {
                try {
                  await recoverMutation.mutateAsync(id);
                  ToastManager.notify({
                    type: 'success',
                    title: 'Workflow recovered',
                    message: 'The dead-letter item has been marked recovered.',
                  });
                } catch (error) {
                  ToastManager.notify({
                    type: 'error',
                    title: 'Recovery failed',
                    message: getErrorMessage(
                      error,
                      'Unable to recover workflow.',
                    ),
                  });
                }
              }}
            />
          </CardBody>
        </Card>
      </section>

      <Card>
        <CardHeader
          title="Entity Workflow History"
          subtitle="Find all workflows linked to a specific ERP entity."
        />
        <CardBody>
          <form
            className="mb-5 grid gap-3 lg:grid-cols-[1fr_1fr_auto]"
            onSubmit={(event) => {
              event.preventDefault();
              setEntitySearch({
                entityType: entityForm.entityType.trim(),
                entityId: entityForm.entityId.trim(),
              });
            }}
          >
            <Input
              label="Entity Type"
              value={entityForm.entityType}
              onChange={(event) =>
                setEntityForm((prev) => ({
                  ...prev,
                  entityType: event.target.value,
                }))
              }
              required
            />
            <Input
              label="Entity ID"
              value={entityForm.entityId}
              onChange={(event) =>
                setEntityForm((prev) => ({
                  ...prev,
                  entityId: event.target.value,
                }))
              }
              required
            />
            <div className="flex items-end">
              <Button type="submit" variant="secondary">
                Load History
              </Button>
            </div>
          </form>
          <WorkflowTable
            rows={entityHistoryRows}
            emptyTitle="No entity history loaded"
            emptyMessage="Enter an entity type and ID to see related workflows."
            onDetails={openDetails}
          />
        </CardBody>
      </Card>

      <WorkflowReviewDialog
        workflow={reviewWorkflow}
        isOpen={!!reviewWorkflow}
        isLoading={reviewLoading}
        onClose={() => setReviewWorkflow(null)}
        onApprove={approveSelectedWorkflow}
        onReject={rejectSelectedWorkflow}
      />
      <WorkflowDetailsDialog
        workflow={detailsQuery.data}
        audit={auditQuery.data || []}
        isOpen={!!detailsWorkflowId}
        loading={detailsQuery.isLoading || auditQuery.isLoading}
        onClose={() => setDetailsWorkflowId('')}
      />
    </div>
  );
}
