'use client';

import {
  CheckCircle2,
  Clock3,
  FileCheck2,
  GraduationCap,
  XCircle,
} from 'lucide-react';
import { MetricCard } from '@/components/Card';
import { ScholarshipSummary } from '../types';

interface SummaryCardsProps {
  summary: ScholarshipSummary;
  mode: 'student' | 'admin';
  loading?: boolean;
}

export function SummaryCards({
  summary,
  mode,
  loading = false,
}: SummaryCardsProps) {
  const value = (count: number) => (loading ? '...' : count);

  if (mode === 'admin') {
    return (
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Pending"
          value={value(summary.pending)}
          subtitle="Waiting for review"
          icon={Clock3}
          tone="warning"
        />
        <MetricCard
          title="Approved"
          value={value(summary.approved)}
          subtitle="Accepted applications"
          icon={CheckCircle2}
          tone="success"
        />
        <MetricCard
          title="Rejected"
          value={value(summary.rejected)}
          subtitle="Declined applications"
          icon={XCircle}
          tone="danger"
        />
        <MetricCard
          title="Total Applications"
          value={value(summary.total)}
          subtitle="All scholarship requests"
          icon={FileCheck2}
          tone="neutral"
        />
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <MetricCard
        title="Eligible Scholarships"
        value={value(summary.eligible)}
        subtitle="Recommended for you"
        icon={GraduationCap}
        tone="neutral"
      />
      <MetricCard
        title="Applied Scholarships"
        value={value(summary.applied)}
        subtitle="Submitted applications"
        icon={FileCheck2}
        tone="warning"
      />
      <MetricCard
        title="Approved Scholarships"
        value={value(summary.approved)}
        subtitle="Accepted applications"
        icon={CheckCircle2}
        tone="success"
      />
      <MetricCard
        title="Rejected Scholarships"
        value={value(summary.rejected)}
        subtitle="Declined applications"
        icon={XCircle}
        tone="danger"
      />
    </div>
  );
}
