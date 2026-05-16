'use client';

import React, { useMemo, useState } from 'react';
import apiClient from '@/lib/api';
import { Card } from '@/components/Card';
import { Alert } from '@/components/Alert';
import { Button } from '@/components/Button';
import { useApi } from '@/hooks/useApi';
import { useAuthStore } from '@/store/auth';
import { hasCapabilityAction } from '@/lib/rbac';

interface StudentMe {
  id: string;
}

interface FeedbackForm {
  id: string;
  title: string;
  description?: string;
}

interface FeedbackQuestion {
  id?: string;
  questionText: string;
}

interface FeedbackResponse {
  questionText: string;
  answer: string;
}

interface LmsMaterial {
  id: string;
  title?: string;
  fileUrl?: string;
  fileName?: string;
}

interface TnpJobPosting {
  id: string;
  title: string;
  companyName: string;
  location?: string;
  packageLpa?: number;
}

interface CertificateRequest {
  id: string;
  purpose?: string;
  status?: string;
  createdAt?: string;
}

interface LeaveRequest {
  id: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  startDate: string;
  endDate: string;
  reason: string;
}

export default function StudentCampusPage() {
  const capabilities = useAuthStore((state) => state.capabilities || []);
  const canFeedbackView = hasCapabilityAction(
    capabilities,
    'campus.feedback',
    'view',
  );
  const canFeedbackCreate = hasCapabilityAction(
    capabilities,
    'campus.feedback',
    'create',
  );
  const canLmsView = hasCapabilityAction(capabilities, 'campus.lms', 'view');
  const canTnpView = hasCapabilityAction(capabilities, 'campus.tnp', 'view');
  const canTnpApply = hasCapabilityAction(capabilities, 'campus.tnp', 'create');
  const canCertificatesView = hasCapabilityAction(
    capabilities,
    'campus.certificates',
    'view',
  );
  const canCertificatesCreate = hasCapabilityAction(
    capabilities,
    'campus.certificates',
    'create',
  );
  const canIdCardView = hasCapabilityAction(
    capabilities,
    'campus.id_cards',
    'view',
  );
  const canLeaveView = hasCapabilityAction(
    capabilities,
    'campus.leave',
    'view',
  );
  const canLeaveCreate = hasCapabilityAction(
    capabilities,
    'campus.leave',
    'create',
  );

  const options = { staleTimeMs: 10000, refetchIntervalMs: 15000 };
  const { data: me } = useApi<StudentMe>('/students/me', options);
  const studentId = me?.id || '';

  const { data: feedbackFormsPayload, refetch: refetchForms } = useApi<
    FeedbackForm[] | { data?: FeedbackForm[] }
  >(canFeedbackView ? '/campus/feedback/forms' : null, options);
  const { data: lmsPayload } = useApi<LmsMaterial[] | { data?: LmsMaterial[] }>(
    canLmsView ? '/campus/lms/materials' : null,
    options,
  );
  const { data: jobsPayload, refetch: refetchJobs } = useApi<
    TnpJobPosting[] | { data?: TnpJobPosting[] }
  >(canTnpView ? '/campus/tnp/jobs' : null, options);
  const { data: certPayload, refetch: refetchCerts } = useApi<
    CertificateRequest[] | { data?: CertificateRequest[] }
  >(canCertificatesView ? '/campus/certificates/requests' : null, options);
  const { data: leavePayload, refetch: refetchLeave } = useApi<
    LeaveRequest[] | { data?: LeaveRequest[] }
  >(canLeaveView ? '/campus/leave/requests' : null, options);
  const { data: idCardPayload } = useApi<any>(
    canIdCardView && studentId ? `/campus/id-cards/${studentId}` : null,
    options,
  );

  const feedbackForms = Array.isArray(feedbackFormsPayload)
    ? feedbackFormsPayload
    : Array.isArray(feedbackFormsPayload?.data)
      ? feedbackFormsPayload.data
      : [];
  const lmsMaterials = Array.isArray(lmsPayload)
    ? lmsPayload
    : Array.isArray(lmsPayload?.data)
      ? lmsPayload.data
      : [];
  const jobs = useMemo(
    () =>
      Array.isArray(jobsPayload)
        ? jobsPayload
        : Array.isArray(jobsPayload?.data)
          ? jobsPayload.data
          : [],
    [jobsPayload],
  );
  const certRequests = Array.isArray(certPayload)
    ? certPayload
    : Array.isArray(certPayload?.data)
      ? certPayload.data
      : [];
  const leaveRequests = Array.isArray(leavePayload)
    ? leavePayload
    : Array.isArray(leavePayload?.data)
      ? leavePayload.data
      : [];

  const [notice, setNotice] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [feedbackFormId, setFeedbackFormId] = useState('');
  const [feedbackText, setFeedbackText] = useState('');
  const [selectedJobId, setSelectedJobId] = useState('');
  const [resumeUrl, setResumeUrl] = useState('');
  const [remarks, setRemarks] = useState('');
  const [certPurpose, setCertPurpose] = useState('');
  const [otpRequestId, setOtpRequestId] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [leaveStartDate, setLeaveStartDate] = useState('');
  const [leaveEndDate, setLeaveEndDate] = useState('');
  const [leaveReason, setLeaveReason] = useState('');

  const selectedJob = useMemo(
    () => jobs.find((job) => job.id === selectedJobId) || null,
    [jobs, selectedJobId],
  );

  const pushError = (message: string) => setNotice({ type: 'error', message });

  const submitFeedback = async () => {
    if (!canFeedbackCreate)
      return pushError('Feedback submission is not allowed for your role.');
    if (!studentId || !feedbackFormId || !feedbackText.trim())
      return pushError('Select a feedback form and enter your response.');

    try {
      const defaultQuestion: FeedbackQuestion = { questionText: 'General' };
      const answers: FeedbackResponse[] = [
        {
          questionText: defaultQuestion.questionText,
          answer: feedbackText.trim(),
        },
      ];
      await apiClient.post(`/campus/feedback/forms/${feedbackFormId}/submit`, {
        studentId,
        answers,
      });
      setFeedbackText('');
      setNotice({
        type: 'success',
        message: 'Feedback submitted successfully.',
      });
      await refetchForms();
    } catch (err: any) {
      pushError(err?.message || 'Failed to submit feedback.');
    }
  };

  const applyForJob = async () => {
    if (!canTnpApply)
      return pushError('Job application is not allowed for your role.');
    if (!studentId || !selectedJobId) return pushError('Select a job first.');

    try {
      await apiClient.post(`/campus/tnp/jobs/${selectedJobId}/apply`, {
        studentId,
        resumeUrl: resumeUrl || undefined,
        remarks: remarks || undefined,
      });
      setNotice({
        type: 'success',
        message: 'Job application submitted successfully.',
      });
      await refetchJobs();
    } catch (err: any) {
      pushError(err?.message || 'Failed to apply for the job.');
    }
  };

  const createCertificateRequest = async () => {
    if (!canCertificatesCreate)
      return pushError('Certificate request is not allowed for your role.');
    if (!studentId || !certPurpose.trim())
      return pushError('Certificate purpose is required.');

    try {
      const res = await apiClient.post('/campus/certificates/requests', {
        studentId,
        purpose: certPurpose.trim(),
        certificateType: 'BONAFIDE',
      });
      const createdId = res?.data?.data?.id;
      if (createdId) setOtpRequestId(createdId);
      setCertPurpose('');
      setNotice({
        type: 'success',
        message: 'Certificate request created. Please send OTP.',
      });
      await refetchCerts();
    } catch (err: any) {
      pushError(err?.message || 'Failed to create certificate request.');
    }
  };

  const sendOtp = async () => {
    if (!otpRequestId.trim())
      return pushError('Request ID is required to send OTP.');

    try {
      await apiClient.post(
        `/campus/certificates/requests/${otpRequestId}/send-otp`,
      );
      setNotice({ type: 'success', message: 'OTP sent successfully.' });
    } catch (err: any) {
      pushError(err?.message || 'Failed to send OTP.');
    }
  };

  const verifyOtp = async () => {
    if (!otpRequestId.trim() || !otpCode.trim())
      return pushError('Request ID and OTP code are required.');

    try {
      await apiClient.post(
        `/campus/certificates/requests/${otpRequestId}/verify-otp`,
        { otpCode: otpCode.trim() },
      );
      setOtpCode('');
      setNotice({
        type: 'success',
        message: 'OTP verified and certificate request submitted.',
      });
      await refetchCerts();
    } catch (err: any) {
      pushError(err?.message || 'Failed to verify OTP.');
    }
  };

  const createLeaveRequest = async () => {
    if (!canLeaveCreate)
      return pushError('Leave request is not allowed for your role.');
    if (!leaveStartDate || !leaveEndDate || !leaveReason.trim()) {
      return pushError('Leave start date, end date, and reason are required.');
    }

    try {
      await apiClient.post('/campus/leave/requests', {
        requesterRole: 'STUDENT',
        startDate: leaveStartDate,
        endDate: leaveEndDate,
        reason: leaveReason.trim(),
      });
      setLeaveReason('');
      setNotice({ type: 'success', message: 'Leave request submitted.' });
      await refetchLeave();
    } catch (err: any) {
      pushError(err?.message || 'Failed to submit leave request.');
    }
  };

  return (
    <div className="space-y-5">
      {notice ? (
        <Alert
          type={notice.type}
          message={notice.message}
          autoClose={false}
          onClose={() => setNotice(null)}
        />
      ) : null}

      <Card>
        <h2 className="text-xl font-bold text-slate-900">
          Campus Self-Service
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Feedback, LMS, TNP, leave, certificates, and ID card access.
        </p>
      </Card>

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <h3 className="text-lg font-semibold text-slate-900">Feedback</h3>
          <p className="mt-1 text-sm text-slate-600">
            Available forms: {feedbackForms.length}
          </p>
          <div className="mt-3 space-y-2">
            <select
              value={feedbackFormId}
              onChange={(e) => setFeedbackFormId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              disabled={!canFeedbackCreate}
            >
              <option value="">Select feedback form</option>
              {feedbackForms.map((form) => (
                <option key={form.id} value={form.id}>
                  {form.title}
                </option>
              ))}
            </select>
            <textarea
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
              placeholder="Write your feedback"
              rows={3}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              disabled={!canFeedbackCreate}
            />
            <Button
              variant="secondary"
              onClick={submitFeedback}
              disabled={!canFeedbackCreate}
            >
              Submit Feedback
            </Button>
          </div>
        </Card>

        <Card>
          <h3 className="text-lg font-semibold text-slate-900">
            LMS Materials
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Available items: {lmsMaterials.length}
          </p>
          <div className="mt-3 space-y-2">
            {lmsMaterials.slice(0, 8).map((item: any) => (
              <div
                key={item.id}
                className="rounded-lg border border-slate-200 bg-white p-3"
              >
                <p className="text-sm font-semibold text-slate-900">
                  {item.title || 'Material'}
                </p>
                <p className="text-xs text-slate-600">
                  {item.subjectCode || 'General'} • {item.materialType || '-'}
                </p>
              </div>
            ))}
            {lmsMaterials.length === 0 ? (
              <p className="text-sm text-slate-500">No materials available.</p>
            ) : null}
          </div>
        </Card>
      </section>

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <h3 className="text-lg font-semibold text-slate-900">
            Training & Placement
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Open jobs: {jobs.length}
          </p>
          <div className="mt-3 space-y-2">
            <select
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="">Select job</option>
              {jobs.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.title} - {job.companyName}
                </option>
              ))}
            </select>
            <input
              value={resumeUrl}
              onChange={(e) => setResumeUrl(e.target.value)}
              placeholder="Resume URL (optional)"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              disabled={!canTnpApply}
            />
            <input
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Remarks (optional)"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              disabled={!canTnpApply}
            />
            <Button
              variant="secondary"
              onClick={applyForJob}
              disabled={!canTnpApply || !selectedJob}
            >
              Apply
            </Button>
          </div>
        </Card>

        <Card>
          <h3 className="text-lg font-semibold text-slate-900">
            Leave Requests
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            My requests: {leaveRequests.length}
          </p>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <input
              type="date"
              value={leaveStartDate}
              onChange={(e) => setLeaveStartDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              disabled={!canLeaveCreate}
            />
            <input
              type="date"
              value={leaveEndDate}
              onChange={(e) => setLeaveEndDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              disabled={!canLeaveCreate}
            />
          </div>
          <textarea
            value={leaveReason}
            onChange={(e) => setLeaveReason(e.target.value)}
            placeholder="Leave reason"
            rows={2}
            className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            disabled={!canLeaveCreate}
          />
          <div className="mt-2">
            <Button
              variant="secondary"
              onClick={createLeaveRequest}
              disabled={!canLeaveCreate}
            >
              Submit Leave Request
            </Button>
          </div>
          <div className="mt-3 space-y-1">
            {leaveRequests.slice(0, 5).map((item) => (
              <p key={item.id} className="text-xs text-slate-600">
                {new Date(item.startDate).toLocaleDateString()} to{' '}
                {new Date(item.endDate).toLocaleDateString()} - {item.status}
              </p>
            ))}
          </div>
        </Card>
      </section>

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <h3 className="text-lg font-semibold text-slate-900">Certificates</h3>
          <p className="mt-1 text-sm text-slate-600">
            Requests: {certRequests.length}
          </p>
          <div className="mt-3 space-y-2">
            <input
              value={certPurpose}
              onChange={(e) => setCertPurpose(e.target.value)}
              placeholder="Certificate purpose"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              disabled={!canCertificatesCreate}
            />
            <Button
              variant="secondary"
              onClick={createCertificateRequest}
              disabled={!canCertificatesCreate}
            >
              Create Request
            </Button>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <input
              value={otpRequestId}
              onChange={(e) => setOtpRequestId(e.target.value)}
              placeholder="Request ID"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
              placeholder="OTP Code"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="mt-2 flex gap-2">
            <Button variant="secondary" onClick={sendOtp}>
              Send OTP
            </Button>
            <Button variant="secondary" onClick={verifyOtp}>
              Verify OTP
            </Button>
          </div>
        </Card>

        <Card>
          <h3 className="text-lg font-semibold text-slate-900">ID Card</h3>
          <p className="mt-1 text-sm text-slate-600">
            Latest generated card for your account.
          </p>
          {!canIdCardView ? (
            <p className="mt-3 text-sm text-slate-500">
              ID card access is restricted.
            </p>
          ) : null}
          {canIdCardView && idCardPayload ? (
            <div className="mt-3 rounded-lg border border-slate-200 bg-white p-3 text-sm">
              <p className="font-semibold text-slate-900">
                {idCardPayload?.data?.cardData?.studentName ||
                  idCardPayload?.cardData?.studentName ||
                  'Student'}
              </p>
              <p className="text-xs text-slate-600">
                Reg:{' '}
                {idCardPayload?.data?.cardData?.registrationNo ||
                  idCardPayload?.cardData?.registrationNo ||
                  '-'}
              </p>
              <p className="text-xs text-slate-600">
                Barcode:{' '}
                {idCardPayload?.data?.barcodeValue ||
                  idCardPayload?.barcodeValue ||
                  '-'}
              </p>
            </div>
          ) : null}
        </Card>
      </section>
    </div>
  );
}

