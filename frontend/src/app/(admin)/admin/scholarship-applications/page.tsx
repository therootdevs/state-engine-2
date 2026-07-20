'use client';

import { useMemo, useState } from 'react';
import { Eye, RefreshCw, Search } from 'lucide-react';
import { ToastManager } from '@/components/Alert';
import { Button } from '@/components/Button';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { Table } from '@/components/Table';
import {
  EmptyState,
  ErrorState,
} from '@/features/scholarships/components/States';
import { ReviewDialog } from '@/features/scholarships/components/ReviewDialog';
import { StatusBadge } from '@/features/scholarships/components/StatusBadge';
import { SummaryCards } from '@/features/scholarships/components/SummaryCards';
import {
  useReviewScholarshipApplication,
  useScholarshipApplications,
} from '@/features/scholarships/hooks';
import {
  ScholarshipApplication,
  ScholarshipApplicationStatus,
  ScholarshipSummary,
} from '@/features/scholarships/types';
import {
  formatCurrency,
  formatDate,
  getStudentName,
} from '@/features/scholarships/utils';

type StatusFilter = 'ALL' | ScholarshipApplicationStatus;

interface ApplicationTableRow extends ScholarshipApplication {
  studentName: string;
  registrationNumber: string;
  scholarshipName: string;
  categoryLabel: string;
  incomeLabel: string;
  appliedDateLabel: string;
  actionLabel: string;
}

const STATUS_FILTERS: StatusFilter[] = [
  'ALL',
  'PENDING',
  'APPROVED',
  'REJECTED',
];

