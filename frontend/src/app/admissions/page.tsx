'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useApi, useMutation } from '@/hooks/useApi';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { Button } from '@/components/Button';
import { Input, Select } from '@/components/Input';
import { Alert } from '@/components/Alert';

interface ParentProfile {
  id: string;
  relation: string;
  occupation?: string;
  user?: {
    id: string;
    firstName?: string;
    lastName?: string;
    email?: string;
  };
}

interface StudentItem {
  id: string;
  userId: string;
  registrationNo: string;
  admissionDate?: string;
  studentClass?: string;
  branchId?: string;
  user?: {
    firstName?: string;
    lastName?: string;
    email?: string;
  };
}

interface AdmissionApplicationItem {
  id: string;
  applicantName: string;
  applicantEmail?: string;
  applicantPhone?: string;
  status?: string;
  createdAt?: string;
}

export default function AdmissionsPage() {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith('/admin');
  const workflowPath = isAdminRoute
    ? '/admin/admissions/workflow'
    : '/admissions/workflow';
  const compliancePath = isAdminRoute
    ? '/admin/admissions/compliance'
    : '/admissions/compliance';
  const preferencesPath = isAdminRoute
    ? '/admin/admissions/preferences'
    : '/admissions/preferences';
  const studentCreatePath = isAdminRoute
    ? '/admin/students/new'
    : '/students/new';
  const [userId, setUserId] = useState('');
  const [relation, setRelation] = useState('Father');
  const [occupation, setOccupation] = useState('');
  const [createError, setCreateError] = useState<string | null>(null);
  const [createSuccess, setCreateSuccess] = useState<string | null>(null);

  const {
    data: parents,
    loading: parentsLoading,
    error: parentsError,
    refetch,
  } = useApi<ParentProfile[]>('/admissions/parents?take=100&skip=0');
  const { data: students } = useApi<StudentItem[]>('/students?take=200&skip=0');
  const { data: applicationsPayload } = useApi<
    AdmissionApplicationItem[] | { data: AdmissionApplicationItem[] }
  >('/admissions/applications');
  const { mutate: createParent, loading: creating } = useMutation<
    ParentProfile,
    { userId: string; relation: string; occupation?: string }
  >('post', '/admissions/parents');

  const applications = useMemo(() => {
    if (Array.isArray(applicationsPayload)) return applicationsPayload;
    return applicationsPayload?.data || [];
  }, [applicationsPayload]);

  const boardColumns = useMemo(() => {
    const groups: Record<
      'INQUIRY' | 'REVIEW' | 'DECISION' | 'CLOSED',
      AdmissionApplicationItem[]
    > = {
      INQUIRY: [],
      REVIEW: [],
      DECISION: [],
      CLOSED: [],
    };

    applications.forEach((application) => {
      const status = String(application.status || '').toUpperCase();

      if (['ENQUIRY', 'APPLICATION_SUBMITTED'].includes(status)) {
        groups.INQUIRY.push(application);
      } else if (['DOCUMENTS_PENDING', 'UNDER_REVIEW'].includes(status)) {
        groups.REVIEW.push(application);
      } else if (status === 'OFFERED') {
        groups.DECISION.push(application);
      } else {
        groups.CLOSED.push(application);
      }
    });

    return groups;
  }, [applications]);

  const sortedStudents = useMemo(() => {
    return [...(students || [])].sort((a, b) => {
      const aTime = a.admissionDate ? new Date(a.admissionDate).getTime() : 0;
      const bTime = b.admissionDate ? new Date(b.admissionDate).getTime() : 0;
      return bTime - aTime;
    });
  }, [students]);

  const admissionsThisMonth = useMemo(() => {
    const now = new Date();
    return sortedStudents.filter((student) => {
      if (!student.admissionDate) return false;
      const admissionDate = new Date(student.admissionDate);
      return (
        admissionDate.getMonth() === now.getMonth() &&
        admissionDate.getFullYear() === now.getFullYear()
      );
    }).length;
  }, [sortedStudents]);

  const studentOptions = useMemo(() => {
    return [
      { value: '', label: 'Select admitted student' },
      ...(students || []).map((s) => ({
        value: s.userId,
        label:
          `${s.user?.firstName || ''} ${s.user?.lastName || ''} (${s.registrationNo})`.trim(),
      })),
    ];
  }, [students]);

  const handleCreate = async () => {
    setCreateError(null);
    setCreateSuccess(null);

    if (!userId || !relation) {
      setCreateError('Please select a student and relation.');
      return;
    }

    try {
      await createParent({
        userId,
        relation,
        occupation: occupation || undefined,
      });
      setOccupation('');
      setUserId('');
      setRelation('Father');
      setCreateSuccess('Parent profile linked successfully.');
      await refetch();
    } catch (err: any) {
      const message = Array.isArray(err?.message)
        ? err.message.join(', ')
        : err?.message || 'Failed to link parent profile';
      setCreateError(message);
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-neutral-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-neutral-900">Admissions</h1>
            <p className="text-neutral-600 mt-1">
              Manage intake and onboarding for new students.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader title="Total Admitted" />
              <CardBody>
                <p className="text-3xl font-bold text-neutral-900">
                  {sortedStudents.length}
                </p>
                <p className="text-sm text-neutral-600">students in system</p>
              </CardBody>
            </Card>
            <Card>
              <CardHeader title="Admitted This Month" />
              <CardBody>
                <p className="text-3xl font-bold text-neutral-900">
                  {admissionsThisMonth}
                </p>
                <p className="text-sm text-neutral-600">current month intake</p>
              </CardBody>
            </Card>
            <Card>
              <CardHeader title="Parent Profiles" />
              <CardBody>
                <p className="text-3xl font-bold text-neutral-900">
                  {parents?.length || 0}
                </p>
                <p className="text-sm text-neutral-600">linked guardians</p>
              </CardBody>
            </Card>
          </div>

          <Card>
            <CardHeader
              title="Admissions Controls"
              subtitle="Phase 2 workflows"
            />
            <CardBody>
              <div className="flex flex-wrap gap-2">
                <Link href={workflowPath}>
                  <Button variant="secondary">Workflow Pipeline</Button>
                </Link>
                {isAdminRoute ? (
                  <Link href="/admin/admissions/advanced">
                    <Button variant="secondary">Advanced Operations</Button>
                  </Link>
                ) : null}
                <Link href={compliancePath}>
                  <Button variant="secondary">Student Compliance</Button>
                </Link>
                <Link href={preferencesPath}>
                  <Button variant="secondary">Parent Preferences</Button>
                </Link>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Admissions Pipeline"
              subtitle="4-stage status board"
            />
            <CardBody>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                {(
                  [
                    {
                      key: 'INQUIRY',
                      label: 'Inquiry',
                      tone: 'bg-blue-50 border-blue-200',
                    },
                    {
                      key: 'REVIEW',
                      label: 'Review',
                      tone: 'bg-amber-50 border-amber-200',
                    },
                    {
                      key: 'DECISION',
                      label: 'Decision',
                      tone: 'bg-violet-50 border-violet-200',
                    },
                    {
                      key: 'CLOSED',
                      label: 'Closed',
                      tone: 'bg-emerald-50 border-emerald-200',
                    },
                  ] as const
                ).map((column) => {
                  const items = boardColumns[column.key] || [];
                  return (
                    <div
                      key={column.key}
                      className={`rounded-lg border p-3 ${column.tone}`}
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <p className="text-sm font-semibold text-neutral-800">
                          {column.label}
                        </p>
                        <span className="text-xs font-medium text-neutral-600">
                          {items.length}
                        </span>
                      </div>

                      <div className="space-y-2 max-h-72 overflow-y-auto">
                        {items.length === 0 ? (
                          <p className="text-xs text-neutral-500">
                            No applications
                          </p>
                        ) : (
                          items.slice(0, 8).map((item) => (
                            <div
                              key={item.id}
                              className="rounded-md border border-white bg-white/80 p-2"
                            >
                              <p className="text-sm font-medium text-neutral-900">
                                {item.applicantName}
                              </p>
                              <p className="text-xs text-neutral-600">
                                {item.applicantEmail ||
                                  item.applicantPhone ||
                                  '-'}
                              </p>
                              <p className="text-[11px] text-neutral-500 mt-1">
                                {String(item.status || '').toUpperCase()}
                              </p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardBody>
          </Card>

          {parentsError && (
            <Alert
              type="error"
              title="Failed to load admissions data"
              message={parentsError.message}
            />
          )}

          <Card>
            <CardHeader
              title="New Admission"
              subtitle="Create student account and profile"
            />
            <CardBody>
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <p className="text-sm text-neutral-700">
                    Start the admission workflow from student onboarding. Parent
                    linking can be done after student creation.
                  </p>
                </div>
                <Link href={studentCreatePath}>
                  <Button>Start New Admission</Button>
                </Link>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Recent Admissions"
              subtitle={`${sortedStudents.length} records`}
            />
            <CardBody>
              {(students || []).length === 0 ? (
                <p className="text-neutral-600">
                  No admissions yet. Use Start New Admission to onboard
                  students.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-neutral-50 border-b border-neutral-200">
                      <tr>
                        <th className="px-4 py-2 text-left">Student</th>
                        <th className="px-4 py-2 text-left">Registration</th>
                        <th className="px-4 py-2 text-left">Class</th>
                        <th className="px-4 py-2 text-left">Admission Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sortedStudents.slice(0, 20).map((student) => (
                        <tr
                          key={student.id}
                          className="border-b border-neutral-200"
                        >
                          <td className="px-4 py-2">
                            {student.user?.firstName || '-'}{' '}
                            {student.user?.lastName || ''}
                          </td>
                          <td className="px-4 py-2">
                            {student.registrationNo}
                          </td>
                          <td className="px-4 py-2">
                            {student.studentClass || '-'}
                          </td>
                          <td className="px-4 py-2">
                            {student.admissionDate
                              ? new Date(
                                  student.admissionDate,
                                ).toLocaleDateString()
                              : '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Parent/Guardian Linking (Post-Admission)"
              subtitle="Optional step after student onboarding"
            />
            <CardBody>
              {createError && (
                <Alert
                  type="error"
                  title="Linking Failed"
                  message={createError}
                />
              )}
              {createSuccess && (
                <Alert type="success" title="Success" message={createSuccess} />
              )}

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">
                <Select
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  options={studentOptions}
                />
                <Select
                  value={relation}
                  onChange={(e) => setRelation(e.target.value)}
                  options={[
                    { value: 'Father', label: 'Father' },
                    { value: 'Mother', label: 'Mother' },
                    { value: 'Guardian', label: 'Guardian' },
                  ]}
                />
                <Input
                  placeholder="Occupation (optional)"
                  value={occupation}
                  onChange={(e) => setOccupation(e.target.value)}
                />
                <Button
                  onClick={handleCreate}
                  isLoading={creating}
                  disabled={!userId || !relation}
                >
                  Link Parent
                </Button>
              </div>

              {parentsLoading ? (
                <p className="text-neutral-600">Loading...</p>
              ) : (parents || []).length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-neutral-50 border-b border-neutral-200">
                      <tr>
                        <th className="px-4 py-2 text-left">Name</th>
                        <th className="px-4 py-2 text-left">Email</th>
                        <th className="px-4 py-2 text-left">Relation</th>
                        <th className="px-4 py-2 text-left">Occupation</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(parents || []).map((p) => (
                        <tr key={p.id} className="border-b border-neutral-200">
                          <td className="px-4 py-2">
                            {p.user?.firstName || '-'} {p.user?.lastName || ''}
                          </td>
                          <td className="px-4 py-2">{p.user?.email || '-'}</td>
                          <td className="px-4 py-2">{p.relation}</td>
                          <td className="px-4 py-2">{p.occupation || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-neutral-600">No parent profiles yet.</p>
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    </ProtectedRoute>
  );
}
