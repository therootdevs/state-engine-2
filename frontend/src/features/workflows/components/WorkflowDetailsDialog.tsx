'use client';

import { Modal } from '@/components/Modal';
import { WorkflowInstance, WorkflowTransition } from '../types';
import { formatDateTime } from '../utils';
import { WorkflowStatusBadge } from './WorkflowStatusBadge';

interface WorkflowDetailsDialogProps {
  workflow?: WorkflowInstance | null;
  audit: WorkflowTransition[];
  isOpen: boolean;
  loading?: boolean;
  onClose: () => void;
}

export function WorkflowDetailsDialog({
  workflow,
  audit,
  isOpen,
  loading = false,
  onClose,
}: WorkflowDetailsDialogProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Workflow Details" size="lg">
      {loading ? (
        <p className="text-sm text-neutral-500">Loading workflow details...</p>
      ) : workflow ? (
        <div className="space-y-5">
          <div className="grid gap-4 text-sm sm:grid-cols-2">
            <Info label="Workflow ID" value={workflow.id} />
            <Info label="Type" value={workflow.type} />
            <Info
              label="Entity"
              value={`${workflow.entityType}: ${workflow.entityId}`}
            />
            <Info label="Created" value={formatDateTime(workflow.createdAt)} />
            <div>
              <p className="text-neutral-500">Status</p>
              <div className="mt-1">
                <WorkflowStatusBadge state={workflow.state} />
              </div>
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold text-neutral-900">
              Audit Trail
            </p>
            <div className="mt-3 space-y-3">
              {audit.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-neutral-200 p-3 text-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-neutral-950">
                      {item.fromState || 'START'} to {item.toState}
                    </p>
                    <span className="text-xs text-neutral-500">
                      {formatDateTime(item.timestamp)}
                    </span>
                  </div>
                  <p className="mt-1 text-neutral-600">
                    {item.reason || 'No reason recorded.'}
                  </p>
                </div>
              ))}
              {audit.length === 0 ? (
                <p className="text-sm text-neutral-500">
                  No audit entries found.
                </p>
              ) : null}
            </div>
          </div>
        </div>
      ) : (
        <p className="text-sm text-neutral-500">Workflow not found.</p>
      )}
    </Modal>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-neutral-500">{label}</p>
      <p className="mt-1 break-words font-semibold text-neutral-950">{value}</p>
    </div>
  );
}
