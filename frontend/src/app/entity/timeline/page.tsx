'use client';

import { FormEvent, useState } from 'react';
import { Alert, ToastManager } from '@/components/Alert';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Input } from '@/components/Input';
import apiClient from '@/lib/api';

type TimelineEvent = {
  date: string;
  source: 'STUDENT' | 'WORKFLOW' | 'FINANCE' | 'ADMISSION';
  title: string;
  detail: string;
  raw?: any;
};

export default function EntityTimelinePage() {
  const [studentId, setStudentId] = useState('');
  const [workflowEntityType, setWorkflowEntityType] = useState('Student');
  const [workflowEntityId, setWorkflowEntityId] = useState('');
  const [admissionSearch, setAdmissionSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [snapshots, setSnapshots] = useState<Record<string, any>>({});

  const run = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const calls: Array<Promise<any>> = [];

      if (studentId.trim()) {
        calls.push(apiClient.get(`/students/${studentId.trim()}`));
        calls.push(apiClient.get(`/students/${studentId.trim()}/transfers`));
        calls.push(apiClient.get(`/students/${studentId.trim()}/grievances`));
        calls.push(
          apiClient.get(`/students/${studentId.trim()}/health-records`),
        );
        calls.push(
          apiClient.get(
            `/finance/payments/student/${studentId.trim()}?take=100&skip=0`,
          ),
        );
        calls.push(
          apiClient.get(
            `/finance/fee-demands/student/${studentId.trim()}?take=100&skip=0`,
          ),
        );
        calls.push(
          apiClient.get(
            `/finance/ledger/student/${studentId.trim()}?take=100&skip=0`,
          ),
        );
      }

      if (workflowEntityType.trim() && workflowEntityId.trim()) {
        calls.push(
          apiClient.get(
            `/workflows/history/entity?entityType=${encodeURIComponent(workflowEntityType.trim())}&entityId=${encodeURIComponent(workflowEntityId.trim())}`,
          ),
        );
      }

      if (admissionSearch.trim()) {
        calls.push(
          apiClient.get(
            `/admissions/applications?search=${encodeURIComponent(admissionSearch.trim())}&take=100&skip=0`,
          ),
        );
      }

      const settled = await Promise.allSettled(calls);
      const ok = settled
        .filter(
          (r): r is PromiseFulfilledResult<any> => r.status === 'fulfilled',
        )
        .map((r) => r.value?.data?.data ?? r.value?.data ?? null)
        .filter(Boolean);

      const nextSnapshots: Record<string, any> = {};
      const nextEvents: TimelineEvent[] = [];

      for (const payload of ok) {
        if (payload?.id && payload?.createdAt && payload?.registrationNo) {
          nextSnapshots.student = payload;
          nextEvents.push({
            date: payload.createdAt,
            source: 'STUDENT',
            title: 'Student Profile Created',
            detail:
              `${payload.registrationNo} • ${payload?.user?.firstName || ''} ${payload?.user?.lastName || ''}`.trim(),
            raw: payload,
          });
          continue;
        }

        const rows = Array.isArray(payload?.data)
          ? payload.data
          : Array.isArray(payload)
            ? payload
            : [];

        if (rows.length === 0) continue;

        const first = rows[0];

        if (
          first &&
          (first.fromBranchId !== undefined ||
            first.toBranchId !== undefined ||
            first.reason)
        ) {
          nextSnapshots.transfers = rows;
          rows.forEach((row: any) => {
            nextEvents.push({
              date:
                row.transferredAt || row.createdAt || new Date().toISOString(),
              source: 'STUDENT',
              title: 'Student Transfer',
              detail:
                row.reason ||
                `Transfer ${row.fromBranchId || '-'} -> ${row.toBranchId || '-'}`,
              raw: row,
            });
          });
          continue;
        }

        if (
          first &&
          first.title &&
          first.description !== undefined &&
          first.status
        ) {
          nextSnapshots.grievances = rows;
          rows.forEach((row: any) => {
            nextEvents.push({
              date: row.createdAt || new Date().toISOString(),
              source: 'STUDENT',
              title: `Grievance ${row.status}`,
              detail: `${row.title}: ${row.description || ''}`,
              raw: row,
            });
          });
          continue;
        }

        if (first && first.bloodGroup !== undefined) {
          nextSnapshots.healthRecords = rows;
          rows.forEach((row: any) => {
            nextEvents.push({
              date: row.recordedAt || row.createdAt || new Date().toISOString(),
              source: 'STUDENT',
              title: 'Health Record Updated',
              detail:
                row.medicalConditions ||
                row.allergies ||
                row.bloodGroup ||
                'Health data updated',
              raw: row,
            });
          });
          continue;
        }

        if (first && (first.type || first.state) && first.entityType) {
          nextSnapshots.workflowHistory = rows;
          rows.forEach((row: any) => {
            nextEvents.push({
              date: row.updatedAt || row.createdAt || new Date().toISOString(),
              source: 'WORKFLOW',
              title: `${row.type || 'Workflow'}: ${row.state || 'STATE'}`,
              detail: `${row.entityType} / ${row.entityId}`,
              raw: row,
            });
          });
          continue;
        }

        if (
          first &&
          (first.approvalStatus ||
            first.paymentMethod ||
            first.amountPaid !== undefined)
        ) {
          nextSnapshots.payments = rows;
          rows.forEach((row: any) => {
            nextEvents.push({
              date:
                row.paymentDate || row.createdAt || new Date().toISOString(),
              source: 'FINANCE',
              title: `Payment ${row.approvalStatus || 'RECORDED'}`,
              detail: `${row.paymentMethod || '-'} • ${Number(row.amountPaid || row.amount || 0).toFixed(2)}`,
              raw: row,
            });
          });
          continue;
        }

        if (
          first &&
          first.dueDate &&
          first.status &&
          first.amount !== undefined
        ) {
          nextSnapshots.demands = rows;
          rows.forEach((row: any) => {
            nextEvents.push({
              date: row.createdAt || row.dueDate || new Date().toISOString(),
              source: 'FINANCE',
              title: `Fee Demand ${row.status}`,
              detail: `${Number(row.amount || 0).toFixed(2)} due ${new Date(row.dueDate).toLocaleDateString()}`,
              raw: row,
            });
          });
          continue;
        }

        if (
          first &&
          (first.transactionType ||
            first.debit !== undefined ||
            first.credit !== undefined)
        ) {
          nextSnapshots.ledger = rows;
          rows.forEach((row: any) => {
            nextEvents.push({
              date:
                row.createdAt ||
                row.transactionDate ||
                new Date().toISOString(),
              source: 'FINANCE',
              title: `Ledger ${row.transactionType || 'ENTRY'}`,
              detail: `Dr ${Number(row.debit || 0).toFixed(2)} / Cr ${Number(row.credit || 0).toFixed(2)}`,
              raw: row,
            });
          });
          continue;
        }

        if (
          first &&
          (first.applicantName || first.status || first.meritRank !== undefined)
        ) {
          nextSnapshots.admissionApplications = rows;
          rows.forEach((row: any) => {
            nextEvents.push({
              date: row.updatedAt || row.createdAt || new Date().toISOString(),
              source: 'ADMISSION',
              title: `Admission ${row.status || 'APPLICATION'}`,
              detail: `${row.applicantName || '-'} ${row.meritRank ? `• Rank ${row.meritRank}` : ''}`,
              raw: row,
            });
          });
          continue;
        }
      }

      nextEvents.sort((a, b) => +new Date(b.date) - +new Date(a.date));
      setSnapshots(nextSnapshots);
      setEvents(nextEvents);
      ToastManager.notify({
        type: 'success',
        title: 'Timeline Built',
        message: `Loaded ${nextEvents.length} events across modules.`,
      });
    } catch (err: any) {
      ToastManager.notify({
        type: 'error',
        title: 'Timeline Failed',
        message: err?.message || 'Unable to build timeline',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <Alert
        type="info"
        title="Unified Entity Timeline"
        message="Chronological feed across Student, Workflow, Finance, and Admission modules."
        autoClose={false}
      />

      <Card>
        <h2 className="text-lg font-semibold text-slate-900">Timeline Query</h2>
        <form
          className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2"
          onSubmit={run}
        >
          <Input
            label="Student ID (optional)"
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
          />
          <Input
            label="Admission Search (name/email/phone)"
            value={admissionSearch}
            onChange={(e) => setAdmissionSearch(e.target.value)}
          />
          <Input
            label="Workflow Entity Type"
            value={workflowEntityType}
            onChange={(e) => setWorkflowEntityType(e.target.value)}
          />
          <Input
            label="Workflow Entity ID"
            value={workflowEntityId}
            onChange={(e) => setWorkflowEntityId(e.target.value)}
          />
          <div className="md:col-span-2">
            <Button type="submit" isLoading={loading}>
              Build Timeline
            </Button>
          </div>
        </form>
      </Card>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <Card>
          <h2 className="text-lg font-semibold text-slate-900">
            Chronological Feed
          </h2>
          <div className="mt-3 space-y-2 max-h-[36rem] overflow-auto">
            {events.map((event, idx) => (
              <div
                key={`${event.source}-${event.date}-${idx}`}
                className="rounded-lg border border-slate-200 p-3"
              >
                <p className="text-xs font-semibold text-slate-500">
                  {event.source}
                </p>
                <p className="text-sm font-semibold text-slate-900">
                  {event.title}
                </p>
                <p className="text-xs text-slate-600">
                  {new Date(event.date).toLocaleString()}
                </p>
                <p className="mt-1 text-sm text-slate-700">{event.detail}</p>
              </div>
            ))}
            {events.length === 0 ? (
              <p className="text-sm text-slate-500">No events loaded yet.</p>
            ) : null}
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-slate-900">
            Student/Finance Snapshot
          </h2>
          <pre className="mt-3 max-h-[36rem] overflow-auto rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
            {JSON.stringify(
              {
                student: snapshots.student,
                transfers: snapshots.transfers,
                grievances: snapshots.grievances,
                healthRecords: snapshots.healthRecords,
                payments: snapshots.payments,
                demands: snapshots.demands,
                ledger: snapshots.ledger,
              },
              null,
              2,
            )}
          </pre>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-slate-900">
            Workflow/Admission Snapshot
          </h2>
          <pre className="mt-3 max-h-[36rem] overflow-auto rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
            {JSON.stringify(
              {
                workflowHistory: snapshots.workflowHistory,
                admissionApplications: snapshots.admissionApplications,
              },
              null,
              2,
            )}
          </pre>
        </Card>
      </section>
    </div>
  );
}
