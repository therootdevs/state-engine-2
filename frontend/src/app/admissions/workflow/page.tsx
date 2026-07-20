'use client';

import React, { useMemo, useState } from 'react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useApi, useMutation } from '@/hooks/useApi';
import apiClient from '@/lib/api';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { Button } from '@/components/Button';
import { Input, Select, TextArea } from '@/components/Input';
import { Alert } from '@/components/Alert';
import { FileUploadField } from '@/components/FileUploadField';

interface ApplicationItem {
  id: string;
  applicantName: string;
  applicantEmail?: string;
  applicantPhone?: string;
  studyYear?: string;
  admissionRoute?: string;
  status: string;
  remarks?: string;
  documents?: AdmissionDocument[];
  timeline?: AdmissionTimeline[];
}

interface AdmissionDocument {
  id: string;
  documentType: string;
  documentUrl?: string;
  verificationStatus: string;
  verificationRemark?: string;
}

interface AdmissionTimeline {
  id: string;
  fromStatus?: string | null;
  toStatus: string;
  remarks?: string;
  createdAt: string;
}

const statusOptions = [
  'ENQUIRY',
  'APPLICATION_SUBMITTED',
  'DOCUMENTS_PENDING',
  'UNDER_REVIEW',
  'OFFERED',
  'ADMITTED',
  'REJECTED',
];

