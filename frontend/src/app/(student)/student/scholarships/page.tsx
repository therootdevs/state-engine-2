'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { RefreshCw } from 'lucide-react';
import { ToastManager } from '@/components/Alert';
import { Button } from '@/components/Button';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { ApplicationCard } from '@/features/scholarships/components/ApplicationCard';
import { ApplyDialog } from '@/features/scholarships/components/ApplyDialog';
import {
  EmptyState,
  ErrorState,
  ScholarshipSkeleton,
} from '@/features/scholarships/components/States';
import { ScholarshipCard } from '@/features/scholarships/components/ScholarshipCard';
import { SummaryCards } from '@/features/scholarships/components/SummaryCards';
import {
  useApplyForScholarship,
  useStudentScholarships,
} from '@/features/scholarships/hooks';
import {
  EligibleScholarshipResult,
  ScholarshipSummary,
} from '@/features/scholarships/types';

export default function ScholarshipsPage() {
  const router = useRouter();
  const [selectedScholarship, setSelectedScholarship] =
    useState<EligibleScholarshipResult | null>(null);
  const { profileQuery, eligibleQuery, applicationsQuery, studentId } =
    useStudentScholarships();
  const applyMutation = useApplyForScholarship(studentId);

  const eligibleScholarships = useMemo(
    () => eligibleQuery.data || [],
    [eligibleQuery.data],
  );
  const applications = useMemo(
    () => applicationsQuery.data || [],
    [applicationsQuery.data],
  );
  const appliedScholarshipIds = useMemo(
    () => new Set(applications.map((application) => application.scholarshipId)),
    [applications],
  );

  const summary = useMemo<ScholarshipSummary>(
    () => ({
      eligible: eligibleScholarships.filter((item) => item.eligible).length,
      applied: applications.length,
      approved: applications.filter((item) => item.status === 'APPROVED')
        .length,
      rejected: applications.filter((item) => item.status === 'REJECTED')
        .length,
      pending: applications.filter((item) => item.status === 'PENDING').length,
      total: applications.length,
    }),
    [applications, eligibleScholarships],
  );

  const loading =
    profileQuery.isLoading ||
    eligibleQuery.isLoading ||
    applicationsQuery.isLoading;
  const error =
    profileQuery.error || eligibleQuery.error || applicationsQuery.error;

  const retry = () => {
    profileQuery.refetch();
    eligibleQuery.refetch();
    applicationsQuery.refetch();
  };

  const submitApplication = async () => {
    if (!selectedScholarship) return;

    try {
      await applyMutation.mutateAsync(selectedScholarship.scholarship.id);
      setSelectedScholarship(null);
      ToastManager.notify({
        type: 'success',
        title: 'Application submitted',
        message: 'Your scholarship application has been created successfully.',
      });
      await Promise.all([eligibleQuery.refetch(), applicationsQuery.refetch()]);
      router.refresh();
    } catch (err) {
      const message =
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message?: string }).message)
          : 'Unable to apply for this scholarship.';
      ToastManager.notify({
        type: 'error',
        title: 'Application failed',
        message,
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-950">Scholarships</h2>
          <p className="mt-2 max-w-3xl text-sm text-slate-600">
            Find scholarships you are eligible for and track your applications.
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

      <SummaryCards summary={summary} mode="student" loading={loading} />

      {error ? (
        <ErrorState
          message={
            error instanceof Error
              ? error.message
              : 'Please try refreshing the page.'
          }
          onRetry={retry}
        />
      ) : null}

      <Card>
        <CardHeader
          title="Recommended Scholarships"
          subtitle="Scholarships are sorted by eligibility score and priority."
        />
        <CardBody>
          {loading && eligibleScholarships.length === 0 ? (
            <ScholarshipSkeleton />
          ) : null}

          {!loading && !error && eligibleScholarships.length === 0 ? (
            <EmptyState
              title="No eligible scholarships found"
              message="New recommendations will appear here once eligibility rules match your profile."
            />
          ) : null}

          {eligibleScholarships.length > 0 ? (
            <div className="grid gap-4 xl:grid-cols-2">
              {eligibleScholarships.map((result) => (
                <ScholarshipCard
                  key={result.scholarship.id}
                  result={result}
                  alreadyApplied={appliedScholarshipIds.has(
                    result.scholarship.id,
                  )}
                  onApply={setSelectedScholarship}
                />
              ))}
            </div>
          ) : null}
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="My Applications"
          subtitle="Track submitted scholarships and review remarks."
        />
        <CardBody>
          {loading && applications.length === 0 ? (
            <ScholarshipSkeleton />
          ) : null}

          {!loading && !error && applications.length === 0 ? (
            <EmptyState
              title="No applications yet"
              message="Applied scholarships will appear here with their latest review status."
            />
          ) : null}

          {applications.length > 0 ? (
            <div className="grid gap-4 xl:grid-cols-2">
              {applications.map((application) => (
                <ApplicationCard
                  key={application.id}
                  application={application}
                />
              ))}
            </div>
          ) : null}
        </CardBody>
      </Card>

      <ApplyDialog
        scholarship={selectedScholarship}
        isOpen={!!selectedScholarship}
        isLoading={applyMutation.isPending}
        onClose={() => setSelectedScholarship(null)}
        onApply={submitApplication}
      />
    </div>
  );
}
