'use client';

import { Badge } from '@/components/Badge';
import { ScholarshipApplicationStatus } from '../types';

interface StatusBadgeProps {
  status: ScholarshipApplicationStatus | string;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const normalized = String(status || 'PENDING').toUpperCase();

  if (normalized === 'APPROVED') {
    return <Badge variant="success">Approved</Badge>;
  }

  if (normalized === 'REJECTED') {
    return <Badge variant="danger">Rejected</Badge>;
  }

  return <Badge variant="warning">Pending</Badge>;
}