export default function AdminScholarshipApplicationsPage() {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [selectedApplication, setSelectedApplication] =
    useState<ScholarshipApplication | null>(null);
  const applicationsQuery = useScholarshipApplications();
  const reviewMutation = useReviewScholarshipApplication();

  const applications = useMemo(
    () => applicationsQuery.data || [],
    [applicationsQuery.data],
  );

  const summary = useMemo<ScholarshipSummary>(
    () => ({
      eligible: 0,
      applied: applications.length,
      approved: applications.filter((item) => item.status === 'APPROVED')
        .length,
      rejected: applications.filter((item) => item.status === 'REJECTED')
        .length,
      pending: applications.filter((item) => item.status === 'PENDING').length,
      total: applications.length,
    }),
    [applications],
  );

  const filteredApplications = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return applications.filter((application) => {
      const studentName = getStudentName(application).toLowerCase();
      const registrationNo = String(
        application.student?.registrationNo || '',
      ).toLowerCase();
      const scholarshipName = String(
        application.scholarship?.name || '',
      ).toLowerCase();
      const category = String(
        application.student?.category ||
          application.scholarship?.eligibleCategory ||
          '',
      ).toLowerCase();
      const matchesStatus =
        statusFilter === 'ALL' || application.status === statusFilter;
      const matchesQuery =
        !normalizedQuery ||
        studentName.includes(normalizedQuery) ||
        registrationNo.includes(normalizedQuery) ||
        scholarshipName.includes(normalizedQuery) ||
        category.includes(normalizedQuery);

      return matchesStatus && matchesQuery;
    });
  }, [applications, query, statusFilter]);

  const tableRows = useMemo<ApplicationTableRow[]>(
    () =>
      filteredApplications.map((application) => ({
        ...application,
        studentName: getStudentName(application),
        registrationNumber: application.student?.registrationNo || '-',
        scholarshipName: application.scholarship?.name || '-',
        categoryLabel:
          application.student?.category ||
          application.scholarship?.eligibleCategory ||
          '-',
        incomeLabel: formatCurrency(application.student?.annualFamilyIncome),
        appliedDateLabel: formatDate(application.appliedAt),
        actionLabel: 'Review',
      })),
    [filteredApplications],
  );

  const reviewApplication = async (
    status: Exclude<ScholarshipApplicationStatus, 'PENDING'>,
    remarks: string,
  ) => {
    if (!selectedApplication) return;

    try {
      await reviewMutation.mutateAsync({
        applicationId: selectedApplication.id,
        status,
        remarks: remarks.trim() || undefined,
      });
      setSelectedApplication(null);
      ToastManager.notify({
        type: 'success',
        title: 'Application reviewed',
        message: `Application has been ${status.toLowerCase()}.`,
      });
    } catch (err) {
      const message =
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message?: string }).message)
          : 'Unable to update this application.';
      ToastManager.notify({
        type: 'error',
        title: 'Review failed',
        message,
      });
    }
  };

  const retry = () => applicationsQuery.refetch();
  const loading = applicationsQuery.isLoading;
  const error = applicationsQuery.error;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-medium text-neutral-500">
            Admin / Scholarships
          </p>
          <h2 className="mt-1 text-2xl font-bold text-neutral-950">
            Scholarship Applications
          </h2>
          <p className="mt-2 max-w-3xl text-sm text-neutral-600">
            Review student scholarship applications and update approval status.
          </p>
        </div>
        <Button
          type="button"
          variant="secondary"
          className="gap-2"
          isLoading={loading}
          onClick={retry}
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </Button>
      </div>

      <SummaryCards summary={summary} mode="admin" loading={loading} />

      {error ? (
        <ErrorState
          message={
            error instanceof Error
              ? error.message
              : 'Please try refreshing the table.'
          }
          onRetry={retry}
        />
      ) : null}

      <Card>
        <CardHeader
          title="Applications"
          subtitle={`${filteredApplications.length} of ${applications.length} applications`}
        />
        <CardBody>
          <div className="mb-5 grid gap-3 lg:grid-cols-[1fr_220px]">
            <label className="relative block" htmlFor="scholarship-search">
              <span className="sr-only">Search scholarship applications</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                id="scholarship-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by student, registration, scholarship, or category"
                className="w-full rounded-lg border border-neutral-300 bg-white py-2.5 pl-10 pr-3 text-sm text-neutral-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </label>

            <label className="block" htmlFor="scholarship-status-filter">
              <span className="sr-only">Filter by status</span>
              <select
                id="scholarship-status-filter"
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value as StatusFilter)
                }
                className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm text-neutral-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                {STATUS_FILTERS.map((status) => (
                  <option key={status} value={status}>
                    {status === 'ALL'
                      ? 'All statuses'
                      : status.charAt(0) + status.slice(1).toLowerCase()}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {loading && applications.length === 0 ? (
            <div className="rounded-lg border border-dashed border-neutral-300 p-8 text-center text-sm text-neutral-500">
              Loading scholarship applications...
            </div>
          ) : null}

          {!loading && !error && tableRows.length === 0 ? (
            <EmptyState
              title="No applications found"
              message="Submitted student scholarship applications will appear here."
            />
          ) : null}

          {tableRows.length > 0 ? (
            <Table<ApplicationTableRow>
              data={tableRows}
              columns={[
                { key: 'studentName', label: 'Student' },
                { key: 'registrationNumber', label: 'Registration Number' },
                { key: 'scholarshipName', label: 'Scholarship' },
                { key: 'categoryLabel', label: 'Category' },
                { key: 'incomeLabel', label: 'Income' },
                { key: 'appliedDateLabel', label: 'Applied Date' },
                {
                  key: 'status',
                  label: 'Status',
                  render: (_value, row) => <StatusBadge status={row.status} />,
                },
                {
                  key: 'actionLabel',
                  label: 'Action',
                  render: (_value, row) => (
                    <Button
                      type="button"
                      size="sm"
                      className="gap-2"
                      onClick={() => setSelectedApplication(row)}
                    >
                      <Eye className="h-4 w-4" />
                      Review
                    </Button>
                  ),
                },
              ]}
            />
          ) : null}
        </CardBody>
      </Card>

      <ReviewDialog
        application={selectedApplication}
        isOpen={!!selectedApplication}
        isLoading={reviewMutation.isPending}
        onClose={() => setSelectedApplication(null)}
        onReview={reviewApplication}
      />
    </div>
  );
}
