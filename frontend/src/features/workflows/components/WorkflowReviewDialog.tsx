'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/Button';
import { Modal } from '@/components/Modal';
import { TextArea } from '@/components/Input';
import { WorkflowInstance } from '../types';
import { formatDateTime } from '../utils';
import { WorkflowStatusBadge } from './WorkflowStatusBadge';

interface WorkflowReviewDialogProps {
  workflow: WorkflowInstance | null;
  isOpen: boolean;
  isLoading: boolean;
  onClose: () => void;
  onApprove: () => void;
  onReject: (reason: string) => void;
}

export function WorkflowReviewDialog({
  workflow,
  isOpen,
  isLoading,
  onClose,
  onApprove,
  onReject,
}: WorkflowReviewDialogProps) {
  const [reason, setReason] = useState('');

  useEffect(() => {
    setReason('');
  }, [workflow?.id]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Review Workflow"
      size="lg"
      footer={
        <>
          <Button
            type="button"
            variant="secondary"
            disabled={isLoading}
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="danger"
            isLoading={isLoading}
            onClick={() => onReject(reason)}
          >
            Reject
          </Button>
          <Button type="button" isLoading={isLoading} onClick={onApprove}>
            Approve
          </Button>
        </>
      }
    >
      {workflow ? (
        <div className="space-y-5">
          <div className="grid gap-4 text-sm sm:grid-cols-2">
            <Info label="Workflow" value={workflow.type} />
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
          <TextArea
            label="Reject Reason"
            rows={4}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="Required only when rejecting"
          />
        </div>
      ) : null}
    </Modal>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-neutral-500">{label}</p>
      <p className="mt-1 font-semibold text-neutral-950">{value}</p>
    </div>
  );
}
