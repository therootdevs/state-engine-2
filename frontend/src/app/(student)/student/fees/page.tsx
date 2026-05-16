'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import apiClient from '@/lib/api';
import { Card } from '@/components/Card';
import { Alert } from '@/components/Alert';
import { Button } from '@/components/Button';
import { useApi } from '@/hooks/useApi';
import { useAuthStore } from '@/store/auth';
import { hasCapabilityAction } from '@/lib/rbac';

interface FeeDemand {
  id: string;
  amount: number;
  status: string;
  dueDate?: string;
}

interface FeePayload {
  data?: FeeDemand[];
}

interface StudentMe {
  id: string;
}

interface FeePayment {
  id: string;
  amount: number;
  paymentMethod?: string;
  paymentDate?: string;
  receiptNo?: string;
  approvalStatus?: 'PENDING' | 'APPROVED' | 'REJECTED';
  approvalRemarks?: string;
}

function formatINR(value: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value || 0);
}

export default function StudentFeesPage() {
  const capabilities = useAuthStore((state) => state.capabilities || []);
  const canFinanceView = hasCapabilityAction(capabilities, 'finance', 'view');
  const canFinanceCreate = hasCapabilityAction(
    capabilities,
    'finance',
    'create',
  );
  const options = { staleTimeMs: 10000, refetchIntervalMs: 15000 };

  const { data: me } = useApi<StudentMe>(
    canFinanceView ? '/students/me' : null,
    options,
  );
  const { data: demandsPayload, refetch: refetchDemands } = useApi<
    FeePayload | FeeDemand[]
  >(canFinanceView ? '/finance/fee-demands?studentId=me' : null, options);
  const [payments, setPayments] = useState<FeePayment[]>([]);
  const [paymentsError, setPaymentsError] = useState<string | null>(null);

  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('ONLINE');
  const [transactionId, setTransactionId] = useState('');
  const [remarks, setRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const demands = useMemo(
    () =>
      Array.isArray(demandsPayload)
        ? demandsPayload
        : Array.isArray(demandsPayload?.data)
          ? demandsPayload.data
          : [],
    [demandsPayload],
  );
  const fetchPayments = async () => {
    if (!canFinanceView) {
      setPayments([]);
      setPaymentsError(null);
      return;
    }

    const endpoints = [
      me?.id ? `/finance/payments/student/${me.id}` : null,
      '/finance/payments/student/me',
    ].filter(Boolean) as string[];

    let lastError: any;
    for (const endpoint of endpoints) {
      try {
        const response = await apiClient.get<
          { data?: FeePayment[] } | FeePayment[]
        >(endpoint);
        const payload = response.data as any;
        const list = Array.isArray(payload)
          ? payload
          : Array.isArray(payload?.data)
            ? payload.data
            : [];
        setPayments(list);
        setPaymentsError(null);
        return;
      } catch (error: any) {
        lastError = error;
      }
    }

    setPayments([]);
    setPaymentsError(lastError?.message || 'Unable to load payment history.');
  };

  useEffect(() => {
    fetchPayments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canFinanceView, me?.id]);

  const summary = useMemo(() => {
    const totalAmount = demands.reduce(
      (sum, row) => sum + Number(row.amount || 0),
      0,
    );
    const pendingAmount = demands
      .filter((row) =>
        ['PENDING', 'PARTIAL', 'OVERDUE'].includes(
          String(row.status || '').toUpperCase(),
        ),
      )
      .reduce((sum, row) => sum + Number(row.amount || 0), 0);

    return { totalAmount, pendingAmount };
  }, [demands]);

  const createPayment = async () => {
    if (!canFinanceCreate) {
      setNotice({
        type: 'error',
        message: 'Payment action is restricted by your role permissions.',
      });
      return;
    }

    const amount = Number(paymentAmount || 0);
    if (!me?.id || !Number.isFinite(amount) || amount <= 0) {
      setNotice({ type: 'error', message: 'Enter a valid payment amount.' });
      return;
    }

    try {
      setSubmitting(true);
      setNotice(null);
      await apiClient.post('/finance/fee-payments', {
        studentId: me.id,
        amount,
        paymentMethod,
        transactionId: transactionId || undefined,
        remarks: remarks || undefined,
      });

      setPaymentAmount('');
      setTransactionId('');
      setRemarks('');
      setNotice({
        type: 'success',
        message:
          'Payment submitted successfully. It is pending admin approval.',
      });
      await Promise.all([refetchDemands(), fetchPayments()]);
    } catch (err: any) {
      setNotice({
        type: 'error',
        message: err?.message || 'Failed to record payment.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      {!canFinanceView ? (
        <Alert
          type="error"
          message="Fee access is restricted by your role permissions."
          autoClose={false}
        />
      ) : null}
      {notice ? (
        <Alert
          type={notice.type}
          message={notice.message}
          autoClose={false}
          onClose={() => setNotice(null)}
        />
      ) : null}

      <Card>
        <h2 className="text-xl font-bold text-slate-900">My Fees</h2>
        <p className="mt-1 text-sm text-slate-600">
          View demands, payment history, and submit fee payments.
        </p>
      </Card>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Card>
          <p className="text-sm text-slate-600">Total Amount</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {formatINR(summary.totalAmount)}
          </p>
        </Card>
        <Card>
          <p className="text-sm text-slate-600">Pending Amount</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {formatINR(summary.pendingAmount)}
          </p>
        </Card>
      </div>

      <Card>
        <h3 className="text-lg font-semibold text-slate-900">Record Payment</h3>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-4">
          <input
            value={paymentAmount}
            onChange={(e) => setPaymentAmount(e.target.value)}
            type="number"
            min="0"
            step="0.01"
            placeholder="Amount"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            disabled={!canFinanceCreate}
          />
          <select
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            disabled={!canFinanceCreate}
          >
            <option value="ONLINE">ONLINE</option>
            <option value="UPI">UPI</option>
            <option value="BANK_TRANSFER">BANK_TRANSFER</option>
            <option value="CARD">CARD</option>
            <option value="CASH">CASH</option>
          </select>
          <input
            value={transactionId}
            onChange={(e) => setTransactionId(e.target.value)}
            placeholder="Transaction ID"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            disabled={!canFinanceCreate}
          />
          <input
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="Remarks"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            disabled={!canFinanceCreate}
          />
        </div>
        <div className="mt-3">
          <Button
            variant="secondary"
            onClick={createPayment}
            isLoading={submitting}
            disabled={!canFinanceCreate}
          >
            Submit Payment
          </Button>
        </div>
      </Card>

      <Card>
        <h3 className="text-lg font-semibold text-slate-900">Fee Demands</h3>
        <div className="mt-3 space-y-2">
          {demands.slice(0, 12).map((demand) => (
            <div
              key={demand.id}
              className="rounded-lg border border-slate-200 bg-white p-3"
            >
              <p className="text-sm font-semibold text-slate-900">
                {formatINR(Number(demand.amount || 0))}
              </p>
              <p className="text-xs text-slate-600">
                {demand.status} •{' '}
                {demand.dueDate
                  ? new Date(demand.dueDate).toLocaleDateString()
                  : 'No due date'}
              </p>
            </div>
          ))}
          {demands.length === 0 ? (
            <p className="text-sm text-slate-500">No fee demands available.</p>
          ) : null}
        </div>
      </Card>

      <Card>
        <h3 className="text-lg font-semibold text-slate-900">
          Payment History
        </h3>
        {paymentsError ? (
          <p className="mt-2 text-sm text-rose-700">{paymentsError}</p>
        ) : null}
        <div className="mt-3 space-y-2">
          {payments.slice(0, 12).map((payment) => (
            <div
              key={payment.id}
              className="rounded-lg border border-slate-200 bg-white p-3"
            >
              <p className="text-sm font-semibold text-slate-900">
                {formatINR(Number(payment.amount || 0))} •{' '}
                {payment.paymentMethod || '-'}
              </p>
              <p className="text-xs text-slate-600">
                {payment.paymentDate
                  ? new Date(payment.paymentDate).toLocaleString()
                  : '-'}{' '}
                {payment.receiptNo ? `• Receipt ${payment.receiptNo}` : ''}
              </p>
              <p className="mt-1 text-xs font-semibold text-slate-700">
                Status: {payment.approvalStatus || 'PENDING'}
              </p>
              {payment.approvalRemarks ? (
                <p className="text-xs text-slate-500">
                  Remark: {payment.approvalRemarks}
                </p>
              ) : null}
              <div className="mt-2 flex flex-wrap gap-2">
                {payment.approvalStatus === 'APPROVED' ? (
                  <Link href={`/student/fees/receipts/${payment.id}`}>
                    <Button size="sm" variant="secondary">
                      View / Download Receipt
                    </Button>
                  </Link>
                ) : (
                  <Button size="sm" variant="secondary" disabled>
                    Receipt Available After Approval
                  </Button>
                )}
              </div>
            </div>
          ))}
          {payments.length === 0 ? (
            <p className="text-sm text-slate-500">No payments recorded yet.</p>
          ) : null}
        </div>
      </Card>
    </div>
  );
}

