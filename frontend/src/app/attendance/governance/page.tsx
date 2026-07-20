'use client';

import React, { useMemo, useState } from 'react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useApi, useMutation } from '@/hooks/useApi';
import apiClient from '@/lib/api';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { Button } from '@/components/Button';
import { Input, Select, TextArea } from '@/components/Input';
import { Alert } from '@/components/Alert';

type CorrectionStatus = 'REQUESTED' | 'APPROVED' | 'REJECTED';

interface AttendancePolicy {
  id: string;
  name: string;
  minPercentage: number;
  lateThresholdMinutes: number;
  gracePerMonth: number;
  isActive: boolean;
}

interface AttendanceCorrectionRequest {
  id: string;
  requestedStatus: string;
  reason: string;
  status: CorrectionStatus;
  reviewRemark?: string;
  studentProfile?: {
    registrationNo?: string;
    user?: {
      firstName?: string;
      lastName?: string;
    };
  };
}

function statusClass(status: string) {
  if (status === 'APPROVED') return 'bg-green-100 text-green-800';
  if (status === 'REJECTED') return 'bg-red-100 text-red-800';
  return 'bg-yellow-100 text-yellow-800';
}

export default function AttendanceGovernancePage() {
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const [filterStatus, setFilterStatus] = useState<'ALL' | CorrectionStatus>(
    'ALL',
  );
  const [policyForm, setPolicyForm] = useState({
    name: '',
    minPercentage: '75',
    lateThresholdMinutes: '10',
    gracePerMonth: '2',
  });
  const [correctionForm, setCorrectionForm] = useState({
    attendanceRecordId: '',
    studentId: '',
    requestedStatus: 'PRESENT',
    reason: '',
  });
  const [reviewRemark, setReviewRemark] = useState<Record<string, string>>({});

  const [freezeForm, setFreezeForm] = useState({
    sectionId: '',
    year: '',
    month: '',
    remarks: '',
  });
  const [medicalForm, setMedicalForm] = useState({
    sessionId: '',
    studentId: '',
    reason: '',
    medicalDocumentUrl: '',
  });
  const [odForm, setOdForm] = useState({
    sessionId: '',
    studentId: '',
    reason: '',
  });
  const [condonationForm, setCondonationForm] = useState({
    studentId: '',
    sectionId: '',
    currentPercentage: '',
    requestedPercent: '',
    reason: '',
  });
  const [condonationReview, setCondonationReview] = useState({
    requestId: '',
    status: 'APPROVED',
    reviewRemark: '',
  });
  const [opsForm, setOpsForm] = useState({
    sectionId: '',
    fromDate: '',
    toDate: '',
    anomalyDate: '',
  });

  const correctionsUrl =
    filterStatus === 'ALL'
      ? '/attendance/corrections'
      : `/attendance/corrections?status=${filterStatus}`;

  const { data: policiesData, refetch: refetchPolicies } = useApi<
    AttendancePolicy[] | { data: AttendancePolicy[] }
  >('/attendance/policies');
  const { data: correctionsData, refetch: refetchCorrections } = useApi<
    AttendanceCorrectionRequest[] | { data: AttendanceCorrectionRequest[] }
  >(correctionsUrl);

  const facultySummaryPath = useMemo(() => {
    const params = new URLSearchParams();
    if (opsForm.fromDate) params.set('fromDate', opsForm.fromDate);
    if (opsForm.toDate) params.set('toDate', opsForm.toDate);
    return `/attendance/summary/faculty${params.toString() ? `?${params.toString()}` : ''}`;
  }, [opsForm.fromDate, opsForm.toDate]);

  const aggregateSummaryPath = useMemo(() => {
    const params = new URLSearchParams();
    if (opsForm.fromDate) params.set('fromDate', opsForm.fromDate);
    if (opsForm.toDate) params.set('toDate', opsForm.toDate);
    return `/attendance/summary/aggregate${params.toString() ? `?${params.toString()}` : ''}`;
  }, [opsForm.fromDate, opsForm.toDate]);

  const anomalyPath = useMemo(() => {
    const params = new URLSearchParams();
    if (opsForm.anomalyDate) params.set('date', opsForm.anomalyDate);
    return `/attendance/anomalies/proxy${params.toString() ? `?${params.toString()}` : ''}`;
  }, [opsForm.anomalyDate]);

  const { data: facultySummaryData } = useApi<any>(facultySummaryPath);
  const { data: aggregateSummaryData } = useApi<any>(aggregateSummaryPath);
  const { data: anomalyData, refetch: refetchAnomaly } =
    useApi<any>(anomalyPath);

  const policies = useMemo(
    () =>
      Array.isArray(policiesData) ? policiesData : policiesData?.data || [],
    [policiesData],
  );
  const corrections = useMemo(
    () =>
      Array.isArray(correctionsData)
        ? correctionsData
        : correctionsData?.data || [],
    [correctionsData],
  );
  const facultySummary = useMemo(
    () =>
      Array.isArray(facultySummaryData)
        ? facultySummaryData
        : facultySummaryData?.data || [],
    [facultySummaryData],
  );
  const aggregateSummary = useMemo(
    () =>
      Array.isArray(aggregateSummaryData)
        ? aggregateSummaryData
        : aggregateSummaryData?.data || [],
    [aggregateSummaryData],
  );

  const { mutate: createPolicy, loading: savingPolicy } = useMutation<any, any>(
    'post',
    '/attendance/policies',
  );
  const { mutate: createCorrection, loading: creatingCorrection } = useMutation<
    any,
    any
  >('post', '/attendance/corrections');
  const { mutate: freezeMonth, loading: freezingMonth } = useMutation<any, any>(
    'post',
    '/attendance/freeze-month',
  );
  const [reviewing, setReviewing] = useState(false);
  const [runningKey, setRunningKey] = useState<string | null>(null);

  const handleCreatePolicy = async () => {
    setFeedback(null);
    if (!policyForm.name.trim())
      return setFeedback({ type: 'error', message: 'Policy name is required' });
    try {
      await createPolicy({
        name: policyForm.name.trim(),
        minPercentage: Number(policyForm.minPercentage),
        lateThresholdMinutes: Number(policyForm.lateThresholdMinutes),
        gracePerMonth: Number(policyForm.gracePerMonth),
      });
      setPolicyForm({
        name: '',
        minPercentage: '75',
        lateThresholdMinutes: '10',
        gracePerMonth: '2',
      });
      await refetchPolicies();
      setFeedback({
        type: 'success',
        message: 'Attendance policy activated successfully',
      });
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err?.message || 'Failed to save policy',
      });
    }
  };

  const handleReview = async (id: string, status: 'APPROVED' | 'REJECTED') => {
    setFeedback(null);
    try {
      setReviewing(true);
      await apiClient.post(`/attendance/corrections/${id}/review`, {
        status,
        reviewRemark: reviewRemark[id] || undefined,
      });
      await refetchCorrections();
      setFeedback({
        type: 'success',
        message: `Correction request ${status.toLowerCase()}`,
      });
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err?.message || 'Failed to review correction request',
      });
    } finally {
      setReviewing(false);
    }
  };

  const handleCreateCorrection = async () => {
    setFeedback(null);
    if (
      !correctionForm.attendanceRecordId.trim() ||
      !correctionForm.studentId.trim() ||
      !correctionForm.reason.trim()
    ) {
      return setFeedback({
        type: 'error',
        message: 'Attendance record, student, and reason are required',
      });
    }
    try {
      await createCorrection({
        attendanceRecordId: correctionForm.attendanceRecordId.trim(),
        studentId: correctionForm.studentId.trim(),
        requestedStatus: correctionForm.requestedStatus,
        reason: correctionForm.reason.trim(),
      });
      setCorrectionForm({
        attendanceRecordId: '',
        studentId: '',
        requestedStatus: 'PRESENT',
        reason: '',
      });
      await refetchCorrections();
      setFeedback({ type: 'success', message: 'Correction request submitted' });
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err?.message || 'Failed to submit correction request',
      });
    }
  };

  const runOp = async (
    key: string,
    action: () => Promise<unknown>,
    okMessage: string,
  ) => {
    try {
      setFeedback(null);
      setRunningKey(key);
      await action();
      setFeedback({ type: 'success', message: okMessage });
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err?.message || 'Operation failed',
      });
    } finally {
      setRunningKey(null);
    }
  };

  const sectionExportUrl = useMemo(() => {
    if (!opsForm.sectionId) return '';
    const params = new URLSearchParams();
    if (opsForm.fromDate) params.set('fromDate', opsForm.fromDate);
    if (opsForm.toDate) params.set('toDate', opsForm.toDate);
    return `/attendance/export/section/${opsForm.sectionId}${params.toString() ? `?${params.toString()}` : ''}`;
  }, [opsForm.sectionId, opsForm.fromDate, opsForm.toDate]);

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-neutral-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-neutral-900">
              Attendance Governance
            </h1>
            <p className="text-neutral-600 mt-1">
              Manage policy, corrections, freeze, condonation, OD/medical
              marking, anomaly checks, and reporting exports.
            </p>
          </div>

          {feedback && (
            <Alert
              type={feedback.type}
              message={feedback.message}
              autoClose={false}
              onClose={() => setFeedback(null)}
            />
          )}

          <Card>
            <CardHeader
              title="Active Policy"
              subtitle="Creating a new policy automatically deactivates current active one."
            />
            <CardBody>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                <Input
                  label="Policy Name"
                  value={policyForm.name}
                  onChange={(e) =>
                    setPolicyForm((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="Default Attendance Policy"
                />
                <Input
                  type="number"
                  label="Min %"
                  value={policyForm.minPercentage}
                  onChange={(e) =>
                    setPolicyForm((p) => ({
                      ...p,
                      minPercentage: e.target.value,
                    }))
                  }
                />
                <Input
                  type="number"
                  label="Late Threshold (mins)"
                  value={policyForm.lateThresholdMinutes}
                  onChange={(e) =>
                    setPolicyForm((p) => ({
                      ...p,
                      lateThresholdMinutes: e.target.value,
                    }))
                  }
                />
                <Input
                  type="number"
                  label="Grace / Month"
                  value={policyForm.gracePerMonth}
                  onChange={(e) =>
                    setPolicyForm((p) => ({
                      ...p,
                      gracePerMonth: e.target.value,
                    }))
                  }
                />
              </div>
              <div className="mt-4">
                <Button onClick={handleCreatePolicy} isLoading={savingPolicy}>
                  Activate Policy
                </Button>
              </div>
              <div className="mt-6 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-neutral-50 border-b border-neutral-200">
                    <tr>
                      <th className="px-4 py-2 text-left">Name</th>
                      <th className="px-4 py-2 text-left">Min %</th>
                      <th className="px-4 py-2 text-left">Late Threshold</th>
                      <th className="px-4 py-2 text-left">Grace / Month</th>
                      <th className="px-4 py-2 text-left">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {policies.map((policy) => (
                      <tr
                        key={policy.id}
                        className="border-b border-neutral-200"
                      >
                        <td className="px-4 py-2">{policy.name}</td>
                        <td className="px-4 py-2">{policy.minPercentage}%</td>
                        <td className="px-4 py-2">
                          {policy.lateThresholdMinutes} mins
                        </td>
                        <td className="px-4 py-2">{policy.gracePerMonth}</td>
                        <td className="px-4 py-2">
                          <span
                            className={`px-2 py-1 rounded-full text-xs ${policy.isActive ? 'bg-blue-100 text-blue-800' : 'bg-neutral-200 text-neutral-700'}`}
                          >
                            {policy.isActive ? 'ACTIVE' : 'INACTIVE'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Corrections"
              subtitle="Submit and review attendance correction requests."
            />
            <CardBody>
              <div className="mb-4 grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
                <Input
                  label="Attendance Record ID"
                  value={correctionForm.attendanceRecordId}
                  onChange={(e) =>
                    setCorrectionForm((f) => ({
                      ...f,
                      attendanceRecordId: e.target.value,
                    }))
                  }
                />
                <Input
                  label="Student ID"
                  value={correctionForm.studentId}
                  onChange={(e) =>
                    setCorrectionForm((f) => ({
                      ...f,
                      studentId: e.target.value,
                    }))
                  }
                />
                <Select
                  label="Requested Status"
                  value={correctionForm.requestedStatus}
                  onChange={(e) =>
                    setCorrectionForm((f) => ({
                      ...f,
                      requestedStatus: e.target.value,
                    }))
                  }
                  options={[
                    { value: 'PRESENT', label: 'PRESENT' },
                    { value: 'ABSENT', label: 'ABSENT' },
                    { value: 'LATE', label: 'LATE' },
                    { value: 'LEAVE', label: 'LEAVE' },
                    { value: 'OD', label: 'OD' },
                  ]}
                />
                <Input
                  label="Reason"
                  value={correctionForm.reason}
                  onChange={(e) =>
                    setCorrectionForm((f) => ({ ...f, reason: e.target.value }))
                  }
                />
                <Button
                  onClick={handleCreateCorrection}
                  isLoading={creatingCorrection}
                >
                  Submit Request
                </Button>
              </div>

              <div className="mb-4 max-w-xs">
                <Select
                  label="Filter by Status"
                  value={filterStatus}
                  onChange={(e) =>
                    setFilterStatus(e.target.value as 'ALL' | CorrectionStatus)
                  }
                  options={[
                    { value: 'ALL', label: 'ALL' },
                    { value: 'REQUESTED', label: 'REQUESTED' },
                    { value: 'APPROVED', label: 'APPROVED' },
                    { value: 'REJECTED', label: 'REJECTED' },
                  ]}
                />
              </div>

              <div className="space-y-4">
                {corrections.length === 0 && (
                  <p className="text-neutral-600">No correction requests.</p>
                )}
                {corrections.map((item) => (
                  <div
                    key={item.id}
                    className="border border-neutral-200 rounded-lg p-4"
                  >
                    <div className="flex flex-wrap gap-3 items-center justify-between">
                      <div>
                        <p className="font-medium text-neutral-900">
                          {(item.studentProfile?.user?.firstName || '-') +
                            ' ' +
                            (item.studentProfile?.user?.lastName || '')}
                          <span className="text-neutral-500 ml-2">
                            {item.studentProfile?.registrationNo || ''}
                          </span>
                        </p>
                        <p className="text-sm text-neutral-600 mt-1">
                          Requested status: {item.requestedStatus}
                        </p>
                        <p className="text-sm text-neutral-600">
                          Reason: {item.reason}
                        </p>
                      </div>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${statusClass(item.status)}`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
                      <div className="md:col-span-2">
                        <TextArea
                          placeholder="Review remark (optional)"
                          value={reviewRemark[item.id] || ''}
                          onChange={(e) =>
                            setReviewRemark((r) => ({
                              ...r,
                              [item.id]: e.target.value,
                            }))
                          }
                          rows={2}
                        />
                      </div>
                      {item.status === 'REQUESTED' ? (
                        <div className="flex gap-2">
                          <Button
                            variant="secondary"
                            disabled={reviewing}
                            onClick={() => handleReview(item.id, 'REJECTED')}
                          >
                            Reject
                          </Button>
                          <Button
                            isLoading={reviewing}
                            onClick={() => handleReview(item.id, 'APPROVED')}
                          >
                            Approve
                          </Button>
                        </div>
                      ) : (
                        <p className="text-sm text-neutral-600">Reviewed</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <Card>
              <CardHeader
                title="Monthly Freeze"
                subtitle="Lock attendance edits for a section and month."
              />
              <CardBody>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <Input
                    label="Section ID"
                    value={freezeForm.sectionId}
                    onChange={(e) =>
                      setFreezeForm((p) => ({
                        ...p,
                        sectionId: e.target.value,
                      }))
                    }
                  />
                  <Input
                    label="Year"
                    type="number"
                    value={freezeForm.year}
                    onChange={(e) =>
                      setFreezeForm((p) => ({ ...p, year: e.target.value }))
                    }
                  />
                  <Input
                    label="Month (1-12)"
                    type="number"
                    value={freezeForm.month}
                    onChange={(e) =>
                      setFreezeForm((p) => ({ ...p, month: e.target.value }))
                    }
                  />
                  <Input
                    label="Remarks"
                    value={freezeForm.remarks}
                    onChange={(e) =>
                      setFreezeForm((p) => ({ ...p, remarks: e.target.value }))
                    }
                  />
                </div>
                <div className="mt-4">
                  <Button
                    isLoading={freezingMonth}
                    onClick={() =>
                      runOp(
                        'freeze',
                        () =>
                          freezeMonth({
                            sectionId: freezeForm.sectionId.trim(),
                            year: Number(freezeForm.year),
                            month: Number(freezeForm.month),
                            remarks: freezeForm.remarks || undefined,
                          }),
                        'Attendance month frozen successfully.',
                      )
                    }
                  >
                    Freeze Month
                  </Button>
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardHeader
                title="OD and Medical Marking"
                subtitle="Apply OD or medical leave directly against a session."
              />
              <CardBody>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Input
                      label="Medical Session ID"
                      value={medicalForm.sessionId}
                      onChange={(e) =>
                        setMedicalForm((p) => ({
                          ...p,
                          sessionId: e.target.value,
                        }))
                      }
                    />
                    <Input
                      label="Student ID"
                      value={medicalForm.studentId}
                      onChange={(e) =>
                        setMedicalForm((p) => ({
                          ...p,
                          studentId: e.target.value,
                        }))
                      }
                    />
                    <Input
                      label="Reason"
                      value={medicalForm.reason}
                      onChange={(e) =>
                        setMedicalForm((p) => ({
                          ...p,
                          reason: e.target.value,
                        }))
                      }
                    />
                    <Input
                      label="Medical Document URL"
                      value={medicalForm.medicalDocumentUrl}
                      onChange={(e) =>
                        setMedicalForm((p) => ({
                          ...p,
                          medicalDocumentUrl: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <Button
                    isLoading={runningKey === 'medical'}
                    onClick={() =>
                      runOp(
                        'medical',
                        () =>
                          apiClient.post(
                            `/attendance/sessions/${medicalForm.sessionId.trim()}/medical-leave`,
                            {
                              studentId: medicalForm.studentId.trim(),
                              reason: medicalForm.reason.trim(),
                              medicalDocumentUrl:
                                medicalForm.medicalDocumentUrl.trim(),
                            },
                          ),
                        'Medical leave marked.',
                      )
                    }
                  >
                    Mark Medical Leave
                  </Button>

                  <div className="border-t border-neutral-200 pt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Input
                      label="OD Session ID"
                      value={odForm.sessionId}
                      onChange={(e) =>
                        setOdForm((p) => ({ ...p, sessionId: e.target.value }))
                      }
                    />
                    <Input
                      label="Student ID"
                      value={odForm.studentId}
                      onChange={(e) =>
                        setOdForm((p) => ({ ...p, studentId: e.target.value }))
                      }
                    />
                    <Input
                      label="Reason"
                      value={odForm.reason}
                      onChange={(e) =>
                        setOdForm((p) => ({ ...p, reason: e.target.value }))
                      }
                    />
                    <div className="flex items-end">
                      <Button
                        isLoading={runningKey === 'od'}
                        onClick={() =>
                          runOp(
                            'od',
                            () =>
                              apiClient.post(
                                `/attendance/sessions/${odForm.sessionId.trim()}/od`,
                                {
                                  studentId: odForm.studentId.trim(),
                                  reason: odForm.reason.trim(),
                                },
                              ),
                            'On-duty attendance marked.',
                          )
                        }
                      >
                        Mark OD
                      </Button>
                    </div>
                  </div>
                </div>
              </CardBody>
            </Card>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <Card>
              <CardHeader
                title="Condonation Workflow"
                subtitle="Raise and review attendance shortage condonation requests."
              />
              <CardBody>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <Input
                    label="Student ID"
                    value={condonationForm.studentId}
                    onChange={(e) =>
                      setCondonationForm((p) => ({
                        ...p,
                        studentId: e.target.value,
                      }))
                    }
                  />
                  <Input
                    label="Section ID"
                    value={condonationForm.sectionId}
                    onChange={(e) =>
                      setCondonationForm((p) => ({
                        ...p,
                        sectionId: e.target.value,
                      }))
                    }
                  />
                  <Input
                    label="Current %"
                    type="number"
                    value={condonationForm.currentPercentage}
                    onChange={(e) =>
                      setCondonationForm((p) => ({
                        ...p,
                        currentPercentage: e.target.value,
                      }))
                    }
                  />
                  <Input
                    label="Requested %"
                    type="number"
                    value={condonationForm.requestedPercent}
                    onChange={(e) =>
                      setCondonationForm((p) => ({
                        ...p,
                        requestedPercent: e.target.value,
                      }))
                    }
                  />
                  <Input
                    label="Reason"
                    value={condonationForm.reason}
                    onChange={(e) =>
                      setCondonationForm((p) => ({
                        ...p,
                        reason: e.target.value,
                      }))
                    }
                  />
                  <div className="flex items-end">
                    <Button
                      isLoading={runningKey === 'condonationCreate'}
                      onClick={() =>
                        runOp(
                          'condonationCreate',
                          () =>
                            apiClient.post('/attendance/condonation', {
                              studentId: condonationForm.studentId.trim(),
                              sectionId: condonationForm.sectionId.trim(),
                              currentPercentage: Number(
                                condonationForm.currentPercentage,
                              ),
                              requestedPercent: Number(
                                condonationForm.requestedPercent,
                              ),
                              reason: condonationForm.reason.trim(),
                            }),
                          'Condonation request created.',
                        )
                      }
                    >
                      Create Request
                    </Button>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 md:grid-cols-4 gap-3 items-end border-t border-neutral-200 pt-4">
                  <Input
                    label="Request ID"
                    value={condonationReview.requestId}
                    onChange={(e) =>
                      setCondonationReview((p) => ({
                        ...p,
                        requestId: e.target.value,
                      }))
                    }
                  />
                  <Select
                    label="Review"
                    value={condonationReview.status}
                    onChange={(e) =>
                      setCondonationReview((p) => ({
                        ...p,
                        status: e.target.value,
                      }))
                    }
                    options={[
                      { value: 'APPROVED', label: 'APPROVED' },
                      { value: 'REJECTED', label: 'REJECTED' },
                    ]}
                  />
                  <Input
                    label="Review Remark"
                    value={condonationReview.reviewRemark}
                    onChange={(e) =>
                      setCondonationReview((p) => ({
                        ...p,
                        reviewRemark: e.target.value,
                      }))
                    }
                  />
                  <Button
                    isLoading={runningKey === 'condonationReview'}
                    onClick={() =>
                      runOp(
                        'condonationReview',
                        () =>
                          apiClient.post(
                            `/attendance/condonation/${condonationReview.requestId.trim()}/review`,
                            {
                              status: condonationReview.status,
                              reviewRemark:
                                condonationReview.reviewRemark || undefined,
                            },
                          ),
                        'Condonation review submitted.',
                      )
                    }
                  >
                    Submit Review
                  </Button>
                </div>

                <div className="mt-4 rounded-lg border border-neutral-200 p-3 text-sm text-neutral-700">
                  Condonation list API is not exposed on this backend yet.
                  Create and review actions are wired and fully operational.
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardHeader
                title="Anomaly and Exports"
                subtitle="Run proxy anomaly checks and fetch section export links."
              />
              <CardBody>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
                  <Input
                    label="Anomaly Date"
                    type="date"
                    value={opsForm.anomalyDate}
                    onChange={(e) =>
                      setOpsForm((p) => ({ ...p, anomalyDate: e.target.value }))
                    }
                  />
                  <Input
                    label="Section ID"
                    value={opsForm.sectionId}
                    onChange={(e) =>
                      setOpsForm((p) => ({ ...p, sectionId: e.target.value }))
                    }
                  />
                  <Button
                    variant="secondary"
                    isLoading={runningKey === 'anomaly'}
                    onClick={() =>
                      runOp(
                        'anomaly',
                        async () => {
                          await refetchAnomaly();
                        },
                        'Anomaly scan refreshed.',
                      )
                    }
                  >
                    Scan Proxy Anomalies
                  </Button>
                </div>

                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                  <Input
                    label="From Date"
                    type="date"
                    value={opsForm.fromDate}
                    onChange={(e) =>
                      setOpsForm((p) => ({ ...p, fromDate: e.target.value }))
                    }
                  />
                  <Input
                    label="To Date"
                    type="date"
                    value={opsForm.toDate}
                    onChange={(e) =>
                      setOpsForm((p) => ({ ...p, toDate: e.target.value }))
                    }
                  />
                </div>

                <div className="mt-4 rounded-lg border border-neutral-200 p-3 text-sm">
                  <p className="font-semibold text-neutral-900">
                    Section Export Endpoint
                  </p>
                  {sectionExportUrl ? (
                    <a
                      className="text-blue-700 break-all"
                      href={sectionExportUrl}
                    >
                      {sectionExportUrl}
                    </a>
                  ) : (
                    <p className="text-neutral-600">
                      Enter section ID to generate export endpoint.
                    </p>
                  )}
                </div>

                <div className="mt-4 rounded-lg border border-neutral-200 p-3 text-sm">
                  <p className="font-semibold text-neutral-900">
                    Proxy Anomaly Result
                  </p>
                  <pre className="mt-2 max-h-40 overflow-auto text-xs text-neutral-700">
                    {JSON.stringify(anomalyData, null, 2)}
                  </pre>
                </div>
              </CardBody>
            </Card>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <Card>
              <CardHeader
                title="Faculty-wise Summary"
                subtitle="Sessions scheduled vs conducted in date range."
              />
              <CardBody>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-neutral-50 border-b border-neutral-200">
                      <tr>
                        <th className="px-4 py-2 text-left">Faculty</th>
                        <th className="px-4 py-2 text-left">Scheduled</th>
                        <th className="px-4 py-2 text-left">Conducted</th>
                      </tr>
                    </thead>
                    <tbody>
                      {facultySummary.map((row: any, idx: number) => (
                        <tr
                          key={String(row.facultyId || idx)}
                          className="border-b border-neutral-200"
                        >
                          <td className="px-4 py-2">
                            {row.facultyName || row.facultyId || '-'}
                          </td>
                          <td className="px-4 py-2">
                            {row.scheduledSessions ?? '-'}
                          </td>
                          <td className="px-4 py-2">
                            {row.conductedSessions ?? '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardHeader
                title="Aggregate Summary"
                subtitle="Institution-wide attendance by department for date range."
              />
              <CardBody>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-neutral-50 border-b border-neutral-200">
                      <tr>
                        <th className="px-4 py-2 text-left">Department</th>
                        <th className="px-4 py-2 text-left">Working Days</th>
                        <th className="px-4 py-2 text-left">Present</th>
                        <th className="px-4 py-2 text-left">Attendance %</th>
                      </tr>
                    </thead>
                    <tbody>
                      {aggregateSummary.map((row: any, idx: number) => (
                        <tr
                          key={String(row.departmentId || idx)}
                          className="border-b border-neutral-200"
                        >
                          <td className="px-4 py-2">
                            {row.departmentName || row.departmentId || '-'}
                          </td>
                          <td className="px-4 py-2">
                            {row.workingDays ?? '-'}
                          </td>
                          <td className="px-4 py-2">
                            {row.presentCount ?? '-'}
                          </td>
                          <td className="px-4 py-2">
                            {typeof row.attendancePercentage === 'number'
                              ? `${row.attendancePercentage.toFixed(2)}%`
                              : '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardBody>
            </Card>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
