'use client';

import { FormEvent, useMemo, useState } from 'react';
import { Alert, ToastManager } from '@/components/Alert';
import { Button } from '@/components/Button';
import { Card, MetricCard } from '@/components/Card';
import { Input, TextArea } from '@/components/Input';
import { useApi } from '@/hooks/useApi';
import apiClient from '@/lib/api';
import { BookOpen, CalendarDays, FileText, Users } from 'lucide-react';

interface SelfServicePayload {
  employee?: { id: string; designation?: string };
  faculty?: { id: string };
  assignments?: any[];
  lmsMaterials?: any[];
  timetableSlots?: any[];
}

export default function FacultyOperationsPage() {
  const [submitting, setSubmitting] = useState<string | null>(null);
  const [semesterId, setSemesterId] = useState('');
  const [workload, setWorkload] = useState<any>(null);

  const selfApi = useApi<SelfServicePayload>('/employees/faculty/self-service/portal', {
    staleTimeMs: 4000,
    refetchIntervalMs: 12000,
  });

  const employeeId = selfApi.data?.employee?.id || '';
  const assignments = useMemo(() => selfApi.data?.assignments || [], [selfApi.data]);
  const materials = useMemo(() => selfApi.data?.lmsMaterials || [], [selfApi.data]);
  const slots = useMemo(() => selfApi.data?.timetableSlots || [], [selfApi.data]);

  const [leaveForm, setLeaveForm] = useState({
    startDate: '',
    endDate: '',
    reason: '',
  });
  const [publicationForm, setPublicationForm] = useState({
    title: '',
    publicationType: 'JOURNAL',
    publisher: '',
    publishedOn: '',
    doi: '',
  });
  const [qualificationForm, setQualificationForm] = useState({
    qualification: '',
    certificationName: '',
    documentUrl: '',
  });
  const [availabilityForm, setAvailabilityForm] = useState({
    startDate: '',
    endDate: '',
    reason: '',
  });

  const submit = async (
    key: string,
    action: () => Promise<void>,
    successMessage: string,
  ) => {
    setSubmitting(key);
    try {
      await action();
      ToastManager.notify({
        type: 'success',
        title: 'Saved',
        message: successMessage,
      });
    } catch (err: any) {
      ToastManager.notify({
        type: 'error',
        title: 'Failed',
        message: err?.message || 'Action failed',
      });
    } finally {
      setSubmitting(null);
    }
  };

  const submitLeave = async (e: FormEvent) => {
    e.preventDefault();
    if (!employeeId) return;
    await submit(
      'leave',
      () => apiClient.post(`/employees/${employeeId}/faculty-leave`, leaveForm),
      'Faculty leave request submitted.',
    );
    setLeaveForm({ startDate: '', endDate: '', reason: '' });
  };

  const submitPublication = async (e: FormEvent) => {
    e.preventDefault();
    if (!employeeId) return;
    await submit(
      'publication',
      () =>
        apiClient.post('/employees/publications', {
          employeeProfileId: employeeId,
          ...publicationForm,
          publishedOn: publicationForm.publishedOn || undefined,
          publisher: publicationForm.publisher || undefined,
          doi: publicationForm.doi || undefined,
        }),
      'Publication record added.',
    );
    setPublicationForm({
      title: '',
      publicationType: 'JOURNAL',
      publisher: '',
      publishedOn: '',
      doi: '',
    });
  };

  const submitQualification = async (e: FormEvent) => {
    e.preventDefault();
    if (!employeeId) return;
    await submit(
      'qualification',
      () =>
        apiClient.post('/employees/qualifications', {
          employeeProfileId: employeeId,
          ...qualificationForm,
          certificationName: qualificationForm.certificationName || undefined,
        }),
      'Qualification document uploaded.',
    );
    setQualificationForm({ qualification: '', certificationName: '', documentUrl: '' });
  };

  const submitAvailability = async (e: FormEvent) => {
    e.preventDefault();
    if (!employeeId) return;
    await submit(
      'availability',
      () => apiClient.post('/employees/availability', { employeeProfileId: employeeId, ...availabilityForm }),
      'Availability block saved.',
    );
    setAvailabilityForm({ startDate: '', endDate: '', reason: '' });
  };

  const fetchWorkload = async () => {
    if (!employeeId) return;
    await submit(
      'workload',
      async () => {
        const response = await apiClient.get(`/employees/${employeeId}/workload`, {
          params: { semesterId: semesterId || undefined },
        });
        setWorkload(response.data?.data || response.data);
      },
      'Workload snapshot refreshed.',
    );
  };

  return (
    <div className="space-y-5">
      {selfApi.error ? (
        <Alert
          type="error"
          title="Faculty Portal Load Failed"
          message={selfApi.error.message}
          autoClose={false}
        />
      ) : null}

      <section className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <MetricCard
          title="Assigned Sections"
          value={assignments.length}
          subtitle="Subject × section assignments"
          icon={Users}
          tone="neutral"
        />
        <MetricCard
          title="LMS Materials"
          value={materials.length}
          subtitle="Uploaded resources"
          icon={BookOpen}
          tone="success"
        />
        <MetricCard
          title="Timetable Slots"
          value={slots.length}
          subtitle="Scheduled lectures"
          icon={CalendarDays}
          tone="warning"
        />
        <MetricCard
          title="Designation"
          value={selfApi.data?.employee?.designation || 'FACULTY'}
          subtitle="Current profile role"
          icon={FileText}
          tone="danger"
        />
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card>
          <h2 className="text-lg font-semibold text-slate-900">Faculty Leave Request</h2>
          <form className="mt-4 space-y-3" onSubmit={submitLeave}>
            <Input label="Start Date" type="date" value={leaveForm.startDate} onChange={(e) => setLeaveForm((p) => ({ ...p, startDate: e.target.value }))} required />
            <Input label="End Date" type="date" value={leaveForm.endDate} onChange={(e) => setLeaveForm((p) => ({ ...p, endDate: e.target.value }))} required />
            <TextArea label="Reason" rows={4} value={leaveForm.reason} onChange={(e) => setLeaveForm((p) => ({ ...p, reason: e.target.value }))} required />
            <Button type="submit" isLoading={submitting === 'leave'} disabled={!employeeId}>
              Submit Leave
            </Button>
          </form>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-slate-900">Workload Snapshot</h2>
          <div className="mt-4 space-y-3">
            <Input label="Semester ID (optional)" value={semesterId} onChange={(e) => setSemesterId(e.target.value)} />
            <Button onClick={fetchWorkload} isLoading={submitting === 'workload'} disabled={!employeeId}>
              Refresh Workload
            </Button>
            <pre className="max-h-64 overflow-auto rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
              {JSON.stringify(workload || {}, null, 2)}
            </pre>
          </div>
        </Card>
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <Card>
          <h2 className="text-base font-semibold text-slate-900">Publication</h2>
          <form className="mt-3 space-y-2" onSubmit={submitPublication}>
            <Input label="Title" value={publicationForm.title} onChange={(e) => setPublicationForm((p) => ({ ...p, title: e.target.value }))} required />
            <Input label="Type" value={publicationForm.publicationType} onChange={(e) => setPublicationForm((p) => ({ ...p, publicationType: e.target.value }))} required />
            <Input label="Publisher" value={publicationForm.publisher} onChange={(e) => setPublicationForm((p) => ({ ...p, publisher: e.target.value }))} />
            <Input label="Published On" type="date" value={publicationForm.publishedOn} onChange={(e) => setPublicationForm((p) => ({ ...p, publishedOn: e.target.value }))} />
            <Input label="DOI" value={publicationForm.doi} onChange={(e) => setPublicationForm((p) => ({ ...p, doi: e.target.value }))} />
            <Button type="submit" size="sm" isLoading={submitting === 'publication'} disabled={!employeeId}>Add Publication</Button>
          </form>
        </Card>

        <Card>
          <h2 className="text-base font-semibold text-slate-900">Qualification Document</h2>
          <form className="mt-3 space-y-2" onSubmit={submitQualification}>
            <Input label="Qualification" value={qualificationForm.qualification} onChange={(e) => setQualificationForm((p) => ({ ...p, qualification: e.target.value }))} required />
            <Input label="Certification Name" value={qualificationForm.certificationName} onChange={(e) => setQualificationForm((p) => ({ ...p, certificationName: e.target.value }))} />
            <Input label="Document URL" value={qualificationForm.documentUrl} onChange={(e) => setQualificationForm((p) => ({ ...p, documentUrl: e.target.value }))} required />
            <Button type="submit" size="sm" isLoading={submitting === 'qualification'} disabled={!employeeId}>Add Qualification</Button>
          </form>
        </Card>

        <Card>
          <h2 className="text-base font-semibold text-slate-900">Availability Block</h2>
          <form className="mt-3 space-y-2" onSubmit={submitAvailability}>
            <Input label="Start Date" type="date" value={availabilityForm.startDate} onChange={(e) => setAvailabilityForm((p) => ({ ...p, startDate: e.target.value }))} required />
            <Input label="End Date" type="date" value={availabilityForm.endDate} onChange={(e) => setAvailabilityForm((p) => ({ ...p, endDate: e.target.value }))} required />
            <Input label="Reason" value={availabilityForm.reason} onChange={(e) => setAvailabilityForm((p) => ({ ...p, reason: e.target.value }))} />
            <Button type="submit" size="sm" isLoading={submitting === 'availability'} disabled={!employeeId}>Block Dates</Button>
          </form>
        </Card>
      </section>
    </div>
  );
}

