'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useApi, useMutation } from '@/hooks/useApi';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { Button } from '@/components/Button';
import { Input, Select } from '@/components/Input';
import { Alert } from '@/components/Alert';

interface StudentItem {
  id: string;
  registrationNo: string;
  name: string;
}

interface FeeComponent {
  id: string;
  code: string;
  name: string;
}

interface FeeInvoice {
  id: string;
  invoiceNo: string;
  status: string;
  totalAmount: number;
  balanceAmount: number;
  paidAmount?: number;
  lines?: FeeInvoiceLine[];
  studentProfile?: {
    registrationNo?: string;
    user?: {
      firstName?: string;
      lastName?: string;
    };
  };
}

interface FeeInvoiceLine {
  id: string;
  amount: number;
  paidAmount: number;
  balanceAmount: number;
  component?: {
    code?: string;
    name?: string;
  };
}

interface AgingResponse {
  buckets: {
    b0_30: number;
    b31_60: number;
    b61_90: number;
    b90_plus: number;
  };
  totalOutstanding: number;
}

interface FeePaymentApi {
  id: string;
  studentId: string;
  amount: number;
  paymentDate: string;
  paymentMethod: string;
  approvalStatus?: 'PENDING' | 'APPROVED' | 'REJECTED';
}

interface ListResponse<T> {
  data: T[];
  pagination?: {
    total: number;
    skip: number;
    take: number;
  };
}

interface ReportJob {
  id: string;
  type: string;
  status: string;
  createdAt: string;
}

interface OptimisticReportJob extends ReportJob {
  localOnly?: boolean;
}

interface FeeAllocation {
  id: string;
  allocatedAmount: number;
  createdAt: string;
  feePayment?: {
    id: string;
    amount: number;
  };
  invoice?: {
    id: string;
    invoiceNo: string;
  };
}

interface FeeCreditNote {
  id: string;
  amount: number;
  reason: string;
  createdAt: string;
  invoice?: {
    id: string;
    invoiceNo: string;
  };
}

