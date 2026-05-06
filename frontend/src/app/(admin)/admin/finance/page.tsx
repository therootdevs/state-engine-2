'use client';

import { useMemo, useState } from 'react';
import { CreditCard, IndianRupee } from 'lucide-react';
import { useApi } from '@/hooks/useApi';
import { Alert } from '@/components/Alert';
import { Card, MetricCard } from '@/components/Card';
import { Button } from '@/components/Button';
import { extractRows } from '@/utils/apiPayload';
import Link from 'next/link';
import apiClient from '@/lib/api';

interface FeeDemandRow {
  id: string;
  amount: number;
  status: string;
  dueDate?: string;
  description?: string;
}

interface PaymentRow {
  id: string;
  amountPaid?: number;
  amount?: number;
  paymentDate?: string;
  referenceNumber?: string;
  transactionId?: string;
  paymentMethod?: string;
  approvalStatus?: 'PENDING' | 'APPROVED' | 'REJECTED';
  approvalRemarks?: string;
  studentProfile?: {
    registrationNo?: string;
    user?: { firstName?: string; lastName?: string };
  };
}

interface Paged<T> {
  data: T[];
  pagination?: {
    total: number;
  };
}

function formatINR(value: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value || 0);
}

export default function AdminFinancePage() {
  const options = { staleTimeMs: 1000, refetchIntervalMs: 5000 };
  const {
    data: demandData,
    loading,
    error,
  } = useApi<Paged<FeeDemandRow> | FeeDemandRow[]>(
    '/finance/fee-demands?take=30&skip=0',
    options,
  );
  const { data: pendingPaymentData, refetch: refetchPending } = useApi<
    Paged<PaymentRow> | PaymentRow[]
  >('/finance/payments?approvalStatus=PENDING&take=30&skip=0', options);
  const { data: approvedPaymentData, refetch: refetchApproved } = useApi<
    Paged<PaymentRow> | PaymentRow[]
  >('/finance/payments?approvalStatus=APPROVED&take=100&skip=0', options);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [reviewingId, setReviewingId] = useState<string | null>(null);

  const demands = extractRows<FeeDemandRow>(demandData);
  const pendingPayments = extractRows<PaymentRow>(pendingPaymentData);
  const approvedPayments = extractRows<PaymentRow>(approvedPaymentData);

  const postPaymentReview = async (
    paymentId: string,
    action: 'approve' | 'reject',
    payload: { transactionId?: string; approvalRemarks: string },
  ) => {
    const endpoints = [
      `/finance/payments/${paymentId}/${action}`,
      `/finance/fee-payments/${paymentId}/${action}`,
    ];

    let lastError: unknown;
    for (const endpoint of endpoints) {
      try {
        await apiClient.post(endpoint, payload);
        return;
      } catch (error: any) {
        const statusCode = Number(
          error?.statusCode || error?.response?.status || 0,
        );
        if (statusCode !== 404) {
          throw error;
        }
        lastError = error;
      }
    }

    throw lastError || new Error('Payment review endpoint was not found.');
  };

  const summary = useMemo(() => {
    const pendingAmount = demands
      .filter((row) =>
        ['PENDING', 'PARTIAL', 'OVERDUE'].includes(
          String(row.status || '').toUpperCase(),
        ),
      )
      .reduce((sum, row) => sum + Number(row.amount || 0), 0);

    const paidAmount = approvedPayments.reduce(
      (sum, row) => sum + Number(row.amountPaid || row.amount || 0),
      0,
    );

    const overdueCount = demands.filter(
      (row) => String(row.status || '').toUpperCase() === 'OVERDUE',
    ).length;

    return {
      pendingAmount,
      paidAmount,
      overdueCount,
    };
  }, [demands, approvedPayments]);

  const reviewPayment = async (
    paymentId: string,
    action: 'approve' | 'reject',
    transactionId?: string,
  ) => {
    try {
      setReviewingId(paymentId);
      setActionNotice(null);
      await postPaymentReview(paymentId, action, {
        transactionId: transactionId || undefined,
        approvalRemarks:
          action === 'approve'
            ? 'Approved via finance panel'
            : 'Rejected via finance panel',
      });
      await Promise.all([refetchPending(), refetchApproved()]);
      setActionNotice(
        action === 'approve'
          ? 'Payment approved successfully.'
          : 'Payment rejected successfully.',
      );
    } catch (err: any) {
      setActionNotice(err?.message || 'Payment review failed.');
    } finally {
      setReviewingId(null);
    }
  };

  return (
    <div className="space-y-5">
      {error ? (
        <Alert
          type="error"
          title="Finance Load Failed"
          message={error.message}
          autoClose={false}
        />
      ) : null}
      {actionNotice ? (
        <Alert
          type="success"
          title="Payment Review"
          message={actionNotice}
          autoClose={false}
          onClose={() => setActionNotice(null)}
        />
      ) : null}

      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <MetricCard
          title="Pending Dues"
          value={loading ? '...' : formatINR(summary.pendingAmount)}
          subtitle="From fee demands"
          icon={IndianRupee}
          tone="warning"
        />
        <MetricCard
          title="Recorded Payments"
          value={loading ? '...' : formatINR(summary.paidAmount)}
          subtitle="From payments ledger"
          icon={CreditCard}
          tone="success"
        />
        <MetricCard
          title="Overdue Demands"
          value={loading ? '...' : summary.overdueCount}
          subtitle="Immediate action items"
          icon={CreditCard}
          tone="danger"
        />
      </section>

      <Card>
        <h2 className="text-lg font-semibold text-slate-900">
          Pending Payment Approvals
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Approve or reject student payment submissions by transaction ID.
        </p>

        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Transaction ID</th>
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {(loading ? [] : pendingPayments.slice(0, 10)).map((row) => (
                <tr key={row.id}>
                  <td className="px-4 py-3 text-slate-700">
                    {`${row.studentProfile?.user?.firstName || ''} ${row.studentProfile?.user?.lastName || ''}`.trim() ||
                      row.studentProfile?.registrationNo ||
                      'Student'}
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {formatINR(Number(row.amountPaid || row.amount || 0))}
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {row.transactionId || '-'}
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {row.paymentMethod || '-'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        isLoading={reviewingId === row.id}
                        onClick={() =>
                          reviewPayment(row.id, 'approve', row.transactionId)
                        }
                      >
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        isLoading={reviewingId === row.id}
                        onClick={() =>
                          reviewPayment(row.id, 'reject', row.transactionId)
                        }
                      >
                        Reject
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && pendingPayments.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-5 text-slate-500">
                    No pending payments requiring approval.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </Card>

      <Card>
        <div className="mb-4 flex flex-wrap gap-2">
          <Link
            href="/admin/finance/new-fee"
            className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-700"
          >
            Create Fee Demand
          </Link>
          <Link
            href="/admin/finance/invoices"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Invoices
          </Link>
          <Link
            href="/admin/finance/components"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Fee Components
          </Link>
          <Link
            href="/admin/finance/receipts"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Receipts
          </Link>
          <Link
            href="/admin/finance/ledger"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Ledger
          </Link>
          <Link
            href="/admin/finance/defaulters"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Defaulters
          </Link>
          <Link
            href="/admin/finance/operations"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Finance Ops
          </Link>
        </div>

        <h2 className="text-lg font-semibold text-slate-900">
          Recent Fee Demands
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Live data from /finance/fee-demands
        </p>

        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Due Date</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {(loading ? [] : demands.slice(0, 12)).map((row) => (
                <tr key={row.id}>
                  <td className="px-4 py-3 text-slate-700">
                    {row.description || 'Fee demand'}
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {formatINR(row.amount || 0)}
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {row.dueDate
                      ? new Date(row.dueDate).toLocaleDateString()
                      : '-'}
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700">
                      {String(row.status || '-').toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))}
              {!loading && demands.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-5 text-slate-500">
                    No fee demands available.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
