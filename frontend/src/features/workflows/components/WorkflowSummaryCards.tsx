'use client';

import { Activity, Clock3, Inbox, ListChecks } from 'lucide-react';
import { MetricCard } from '@/components/Card';
import { WorkflowStats } from '../types';

interface WorkflowSummaryCardsProps {
  stats?: WorkflowStats;
  activeCount: number;
  pendingCount: number;
  inboxCount: number;
  loading?: boolean;
}

export function WorkflowSummaryCards({
  stats,
  activeCount,
  pendingCount,
  inboxCount,
  loading = false,
}: WorkflowSummaryCardsProps) {
  const value = (count: number) => (loading ? '...' : count);

  return (
    <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      <MetricCard
        title="Total Workflows"
        value={value(stats?.totalWorkflows || 0)}
        subtitle="All workflow instances"
        icon={Activity}
        tone="neutral"
      />
      <MetricCard
        title="Active"
        value={value(stats?.active || activeCount)}
        subtitle="In progress"
        icon={ListChecks}
        tone="success"
      />
      <MetricCard
        title="Pending"
        value={value(stats?.pending || pendingCount)}
        subtitle="Awaiting approval"
        icon={Clock3}
        tone="warning"
      />
      <MetricCard
        title="My Inbox"
        value={value(inboxCount)}
        subtitle="Assigned to your roles"
        icon={Inbox}
        tone="danger"
      />
    </section>
  );
}

