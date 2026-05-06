'use client';

import { FormEvent, useMemo, useState } from 'react';
import { Alert, ToastManager } from '@/components/Alert';
import { Button } from '@/components/Button';
import { Card, MetricCard } from '@/components/Card';
import { Input, TextArea } from '@/components/Input';
import apiClient from '@/lib/api';
import { useApi } from '@/hooks/useApi';
import { Banknote, FileDown, Landmark, RefreshCw } from 'lucide-react';
import { safeJsonParse } from '@/utils/json';

export default function FinanceOperationsPage() {
  const [loadingKey, setLoadingKey] = useState<string | null>(null);
  const [result, setResult] = useState<any>(null);

  const jobsApi = useApi<any>('/finance/reports/jobs');
  const dayBookApi = useApi<any>('/finance/day-book');

  const [scholarship, setScholarship] = useState({ studentId: '', schemeType: 'EBC', amount: '', remarks: '' });
  const [waiver, setWaiver] = useState({ studentId: '', invoiceId: '', requestedAmount: '', reason: '', documentUrl: '' });
  const [waiverReview, setWaiverReview] = useState({ waiverId: '', status: 'APPROVED', approverLevel: '' });
  const [allocation, setAllocation] = useState({ paymentId: '', invoiceId: '', installmentNumber: '', allocatedAmount: '' });
  const [cheque, setCheque] = useState({ paymentId: '', reason: '', penaltyAmount: '' });
  const [gateway, setGateway] = useState({ gateway: 'RAZORPAY', transactionId: '', status: 'SUCCESS', payloadJson: '{"source":"webhook"}' });
  const [refund, setRefund] = useState({ studentId: '', paymentId: '', amount: '', reasonType: 'WITHDRAWAL' });
  const [bulk, setBulk] = useState({ sectionId: '', departmentId: '', studyYear: 'FIRST', semesterId: '', amount: '', dueDate: '', description: '' });
  const [fyClose, setFyClose] = useState({ financialYear: '2026-2027' });
  const [receiptSeq, setReceiptSeq] = useState({ financialYear: '2026-2027', prefix: 'RCP', suffix: '', nextNumber: '1' });
  const [demandLetter, setDemandLetter] = useState({ studentId: '' });
  const [dayBook, setDayBook] = useState({ date: '', format: 'xlsx' });
  const [bankImport, setBankImport] = useState({ rowsJson: '[{"statementDate":"2026-05-01","amount":1500,"transactionRef":"TXN-DEMO-1"}]' });

  const run = async (key: string, task: () => Promise<any>, okMessage: string, refresh = false) => {
    setLoadingKey(key);
    try {
      const res = await task();
      setResult(res?.data?.data ?? res?.data ?? null);
      ToastManager.notify({ type: 'success', title: 'Success', message: okMessage });
      if (refresh) await Promise.all([jobsApi.refetch(), dayBookApi.refetch()]);
    } catch (err: any) {
      ToastManager.notify({ type: 'error', title: 'Failed', message: err?.message || 'Operation failed' });
    } finally {
      setLoadingKey(null);
    }
  };

  const reportJobs = useMemo(() => (Array.isArray(jobsApi.data?.data) ? jobsApi.data.data : Array.isArray(jobsApi.data) ? jobsApi.data : []), [jobsApi.data]);
  const dayBookSummary = useMemo(() => dayBookApi.data?.data || dayBookApi.data || {}, [dayBookApi.data]);

  return (
    <div className="space-y-5">
      {(jobsApi.error || dayBookApi.error) ? (
        <Alert type="error" title="Finance Ops Load Failed" message={jobsApi.error?.message || dayBookApi.error?.message || 'Unable to load finance operations data'} autoClose={false} />
      ) : null}

      <section className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <MetricCard title="Report Jobs" value={reportJobs.length} subtitle="Generated finance jobs" icon={FileDown} tone="neutral" />
        <MetricCard title="Day Book Entries" value={Number(dayBookSummary?.totalCount || 0)} subtitle="Current query snapshot" icon={Banknote} tone="success" />
        <MetricCard title="Total Collection" value={new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(dayBookSummary?.totalCollected || 0))} subtitle="From day-book API" icon={Landmark} tone="warning" />
        <MetricCard title="Quick Refresh" value="Live" subtitle="Ops + reconciliation" icon={RefreshCw} tone="danger" />
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card>
          <h2 className="text-lg font-semibold text-slate-900">Scholarship and Waiver</h2>
          <form className="mt-4 space-y-2" onSubmit={(e: FormEvent) => {
            e.preventDefault();
            run('scholarship', () => apiClient.post('/finance/scholarships/disburse', {
              studentId: scholarship.studentId,
              schemeType: scholarship.schemeType,
              amount: Number(scholarship.amount || 0),
              remarks: scholarship.remarks || undefined,
            }), 'Scholarship disbursed.', true);
          }}>
            <Input label="Student ID" value={scholarship.studentId} onChange={(e) => setScholarship((p) => ({ ...p, studentId: e.target.value }))} required />
            <Input label="Scheme Type" value={scholarship.schemeType} onChange={(e) => setScholarship((p) => ({ ...p, schemeType: e.target.value }))} required />
            <Input label="Amount" type="number" value={scholarship.amount} onChange={(e) => setScholarship((p) => ({ ...p, amount: e.target.value }))} required />
            <Input label="Remarks" value={scholarship.remarks} onChange={(e) => setScholarship((p) => ({ ...p, remarks: e.target.value }))} />
            <Button type="submit" isLoading={loadingKey === 'scholarship'}>Disburse Scholarship</Button>
          </form>

          <form className="mt-4 border-t border-slate-200 pt-4 space-y-2" onSubmit={(e) => {
            e.preventDefault();
            run('waiver', () => apiClient.post('/finance/waivers', {
              studentId: waiver.studentId,
              invoiceId: waiver.invoiceId || undefined,
              requestedAmount: Number(waiver.requestedAmount || 0),
              reason: waiver.reason,
              documentUrl: waiver.documentUrl || undefined,
            }), 'Waiver request submitted.', true);
          }}>
            <Input label="Student ID" value={waiver.studentId} onChange={(e) => setWaiver((p) => ({ ...p, studentId: e.target.value }))} required />
            <Input label="Invoice ID (optional)" value={waiver.invoiceId} onChange={(e) => setWaiver((p) => ({ ...p, invoiceId: e.target.value }))} />
            <Input label="Requested Amount" type="number" value={waiver.requestedAmount} onChange={(e) => setWaiver((p) => ({ ...p, requestedAmount: e.target.value }))} required />
            <Input label="Reason" value={waiver.reason} onChange={(e) => setWaiver((p) => ({ ...p, reason: e.target.value }))} required />
            <Input label="Document URL" value={waiver.documentUrl} onChange={(e) => setWaiver((p) => ({ ...p, documentUrl: e.target.value }))} />
            <Button type="submit" isLoading={loadingKey === 'waiver'}>Create Waiver</Button>
          </form>

          <form className="mt-4 border-t border-slate-200 pt-4 space-y-2" onSubmit={(e) => {
            e.preventDefault();
            run('waiverReview', () => apiClient.post(`/finance/waivers/${waiverReview.waiverId}/review`, {
              status: waiverReview.status,
              approverLevel: waiverReview.approverLevel || undefined,
            }), 'Waiver review submitted.', true);
          }}>
            <Input label="Waiver ID" value={waiverReview.waiverId} onChange={(e) => setWaiverReview((p) => ({ ...p, waiverId: e.target.value }))} required />
            <label className="block text-sm font-medium text-slate-700">Review Status
              <select className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" value={waiverReview.status} onChange={(e) => setWaiverReview((p) => ({ ...p, status: e.target.value }))}>
                <option value="APPROVED">APPROVED</option>
                <option value="REJECTED">REJECTED</option>
              </select>
            </label>
            <Input label="Approver Level" value={waiverReview.approverLevel} onChange={(e) => setWaiverReview((p) => ({ ...p, approverLevel: e.target.value }))} />
            <Button type="submit" isLoading={loadingKey === 'waiverReview'}>Review Waiver</Button>
          </form>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-slate-900">Payment Corrections</h2>
          <form className="mt-4 space-y-2" onSubmit={(e) => {
            e.preventDefault();
            run('allocation', () => apiClient.post('/finance/allocations/installment', {
              paymentId: allocation.paymentId,
              invoiceId: allocation.invoiceId,
              installmentNumber: Number(allocation.installmentNumber || 0),
              allocatedAmount: Number(allocation.allocatedAmount || 0),
            }), 'Installment allocation created.');
          }}>
            <Input label="Payment ID" value={allocation.paymentId} onChange={(e) => setAllocation((p) => ({ ...p, paymentId: e.target.value }))} required />
            <Input label="Invoice ID" value={allocation.invoiceId} onChange={(e) => setAllocation((p) => ({ ...p, invoiceId: e.target.value }))} required />
            <Input label="Installment Number" type="number" value={allocation.installmentNumber} onChange={(e) => setAllocation((p) => ({ ...p, installmentNumber: e.target.value }))} required />
            <Input label="Allocated Amount" type="number" value={allocation.allocatedAmount} onChange={(e) => setAllocation((p) => ({ ...p, allocatedAmount: e.target.value }))} required />
            <Button type="submit" isLoading={loadingKey === 'allocation'}>Allocate Installment</Button>
          </form>

          <form className="mt-4 border-t border-slate-200 pt-4 space-y-2" onSubmit={(e) => {
            e.preventDefault();
            run('bounce', () => apiClient.post(`/finance/payments/${cheque.paymentId}/cheque-bounce`, {
              reason: cheque.reason,
              penaltyAmount: cheque.penaltyAmount ? Number(cheque.penaltyAmount) : undefined,
            }), 'Cheque bounce processed.');
          }}>
            <Input label="Payment ID" value={cheque.paymentId} onChange={(e) => setCheque((p) => ({ ...p, paymentId: e.target.value }))} required />
            <Input label="Bounce Reason" value={cheque.reason} onChange={(e) => setCheque((p) => ({ ...p, reason: e.target.value }))} required />
            <Input label="Penalty Amount" type="number" value={cheque.penaltyAmount} onChange={(e) => setCheque((p) => ({ ...p, penaltyAmount: e.target.value }))} />
            <Button type="submit" isLoading={loadingKey === 'bounce'}>Handle Bounce</Button>
          </form>

          <form className="mt-4 border-t border-slate-200 pt-4 space-y-2" onSubmit={(e) => {
            e.preventDefault();
            run('refund', () => apiClient.post('/finance/refunds', {
              studentId: refund.studentId,
              paymentId: refund.paymentId || undefined,
              amount: Number(refund.amount || 0),
              reasonType: refund.reasonType,
            }), 'Refund created.');
          }}>
            <Input label="Student ID" value={refund.studentId} onChange={(e) => setRefund((p) => ({ ...p, studentId: e.target.value }))} required />
            <Input label="Payment ID (optional)" value={refund.paymentId} onChange={(e) => setRefund((p) => ({ ...p, paymentId: e.target.value }))} />
            <Input label="Amount" type="number" value={refund.amount} onChange={(e) => setRefund((p) => ({ ...p, amount: e.target.value }))} required />
            <Input label="Reason Type" value={refund.reasonType} onChange={(e) => setRefund((p) => ({ ...p, reasonType: e.target.value }))} required />
            <Button type="submit" isLoading={loadingKey === 'refund'}>Create Refund</Button>
          </form>
        </Card>
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card>
          <h2 className="text-lg font-semibold text-slate-900">Bulk Demand And Financial Year</h2>
          <form className="mt-4 space-y-2" onSubmit={(e) => {
            e.preventDefault();
            run('bulk', () => apiClient.post('/finance/fee-demands/bulk', {
              sectionId: bulk.sectionId || undefined,
              departmentId: bulk.departmentId || undefined,
              studyYear: bulk.studyYear || undefined,
              semesterId: bulk.semesterId || undefined,
              amount: Number(bulk.amount || 0),
              dueDate: bulk.dueDate,
              description: bulk.description || undefined,
            }), 'Bulk fee demand created.');
          }}>
            <Input label="Section ID" value={bulk.sectionId} onChange={(e) => setBulk((p) => ({ ...p, sectionId: e.target.value }))} />
            <Input label="Department ID" value={bulk.departmentId} onChange={(e) => setBulk((p) => ({ ...p, departmentId: e.target.value }))} />
            <label className="block text-sm font-medium text-slate-700">Study Year
              <select className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" value={bulk.studyYear} onChange={(e) => setBulk((p) => ({ ...p, studyYear: e.target.value }))}>
                <option value="FIRST">FIRST</option><option value="SECOND">SECOND</option><option value="THIRD">THIRD</option><option value="FINAL">FINAL</option>
              </select>
            </label>
            <Input label="Semester ID" value={bulk.semesterId} onChange={(e) => setBulk((p) => ({ ...p, semesterId: e.target.value }))} />
            <Input label="Amount" type="number" value={bulk.amount} onChange={(e) => setBulk((p) => ({ ...p, amount: e.target.value }))} required />
            <Input label="Due Date" type="date" value={bulk.dueDate} onChange={(e) => setBulk((p) => ({ ...p, dueDate: e.target.value }))} required />
            <Input label="Description" value={bulk.description} onChange={(e) => setBulk((p) => ({ ...p, description: e.target.value }))} />
            <Button type="submit" isLoading={loadingKey === 'bulk'}>Create Bulk Demands</Button>
          </form>

          <form className="mt-4 border-t border-slate-200 pt-4 space-y-2" onSubmit={(e) => {
            e.preventDefault();
            run('fyClose', () => apiClient.post('/finance/financial-year/close', fyClose), 'Financial year close posted.');
          }}>
            <Input label="Financial Year" value={fyClose.financialYear} onChange={(e) => setFyClose({ financialYear: e.target.value })} required />
            <Button type="submit" isLoading={loadingKey === 'fyClose'}>Close Financial Year</Button>
          </form>

          <form className="mt-4 border-t border-slate-200 pt-4 space-y-2" onSubmit={(e) => {
            e.preventDefault();
            run('receiptSeq', () => apiClient.put('/finance/receipt-sequence', {
              financialYear: receiptSeq.financialYear,
              prefix: receiptSeq.prefix || undefined,
              suffix: receiptSeq.suffix || undefined,
              nextNumber: receiptSeq.nextNumber ? Number(receiptSeq.nextNumber) : undefined,
            }), 'Receipt sequence configured.');
          }}>
            <Input label="Financial Year" value={receiptSeq.financialYear} onChange={(e) => setReceiptSeq((p) => ({ ...p, financialYear: e.target.value }))} required />
            <Input label="Prefix" value={receiptSeq.prefix} onChange={(e) => setReceiptSeq((p) => ({ ...p, prefix: e.target.value }))} />
            <Input label="Suffix" value={receiptSeq.suffix} onChange={(e) => setReceiptSeq((p) => ({ ...p, suffix: e.target.value }))} />
            <Input label="Next Number" type="number" value={receiptSeq.nextNumber} onChange={(e) => setReceiptSeq((p) => ({ ...p, nextNumber: e.target.value }))} />
            <Button type="submit" isLoading={loadingKey === 'receiptSeq'}>Save Receipt Sequence</Button>
          </form>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-slate-900">Gateway, Statements, Day-Book</h2>
          <form className="mt-4 space-y-2" onSubmit={(e) => {
            e.preventDefault();
            const parsed = gateway.payloadJson ? safeJsonParse(gateway.payloadJson) : { ok: true as const, value: undefined };
            if (!parsed.ok) {
              ToastManager.notify({ type: 'error', title: 'Invalid JSON', message: `Gateway payload JSON is invalid: ${parsed.error}` });
              return;
            }
            run('gateway', () => apiClient.post('/finance/gateway/callback', {
              gateway: gateway.gateway,
              transactionId: gateway.transactionId,
              status: gateway.status,
              payload: parsed.value,
            }), 'Gateway callback processed.');
          }}>
            <Input label="Gateway" value={gateway.gateway} onChange={(e) => setGateway((p) => ({ ...p, gateway: e.target.value }))} required />
            <Input label="Transaction ID" value={gateway.transactionId} onChange={(e) => setGateway((p) => ({ ...p, transactionId: e.target.value }))} required />
            <Input label="Status" value={gateway.status} onChange={(e) => setGateway((p) => ({ ...p, status: e.target.value }))} required />
            <TextArea label="Payload JSON" rows={3} value={gateway.payloadJson} onChange={(e) => setGateway((p) => ({ ...p, payloadJson: e.target.value }))} />
            <Button type="submit" isLoading={loadingKey === 'gateway'}>Post Callback</Button>
          </form>

          <form className="mt-4 border-t border-slate-200 pt-4 space-y-2" onSubmit={(e) => {
            e.preventDefault();
            const parsed = safeJsonParse(bankImport.rowsJson);
            if (!parsed.ok) {
              ToastManager.notify({ type: 'error', title: 'Invalid JSON', message: `Bank statement JSON is invalid: ${parsed.error}` });
              return;
            }
            run('bankImport', () => apiClient.post('/finance/bank-reconciliation/import', {
              rows: parsed.value,
            }), 'Bank statement imported.');
          }}>
            <TextArea label="Bank Statement Rows JSON" rows={4} value={bankImport.rowsJson} onChange={(e) => setBankImport({ rowsJson: e.target.value })} />
            <div className="flex gap-2">
              <Button type="submit" isLoading={loadingKey === 'bankImport'}>Import Statement</Button>
              <Button type="button" variant="secondary" isLoading={loadingKey === 'bankMatch'} onClick={() => run('bankMatch', () => apiClient.post('/finance/bank-reconciliation/match', {}), 'Bank reconciliation executed.', true)}>Run Match</Button>
            </div>
          </form>

          <form className="mt-4 border-t border-slate-200 pt-4 space-y-2" onSubmit={(e) => {
            e.preventDefault();
            const q = dayBook.date ? `?date=${dayBook.date}` : '';
            run('dayBook', () => apiClient.get(`/finance/day-book${q}`), 'Day-book loaded.', true);
          }}>
            <Input label="Day-book Date" type="date" value={dayBook.date} onChange={(e) => setDayBook((p) => ({ ...p, date: e.target.value }))} />
            <label className="block text-sm font-medium text-slate-700">Export Format
              <select className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" value={dayBook.format} onChange={(e) => setDayBook((p) => ({ ...p, format: e.target.value }))}>
                <option value="xlsx">xlsx</option>
                <option value="pdf">pdf</option>
              </select>
            </label>
            <div className="flex gap-2">
              <Button type="submit" isLoading={loadingKey === 'dayBook'}>Fetch Day-book</Button>
              <Button type="button" variant="secondary" isLoading={loadingKey === 'dayBookExport'} onClick={() => {
                const qp = new URLSearchParams();
                if (dayBook.date) qp.set('date', dayBook.date);
                qp.set('format', dayBook.format);
                run('dayBookExport', () => apiClient.get(`/finance/day-book/export?${qp.toString()}`), 'Day-book export generated.');
              }}>Export Day-book</Button>
            </div>
          </form>

          <form className="mt-4 border-t border-slate-200 pt-4 space-y-2" onSubmit={(e) => {
            e.preventDefault();
            run('demandLetter', () => apiClient.get(`/finance/demand-letter/student/${demandLetter.studentId}`), 'Demand letter generated.');
          }}>
            <Input label="Student ID" value={demandLetter.studentId} onChange={(e) => setDemandLetter({ studentId: e.target.value })} required />
            <Button type="submit" isLoading={loadingKey === 'demandLetter'}>Generate Demand Letter</Button>
          </form>
        </Card>
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card>
          <h2 className="text-lg font-semibold text-slate-900">Report Jobs Snapshot</h2>
          <pre className="mt-3 max-h-80 overflow-auto rounded-lg bg-slate-50 p-3 text-xs text-slate-700">{JSON.stringify(reportJobs, null, 2)}</pre>
        </Card>
        <Card>
          <h2 className="text-lg font-semibold text-slate-900">Operation Response</h2>
          <pre className="mt-3 max-h-80 overflow-auto rounded-lg bg-slate-50 p-3 text-xs text-slate-700">{JSON.stringify(result, null, 2)}</pre>
        </Card>
      </section>
    </div>
  );
}
