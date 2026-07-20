'use client';

import { FormEvent, useState } from 'react';
import { Button } from '@/components/Button';
import { Card, CardHeader } from '@/components/Card';
import { Input, Select, TextArea } from '@/components/Input';
import { safeJsonParse } from '@/utils/json';
import {
  CreateWorkflowPayload,
  UpsertWorkflowDefinitionPayload,
  WORKFLOW_TYPES,
  WorkflowType,
} from '../types';

interface CreateWorkflowFormProps {
  isLoading: boolean;
  onSubmit: (payload: CreateWorkflowPayload) => void;
  onJsonError: (message: string) => void;
}

const typeOptions = WORKFLOW_TYPES.map((type) => ({
  value: type,
  label: type,
}));

export function CreateWorkflowForm({
  isLoading,
  onSubmit,
  onJsonError,
}: CreateWorkflowFormProps) {
  const [form, setForm] = useState({
    type: 'ADMISSION' as WorkflowType,
    entityType: 'AdmissionApplication',
    entityId: '',
    dataJson: '{}',
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const parsed = safeJsonParse(form.dataJson || '{}');
    if (!parsed.ok) {
      onJsonError(parsed.error);
      return;
    }

    onSubmit({
      type: form.type,
      entityType: form.entityType.trim(),
      entityId: form.entityId.trim(),
      data: parsed.value as Record<string, unknown>,
    });
    setForm((prev) => ({ ...prev, entityId: '', dataJson: '{}' }));
  };

  return (
    <Card>
      <CardHeader
        title="Create Workflow"
        subtitle="Start a workflow instance for an existing ERP entity."
      />
      <form className="space-y-4" onSubmit={submit}>
        <Select
          label="Type"
          options={typeOptions}
          value={form.type}
          onChange={(event) =>
            setForm((prev) => ({
              ...prev,
              type: event.target.value as WorkflowType,
            }))
          }
        />
        <Input
          label="Entity Type"
          value={form.entityType}
          onChange={(event) =>
            setForm((prev) => ({ ...prev, entityType: event.target.value }))
          }
          required
        />
        <Input
          label="Entity ID"
          value={form.entityId}
          onChange={(event) =>
            setForm((prev) => ({ ...prev, entityId: event.target.value }))
          }
          required
        />
        <TextArea
          label="Workflow Data JSON"
          rows={5}
          value={form.dataJson}
          onChange={(event) =>
            setForm((prev) => ({ ...prev, dataJson: event.target.value }))
          }
        />
        <Button type="submit" isLoading={isLoading}>
          Create Workflow
        </Button>
      </form>
    </Card>
  );
}

interface WorkflowDefinitionFormProps {
  isLoading: boolean;
  onSubmit: (payload: UpsertWorkflowDefinitionPayload) => void;
}

export function WorkflowDefinitionForm({
  isLoading,
  onSubmit,
}: WorkflowDefinitionFormProps) {
  const [form, setForm] = useState({
    type: 'ADMISSION' as WorkflowType,
    slaMinutes: '1440',
    approverRolesCsv: 'ADMIN,HOD',
    requiredApprovals: '1',
    parallelApproval: false,
    requiresApproval: true,
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const approverRoles = form.approverRolesCsv
      .split(',')
      .map((role) => role.trim().toUpperCase())
      .filter(Boolean);

    onSubmit({
      type: form.type,
      slaMinutes: Number(form.slaMinutes || 0),
      steps: {
        approverRoles,
        requiredApprovals: Number(form.requiredApprovals || 1),
        parallelApproval: form.parallelApproval,
        requiresApproval: form.requiresApproval,
      },
    });
  };

  return (
    <Card>
      <CardHeader
        title="Workflow Definition"
        subtitle="Configure approvers, approval count, and SLA for a workflow type."
      />
      <form className="space-y-4" onSubmit={submit}>
        <Select
          label="Type"
          options={typeOptions}
          value={form.type}
          onChange={(event) =>
            setForm((prev) => ({
              ...prev,
              type: event.target.value as WorkflowType,
            }))
          }
        />
        <Input
          label="SLA Minutes"
          type="number"
          min={0}
          value={form.slaMinutes}
          onChange={(event) =>
            setForm((prev) => ({ ...prev, slaMinutes: event.target.value }))
          }
        />
        <Input
          label="Approver Roles"
          value={form.approverRolesCsv}
          onChange={(event) =>
            setForm((prev) => ({
              ...prev,
              approverRolesCsv: event.target.value,
            }))
          }
        />
        <Input
          label="Required Approvals"
          type="number"
          min={1}
          value={form.requiredApprovals}
          onChange={(event) =>
            setForm((prev) => ({
              ...prev,
              requiredApprovals: event.target.value,
            }))
          }
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex items-center gap-2 text-sm font-medium text-neutral-700">
            <input
              type="checkbox"
              checked={form.parallelApproval}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  parallelApproval: event.target.checked,
                }))
              }
            />
            Parallel Approval
          </label>
          <label className="flex items-center gap-2 text-sm font-medium text-neutral-700">
            <input
              type="checkbox"
              checked={form.requiresApproval}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  requiresApproval: event.target.checked,
                }))
              }
            />
            Requires Approval
          </label>
        </div>
        <Button type="submit" isLoading={isLoading}>
          Save Definition
        </Button>
      </form>
    </Card>
  );
}
