'use client';

import { Badge } from '@/components/Badge';
import { WorkflowState } from '../types';

export function WorkflowStatusBadge({
  state,
}: {
  state: WorkflowState | string;
}) {
  const normalized = String(state || 'PENDING').toUpperCase();

  if (normalized === 'COMPLETED' || normalized === 'APPROVED') {
    return <Badge variant="success">{normalized}</Badge>;
  }

  if (normalized === 'REJECTED' || normalized === 'CANCELLED') {
    return <Badge variant="danger">{normalized}</Badge>;
  }

  if (normalized === 'PROCESSING') {
    return <Badge variant="info">PROCESSING</Badge>;
  }

  return <Badge variant="warning">PENDING</Badge>;
}