export default function AdmissionsWorkflowPage() {
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [form, setForm] = useState({
    applicantName: '',
    applicantEmail: '',
    applicantPhone: '',
    studyYear: 'FIRST',
    admissionRoute: 'FIRST_YEAR',
    remarks: '',
  });
  const [statusUpdate, setStatusUpdate] = useState<Record<string, string>>({});
  const [docDrafts, setDocDrafts] = useState<
    Record<string, { documentType: string; documentUrl: string }>
  >({});

  const { data: applicationsData, refetch } = useApi<
    ApplicationItem[] | { data: ApplicationItem[] }
  >('/admissions/applications');
  const applications = useMemo(() => {
    if (Array.isArray(applicationsData)) return applicationsData;
    return applicationsData?.data || [];
  }, [applicationsData]);

  const { mutate: createApplication, loading: creating } = useMutation<
    any,
    any
  >('post', '/admissions/applications');

  const handleCreate = async () => {
    setFeedback(null);
    if (!form.applicantName.trim()) {
      setFeedback({ type: 'error', message: 'Applicant name is required' });
      return;
    }

    try {
      await createApplication({
        applicantName: form.applicantName.trim(),
        applicantEmail: form.applicantEmail || undefined,
        applicantPhone: form.applicantPhone || undefined,
        studyYear: form.studyYear || undefined,
        admissionRoute: form.admissionRoute || undefined,
        remarks: form.remarks || undefined,
      });
      setForm({
        applicantName: '',
        applicantEmail: '',
        applicantPhone: '',
        studyYear: 'FIRST',
        admissionRoute: 'FIRST_YEAR',
        remarks: '',
      });
      await refetch();
      setFeedback({
        type: 'success',
        message: 'Admission application created',
      });
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err?.message || 'Failed to create application',
      });
    }
  };

  const updateStatus = async (applicationId: string) => {
    const status = statusUpdate[applicationId];
    if (!status) return;

    setFeedback(null);
    try {
      await apiClient.put(`/admissions/applications/${applicationId}/status`, {
        status,
      });
      await refetch();
      setFeedback({ type: 'success', message: 'Application status updated' });
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err?.message || 'Failed to update status',
      });
    }
  };

  const addDocument = async (applicationId: string) => {
    const draft = docDrafts[applicationId] || {
      documentType: 'ID_PROOF',
      documentUrl: '',
    };

    setFeedback(null);
    try {
      await apiClient.post(
        `/admissions/applications/${applicationId}/documents`,
        {
          documentType: draft.documentType,
          documentUrl: draft.documentUrl || undefined,
        },
      );
      setDocDrafts((prev) => ({
        ...prev,
        [applicationId]: { documentType: 'ID_PROOF', documentUrl: '' },
      }));
      await refetch();
      setFeedback({
        type: 'success',
        message: 'Document added to application',
      });
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err?.message || 'Failed to add document',
      });
    }
  };

  const uploadDocumentFile = async (applicationId: string, file: File) => {
    const draft = docDrafts[applicationId] || {
      documentType: 'ID_PROOF',
      documentUrl: '',
    };

    const payload = new FormData();
    payload.append('file', file);
    payload.append('documentType', draft.documentType);

    setFeedback(null);
    try {
      await apiClient.post(
        `/admissions/applications/${applicationId}/documents/upload`,
        payload,
      );
      await refetch();
      setFeedback({
        type: 'success',
        message: 'Document uploaded to application',
      });
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err?.message || 'Failed to upload document',
      });
      throw err;
    }
  };

  const verifyDocument = async (
    documentId: string,
    verificationStatus: 'VERIFIED' | 'REJECTED',
  ) => {
    setFeedback(null);
    try {
      await apiClient.put(`/admissions/documents/${documentId}/verify`, {
        verificationStatus,
      });
      await refetch();
      setFeedback({
        type: 'success',
        message: `Document ${verificationStatus.toLowerCase()}`,
      });
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err?.message || 'Failed to verify document',
      });
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-neutral-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-neutral-900">
              Admissions Workflow
            </h1>
            <p className="text-neutral-600 mt-1">
              Track enquiry-to-enrolment pipeline and update statuses.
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
            <CardHeader title="New Application" />
            <CardBody>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Input
                  label="Applicant Name"
                  value={form.applicantName}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, applicantName: e.target.value }))
                  }
                />
                <Input
                  label="Email"
                  value={form.applicantEmail}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, applicantEmail: e.target.value }))
                  }
                />
                <Input
                  label="Phone"
                  value={form.applicantPhone}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, applicantPhone: e.target.value }))
                  }
                />
                <Select
                  label="Study Year"
                  value={form.studyYear}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, studyYear: e.target.value }))
                  }
                  options={[
                    { value: 'FIRST', label: 'FIRST' },
                    { value: 'SECOND', label: 'SECOND' },
                    { value: 'THIRD', label: 'THIRD' },
                    { value: 'FINAL', label: 'FINAL' },
                  ]}
                />
                <Select
                  label="Admission Route"
                  value={form.admissionRoute}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, admissionRoute: e.target.value }))
                  }
                  options={[
                    { value: 'FIRST_YEAR', label: 'FIRST_YEAR' },
                    { value: 'DSE', label: 'DSE' },
                  ]}
                />
                <TextArea
                  label="Remarks"
                  value={form.remarks}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, remarks: e.target.value }))
                  }
                  rows={2}
                />
              </div>
              <div className="mt-4">
                <Button onClick={handleCreate} isLoading={creating}>
                  Create Application
                </Button>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Applications"
              subtitle={`${applications.length} records`}
            />
            <CardBody>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-neutral-50 border-b border-neutral-200">
                    <tr>
                      <th className="px-4 py-2 text-left">Applicant</th>
                      <th className="px-4 py-2 text-left">Contact</th>
                      <th className="px-4 py-2 text-left">Status</th>
                      <th className="px-4 py-2 text-left">Docs</th>
                      <th className="px-4 py-2 text-left">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {applications.map((app) => (
                      <tr key={app.id} className="border-b border-neutral-200">
                        <td className="px-4 py-2">{app.applicantName}</td>
                        <td className="px-4 py-2">
                          {app.applicantEmail || '-'} /{' '}
                          {app.applicantPhone || '-'}
                        </td>
                        <td className="px-4 py-2">{app.status}</td>
                        <td className="px-4 py-2 align-top">
                          <div className="space-y-2 min-w-[280px]">
                            <div className="text-xs text-neutral-500">
                              {app.documents?.length || 0} documents
                            </div>

                            {(app.documents || []).map(
                              (doc: AdmissionDocument) => (
                                <div
                                  key={doc.id}
                                  className="border border-neutral-200 rounded p-2"
                                >
                                  <p className="text-xs font-medium text-neutral-800">
                                    {doc.documentType}
                                  </p>
                                  <p className="text-xs text-neutral-600">
                                    {doc.verificationStatus}
                                  </p>
                                  {doc.documentUrl ? (
                                    <a
                                      href={doc.documentUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="text-xs text-blue-600 underline"
                                    >
                                      View file
                                    </a>
                                  ) : null}
                                  {doc.verificationRemark ? (
                                    <p className="text-xs text-neutral-500 mt-1">
                                      Remark: {doc.verificationRemark}
                                    </p>
                                  ) : null}
                                  {doc.verificationStatus === 'PENDING' && (
                                    <div className="flex gap-1 mt-1">
                                      <Button
                                        size="sm"
                                        variant="secondary"
                                        onClick={() =>
                                          verifyDocument(doc.id, 'REJECTED')
                                        }
                                      >
                                        Reject
                                      </Button>
                                      <Button
                                        size="sm"
                                        onClick={() =>
                                          verifyDocument(doc.id, 'VERIFIED')
                                        }
                                      >
                                        Verify
                                      </Button>
                                    </div>
                                  )}
                                </div>
                              ),
                            )}

                            <div className="border border-dashed border-neutral-300 rounded p-2">
                              <Select
                                value={
                                  docDrafts[app.id]?.documentType || 'ID_PROOF'
                                }
                                onChange={(e) =>
                                  setDocDrafts((prev) => ({
                                    ...prev,
                                    [app.id]: {
                                      documentType: e.target.value,
                                      documentUrl:
                                        prev[app.id]?.documentUrl || '',
                                    },
                                  }))
                                }
                                options={[
                                  { value: 'ID_PROOF', label: 'ID_PROOF' },
                                  {
                                    value: 'ADDRESS_PROOF',
                                    label: 'ADDRESS_PROOF',
                                  },
                                  { value: 'MARKSHEET', label: 'MARKSHEET' },
                                  {
                                    value: 'MEDICAL_RECORD',
                                    label: 'MEDICAL_RECORD',
                                  },
                                  {
                                    value: 'CONSENT_FORM',
                                    label: 'CONSENT_FORM',
                                  },
                                ]}
                              />
                              <Input
                                className="mt-2"
                                placeholder="Document URL (optional)"
                                value={docDrafts[app.id]?.documentUrl || ''}
                                onChange={(e) =>
                                  setDocDrafts((prev) => ({
                                    ...prev,
                                    [app.id]: {
                                      documentType:
                                        prev[app.id]?.documentType ||
                                        'ID_PROOF',
                                      documentUrl: e.target.value,
                                    },
                                  }))
                                }
                              />
                              <div className="mt-2 space-y-2">
                                <Button
                                  size="sm"
                                  onClick={() => addDocument(app.id)}
                                >
                                  Add URL Document
                                </Button>
                                <FileUploadField
                                  label="Upload File"
                                  accept=".pdf,.jpg,.jpeg,.png"
                                  helperText="Upload PDF or image. File is stored under the ERP uploads path."
                                  onUpload={(file) =>
                                    uploadDocumentFile(app.id, file)
                                  }
                                />
                              </div>
                            </div>

                            <div className="border border-neutral-200 rounded p-2 bg-neutral-50">
                              <p className="text-xs font-semibold text-neutral-700 mb-1">
                                Admission Timeline
                              </p>
                              {(app.timeline || []).length === 0 ? (
                                <p className="text-xs text-neutral-500">
                                  No timeline entries yet.
                                </p>
                              ) : (
                                <div className="space-y-1">
                                  {(app.timeline || []).map(
                                    (entry: AdmissionTimeline) => (
                                      <div
                                        key={entry.id}
                                        className="text-xs text-neutral-600"
                                      >
                                        <span className="font-medium text-neutral-800">
                                          {entry.fromStatus || 'INITIAL'} {'->'}{' '}
                                          {entry.toStatus}
                                        </span>
                                        {entry.remarks
                                          ? ` | ${entry.remarks}`
                                          : ''}
                                        {' | '}
                                        {new Date(
                                          entry.createdAt,
                                        ).toLocaleString()}
                                      </div>
                                    ),
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-2">
                          <div className="flex gap-2">
                            <Select
                              value={statusUpdate[app.id] || app.status}
                              onChange={(e) =>
                                setStatusUpdate((s) => ({
                                  ...s,
                                  [app.id]: e.target.value,
                                }))
                              }
                              options={statusOptions.map((s) => ({
                                value: s,
                                label: s,
                              }))}
                            />
                            <Button
                              size="sm"
                              onClick={() => updateStatus(app.id)}
                            >
                              Update
                            </Button>
                          </div>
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
    </ProtectedRoute>
  );
}