export default function FinanceInvoicesPage() {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith('/admin');
  const financeHomePath = isAdminRoute ? '/admin/finance' : '/finance';
  const [studentId, setStudentId] = useState('');
  const [componentId, setComponentId] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState(
    new Date().toISOString().split('T')[0],
  );
  const [notice, setNotice] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [optimisticJobs, setOptimisticJobs] = useState<OptimisticReportJob[]>(
    [],
  );
  const [allocationPaymentId, setAllocationPaymentId] = useState('');
  const [allocationInvoiceId, setAllocationInvoiceId] = useState('');
  const [allocationAmount, setAllocationAmount] = useState('');
  const [creditInvoiceId, setCreditInvoiceId] = useState('');
  const [creditAmount, setCreditAmount] = useState('');
  const [creditReason, setCreditReason] = useState('');

  const { data: students } = useApi<StudentItem[]>(
    '/students/enhanced/list?take=500&skip=0',
  );
  const { data: components } = useApi<FeeComponent[]>(
    '/finance/fee-components',
  );
  const { data: invoicesRaw, refetch: refetchInvoices } = useApi<any>(
    '/finance/invoices?take=100&skip=0',
  );
  const { data: approvedPaymentsResponse } = useApi<
    ListResponse<FeePaymentApi>
  >('/finance/payments?approvalStatus=APPROVED&take=500&skip=0');
  const { data: aging } = useApi<AgingResponse>('/finance/aging/outstanding');
  const { data: jobs } = useApi<ReportJob[]>('/finance/reports/jobs');
  const { data: allocations, refetch: refetchAllocations } = useApi<
    FeeAllocation[]
  >('/finance/allocations');
  const { data: creditNotes, refetch: refetchCreditNotes } = useApi<
    FeeCreditNote[]
  >('/finance/credit-notes');

  const { mutate: createInvoice, loading: creatingInvoice } = useMutation<
    any,
    any
  >('post', '/finance/invoices');
  const { mutate: createReportJob, loading: creatingJob } = useMutation<
    any,
    any
  >('post', '/finance/reports/jobs');
  const { mutate: createAllocation, loading: creatingAllocation } = useMutation<
    any,
    any
  >('post', '/finance/allocations');
  const { mutate: createCreditNote, loading: creatingCreditNote } = useMutation<
    any,
    any
  >('post', '/finance/credit-notes');

  const invoices = useMemo(() => {
    if (!invoicesRaw) return [];
    return Array.isArray(invoicesRaw) ? invoicesRaw : invoicesRaw.data || [];
  }, [invoicesRaw]);

  const approvedPayments = useMemo(() => {
    if (!approvedPaymentsResponse) return [];
    return Array.isArray(approvedPaymentsResponse)
      ? approvedPaymentsResponse
      : approvedPaymentsResponse.data || [];
  }, [approvedPaymentsResponse]);

  const mergedJobs = useMemo(() => {
    const serverJobs = (jobs || []).map((job) => ({
      ...job,
      localOnly: false,
    }));
    const serverIds = new Set(serverJobs.map((job) => job.id));
    const localOnly = optimisticJobs.filter((job) => !serverIds.has(job.id));
    const all = [...localOnly, ...serverJobs];

    return all.sort((a, b) => {
      const aTs = new Date(a.createdAt).getTime();
      const bTs = new Date(b.createdAt).getTime();
      return bTs - aTs;
    });
  }, [jobs, optimisticJobs]);

  useEffect(() => {
    if (optimisticJobs.length === 0) return;

    const timer = window.setInterval(() => {
      setOptimisticJobs((current) => {
        if (current.length === 0) return current;

        return current.map((job) => {
          if (job.status !== 'QUEUED' && job.status !== 'RUNNING') return job;

          const ageMs = Date.now() - new Date(job.createdAt).getTime();
          if (ageMs > 10000) {
            return { ...job, status: 'COMPLETED' };
          }
          if (ageMs > 4000) {
            return { ...job, status: 'RUNNING' };
          }
          return job;
        });
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [optimisticJobs.length]);

  const onCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);

    if (!studentId || !componentId || !amount || Number(amount) <= 0) {
      setNotice({
        type: 'error',
        message: 'Student, component and valid amount are required',
      });
      return;
    }

    try {
      await createInvoice({
        studentId,
        dueDate,
        lines: [{ componentId, amount: Number(amount) }],
      });
      setNotice({ type: 'success', message: 'Invoice posted successfully' });
      setAmount('');
      await refetchInvoices();
    } catch (err: any) {
      const message = Array.isArray(err?.message)
        ? err.message.join(', ')
        : err?.message || 'Failed to create invoice';
      setNotice({ type: 'error', message });
    }
  };

  const onQueueOutstandingReport = async () => {
    setNotice(null);
    try {
      const queuedAt = new Date().toISOString();
      const tempId = `local-${queuedAt}`;
      setOptimisticJobs((current) => [
        {
          id: tempId,
          type: 'FINANCE_OUTSTANDING',
          status: 'QUEUED',
          createdAt: queuedAt,
          localOnly: true,
        },
        ...current,
      ]);

      await createReportJob({
        type: 'FINANCE_OUTSTANDING',
        payload: { at: queuedAt },
      });
      setNotice({ type: 'success', message: 'Outstanding report job queued' });
    } catch (err: any) {
      const message = Array.isArray(err?.message)
        ? err.message.join(', ')
        : err?.message || 'Failed to queue report';
      setNotice({ type: 'error', message });
    }
  };

  const onCreateAllocation = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);

    if (!allocationPaymentId || !allocationInvoiceId || !allocationAmount) {
      setNotice({
        type: 'error',
        message: 'Payment, invoice and amount are required for allocation',
      });
      return;
    }

    try {
      await createAllocation({
        paymentId: allocationPaymentId,
        invoiceId: allocationInvoiceId,
        allocatedAmount: Number(allocationAmount),
      });
      setNotice({
        type: 'success',
        message: 'Allocation created successfully',
      });
      setAllocationAmount('');
      await refetchInvoices();
      await refetchAllocations();
    } catch (err: any) {
      const message = Array.isArray(err?.message)
        ? err.message.join(', ')
        : err?.message || 'Failed to create allocation';
      setNotice({ type: 'error', message });
    }
  };

  const onCreateCreditNote = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);

    if (!creditInvoiceId || !creditAmount || !creditReason.trim()) {
      setNotice({
        type: 'error',
        message: 'Invoice, amount and reason are required for credit note',
      });
      return;
    }

    try {
      await createCreditNote({
        invoiceId: creditInvoiceId,
        amount: Number(creditAmount),
        reason: creditReason.trim(),
      });
      setNotice({
        type: 'success',
        message: 'Credit note applied successfully',
      });
      setCreditAmount('');
      setCreditReason('');
      await refetchInvoices();
      await refetchCreditNotes();
    } catch (err: any) {
      const message = Array.isArray(err?.message)
        ? err.message.join(', ')
        : err?.message || 'Failed to create credit note';
      setNotice({ type: 'error', message });
    }
  };

  return (
    <ProtectedRoute>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-neutral-900">
              Invoices & Aging
            </h1>
            <p className="text-neutral-600 mt-1">
              Post fee invoices, track aging buckets, and queue reports
            </p>
          </div>
          <Link href={financeHomePath}>
            <Button variant="secondary">Back To Finance</Button>
          </Link>
        </div>

        {notice && (
          <div className="mb-4">
            <Alert
              type={notice.type}
              message={notice.message}
              autoClose={false}
              onClose={() => setNotice(null)}
            />
          </div>
        )}

        <Card className="mb-6">
          <CardHeader title="Post Invoice" />
          <CardBody>
            <form
              className="grid grid-cols-1 md:grid-cols-5 gap-3"
              onSubmit={onCreateInvoice}
            >
              <Select
                label="Student"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                options={[
                  { value: '', label: 'Select Student' },
                  ...(students || []).map((s) => ({
                    value: s.id,
                    label: `${s.name} (${s.registrationNo})`,
                  })),
                ]}
              />
              <Select
                label="Component"
                value={componentId}
                onChange={(e) => setComponentId(e.target.value)}
                options={[
                  { value: '', label: 'Select Component' },
                  ...(components || []).map((c) => ({
                    value: c.id,
                    label: `${c.code} - ${c.name}`,
                  })),
                ]}
              />
              <Input
                label="Amount"
                type="number"
                min={1}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
              <Input
                label="Due Date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
              <div className="flex items-end">
                <Button
                  type="submit"
                  isLoading={creatingInvoice}
                  disabled={creatingInvoice}
                  className="w-full"
                >
                  Post Invoice
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
          <Card>
            <CardBody>
              <p className="text-sm text-neutral-600">0-30</p>
              <p className="text-xl font-bold mt-1">
                {aging?.buckets?.b0_30?.toLocaleString() || 0}
              </p>
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <p className="text-sm text-neutral-600">31-60</p>
              <p className="text-xl font-bold mt-1">
                {aging?.buckets?.b31_60?.toLocaleString() || 0}
              </p>
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <p className="text-sm text-neutral-600">61-90</p>
              <p className="text-xl font-bold mt-1">
                {aging?.buckets?.b61_90?.toLocaleString() || 0}
              </p>
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <p className="text-sm text-neutral-600">90+</p>
              <p className="text-xl font-bold mt-1">
                {aging?.buckets?.b90_plus?.toLocaleString() || 0}
              </p>
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <p className="text-sm text-neutral-600">Total Outstanding</p>
              <p className="text-xl font-bold mt-1">
                {aging?.totalOutstanding?.toLocaleString() || 0}
              </p>
            </CardBody>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader title="Allocate Payments" />
            <CardBody>
              <form className="space-y-3" onSubmit={onCreateAllocation}>
                <Select
                  label="Approved Payment"
                  value={allocationPaymentId}
                  onChange={(e) => setAllocationPaymentId(e.target.value)}
                  options={[
                    { value: '', label: 'Select payment' },
                    ...approvedPayments.map((payment: FeePaymentApi) => ({
                      value: payment.id,
                      label: `${payment.id.slice(0, 8)}... | ${payment.amount.toLocaleString()}`,
                    })),
                  ]}
                />
                <Select
                  label="Invoice"
                  value={allocationInvoiceId}
                  onChange={(e) => setAllocationInvoiceId(e.target.value)}
                  options={[
                    { value: '', label: 'Select invoice' },
                    ...invoices.map((invoice: FeeInvoice) => ({
                      value: invoice.id,
                      label: `${invoice.invoiceNo} | Bal: ${Number(invoice.balanceAmount || 0).toLocaleString()}`,
                    })),
                  ]}
                />
                <Input
                  label="Allocated Amount"
                  type="number"
                  min={0.01}
                  value={allocationAmount}
                  onChange={(e) => setAllocationAmount(e.target.value)}
                />
                <Button
                  type="submit"
                  isLoading={creatingAllocation}
                  disabled={creatingAllocation}
                >
                  Create Allocation
                </Button>
              </form>

              <div className="mt-4 space-y-2">
                {(allocations || []).slice(0, 5).map((allocation) => (
                  <div
                    key={allocation.id}
                    className="rounded-lg border border-neutral-200 p-3 text-sm"
                  >
                    <p className="font-semibold text-neutral-900">
                      {allocation.invoice?.invoiceNo || 'Invoice'}
                    </p>
                    <p className="text-neutral-700">
                      Amount:{' '}
                      {Number(allocation.allocatedAmount || 0).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Apply Credit Notes" />
            <CardBody>
              <form className="space-y-3" onSubmit={onCreateCreditNote}>
                <Select
                  label="Invoice"
                  value={creditInvoiceId}
                  onChange={(e) => setCreditInvoiceId(e.target.value)}
                  options={[
                    { value: '', label: 'Select invoice' },
                    ...invoices.map((invoice: FeeInvoice) => ({
                      value: invoice.id,
                      label: `${invoice.invoiceNo} | Bal: ${Number(invoice.balanceAmount || 0).toLocaleString()}`,
                    })),
                  ]}
                />
                <Input
                  label="Credit Amount"
                  type="number"
                  min={0.01}
                  value={creditAmount}
                  onChange={(e) => setCreditAmount(e.target.value)}
                />
                <Input
                  label="Reason"
                  value={creditReason}
                  onChange={(e) => setCreditReason(e.target.value)}
                />
                <Button
                  type="submit"
                  isLoading={creatingCreditNote}
                  disabled={creatingCreditNote}
                >
                  Apply Credit Note
                </Button>
              </form>

              <div className="mt-4 space-y-2">
                {(creditNotes || []).slice(0, 5).map((note) => (
                  <div
                    key={note.id}
                    className="rounded-lg border border-neutral-200 p-3 text-sm"
                  >
                    <p className="font-semibold text-neutral-900">
                      {note.invoice?.invoiceNo || 'Invoice'}
                    </p>
                    <p className="text-neutral-700">
                      Amount: {Number(note.amount || 0).toLocaleString()}
                    </p>
                    <p className="text-neutral-600">{note.reason}</p>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Invoices"
              subtitle={`${invoices.length} records`}
            />
            <CardBody>
              {invoices.length === 0 ? (
                <p className="text-neutral-600">No invoices posted yet.</p>
              ) : (
                <div className="space-y-2">
                  {invoices.map((invoice: FeeInvoice) => (
                    <div
                      key={invoice.id}
                      className="p-3 border border-neutral-200 rounded-lg"
                    >
                      <div className="flex justify-between text-sm">
                        <p className="font-semibold">{invoice.invoiceNo}</p>
                        <p>{invoice.status}</p>
                      </div>
                      <p className="text-xs text-neutral-600 mt-1">
                        {invoice.studentProfile?.user?.firstName || ''}{' '}
                        {invoice.studentProfile?.user?.lastName || ''} (
                        {invoice.studentProfile?.registrationNo || '-'})
                      </p>
                      <p className="text-xs text-neutral-700 mt-1">
                        Total: {invoice.totalAmount} | Balance:{' '}
                        {invoice.balanceAmount}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Report Jobs"
              subtitle="Asynchronous reporting queue"
            />
            <CardBody>
              <div className="mb-3">
                <Button
                  onClick={onQueueOutstandingReport}
                  isLoading={creatingJob}
                  disabled={creatingJob}
                >
                  Queue Outstanding Report
                </Button>
              </div>
              {mergedJobs.length === 0 ? (
                <p className="text-neutral-600">No report jobs queued.</p>
              ) : (
                <div className="space-y-2">
                  {mergedJobs.map((job) => (
                    <div
                      key={job.id}
                      className="p-3 border border-neutral-200 rounded-lg text-sm flex justify-between"
                    >
                      <span>{job.type}</span>
                      <span>{job.status}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    </ProtectedRoute>
  );
}
