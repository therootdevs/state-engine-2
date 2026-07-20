'use client';

import { FormEvent, useMemo, useState } from 'react';
import { Alert, ToastManager } from '@/components/Alert';
import { Button } from '@/components/Button';
import { Card, MetricCard } from '@/components/Card';
import { Input, TextArea } from '@/components/Input';
import { useApi } from '@/hooks/useApi';
import apiClient from '@/lib/api';
import { ClipboardList, ListChecks, Percent, Trophy } from 'lucide-react';
import { safeJsonParse } from '@/utils/json';

interface SeatMatrixRow {
  id: string;
  branchId: string;
  departmentId?: string;
  admissionRoute: string;
  academicSessionId: string;
  totalSeats: number;
  filledSeats: number;
}

interface ApplicationRow {
  id: string;
  applicantName: string;
  status: string;
  meritRank?: number;
}

interface FunnelStats {
  enquiry?: number;
  offered?: number;
  admitted?: number;
  conversionRate?: number;
}

export default function AdminAdmissionsAdvancedPage() {
  const [loadingKey, setLoadingKey] = useState<string | null>(null);
  const [result, setResult] = useState<any>(null);

  const seatMatrixApi = useApi<SeatMatrixRow[]>('/admissions/seat-matrix');
  const applicationsApi = useApi<ApplicationRow[]>('/admissions/applications');
  const funnelApi = useApi<FunnelStats>('/admissions/dashboard/funnel', {
    staleTimeMs: 5000,
    refetchIntervalMs: 10000,
  });

  const seatRows = useMemo(
    () => seatMatrixApi.data || [],
    [seatMatrixApi.data],
  );
  const appRows = useMemo(
    () => applicationsApi.data || [],
    [applicationsApi.data],
  );
  const funnel = funnelApi.data || {};

  const [seatForm, setSeatForm] = useState({
    branchId: '',
    departmentId: '',
    admissionRoute: 'FIRST_YEAR',
    academicSessionId: '',
    totalSeats: '',
  });
  const [roundForm, setRoundForm] = useState({
    academicSessionId: '',
    name: 'Round 1',
    roundNumber: '1',
  });
  const [meritForm, setMeritForm] = useState({
    academicSessionId: '',
    branchId: '',
    departmentId: '',
    admissionRoute: '',
  });
  const [allotmentForm, setAllotmentForm] = useState({
    counsellingRoundId: '',
  });
  const [releaseForm, setReleaseForm] = useState({
    seatAllotmentId: '',
  });
  const [offerForm, setOfferForm] = useState({
    applicationId: '',
    remark: '',
  });
  const [paymentForm, setPaymentForm] = useState({
    applicationId: '',
    amount: '',
    transactionRef: '',
    remarks: '',
  });
  const [withdrawForm, setWithdrawForm] = useState({
    applicationId: '',
    reason: '',
    triggerRefund: false,
  });
  const [importForm, setImportForm] = useState({
    sourceFormat: 'CSV',
    applicationsJson: '[]',
  });

  const run = async (
    key: string,
    task: () => Promise<any>,
    message: string,
    refresh = true,
  ) => {
    setLoadingKey(key);
    try {
      const response = await task();
      setResult(response?.data?.data || response?.data || null);
      if (refresh) {
        await Promise.all([
          seatMatrixApi.refetch(),
          applicationsApi.refetch(),
          funnelApi.refetch(),
        ]);
      }
      ToastManager.notify({ type: 'success', title: 'Success', message });
    } catch (err: any) {
      ToastManager.notify({
        type: 'error',
        title: 'Failed',
        message: err?.message || 'Operation failed',
      });
    } finally {
      setLoadingKey(null);
    }
  };

  return (
    <div className="space-y-5">
      {seatMatrixApi.error || applicationsApi.error || funnelApi.error ? (
        <Alert
          type="error"
          title="Admissions Advanced Load Failed"
          message={
            seatMatrixApi.error?.message ||
            applicationsApi.error?.message ||
            funnelApi.error?.message ||
            'Unable to load data'
          }
          autoClose={false}
        />
      ) : null}

      <section className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <MetricCard
          title="Enquiry"
          value={Number(funnel.enquiry || 0)}
          subtitle="Pipeline top"
          icon={ClipboardList}
          tone="neutral"
        />
        <MetricCard
          title="Offered"
          value={Number(funnel.offered || 0)}
          subtitle="Offer-stage candidates"
          icon={Trophy}
          tone="warning"
        />
        <MetricCard
          title="Admitted"
          value={Number(funnel.admitted || 0)}
          subtitle="Converted students"
          icon={ListChecks}
          tone="success"
        />
        <MetricCard
          title="Conversion Rate"
          value={`${Number(funnel.conversionRate || 0).toFixed(2)}%`}
          subtitle="Enquiry to admitted"
          icon={Percent}
          tone="danger"
        />
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card>
          <h2 className="text-lg font-semibold text-slate-900">
            Seat Matrix Upsert
          </h2>
          <form
            className="mt-4 space-y-2"
            onSubmit={(e: FormEvent) => {
              e.preventDefault();
              run(
                'seat',
                () =>
                  apiClient.put('/admissions/seat-matrix', {
                    ...seatForm,
                    totalSeats: Number(seatForm.totalSeats || 0),
                    departmentId: seatForm.departmentId || undefined,
                  }),
                'Seat matrix updated.',
              );
            }}
          >
            <Input
              label="Branch ID"
              value={seatForm.branchId}
              onChange={(e) =>
                setSeatForm((p) => ({ ...p, branchId: e.target.value }))
              }
              required
            />
            <Input
              label="Department ID (optional)"
              value={seatForm.departmentId}
              onChange={(e) =>
                setSeatForm((p) => ({ ...p, departmentId: e.target.value }))
              }
            />
            <label className="block text-sm font-medium text-slate-700">
              Admission Route
              <select
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                value={seatForm.admissionRoute}
                onChange={(e) =>
                  setSeatForm((p) => ({ ...p, admissionRoute: e.target.value }))
                }
              >
                <option value="FIRST_YEAR">FIRST_YEAR</option>
                <option value="DSE">DSE</option>
              </select>
            </label>
            <Input
              label="Academic Session ID"
              value={seatForm.academicSessionId}
              onChange={(e) =>
                setSeatForm((p) => ({
                  ...p,
                  academicSessionId: e.target.value,
                }))
              }
              required
            />
            <Input
              label="Total Seats"
              type="number"
              value={seatForm.totalSeats}
              onChange={(e) =>
                setSeatForm((p) => ({ ...p, totalSeats: e.target.value }))
              }
              required
            />
            <Button type="submit" isLoading={loadingKey === 'seat'}>
              Save Seat Matrix
            </Button>
          </form>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-slate-900">
            Counselling Round
          </h2>
          <form
            className="mt-4 space-y-2"
            onSubmit={(e) => {
              e.preventDefault();
              run(
                'round',
                () =>
                  apiClient.post('/admissions/counselling-rounds', {
                    ...roundForm,
                    roundNumber: Number(roundForm.roundNumber || 1),
                  }),
                'Counselling round created.',
              );
            }}
          >
            <Input
              label="Academic Session ID"
              value={roundForm.academicSessionId}
              onChange={(e) =>
                setRoundForm((p) => ({
                  ...p,
                  academicSessionId: e.target.value,
                }))
              }
              required
            />
            <Input
              label="Round Name"
              value={roundForm.name}
              onChange={(e) =>
                setRoundForm((p) => ({ ...p, name: e.target.value }))
              }
              required
            />
            <Input
              label="Round Number"
              type="number"
              value={roundForm.roundNumber}
              onChange={(e) =>
                setRoundForm((p) => ({ ...p, roundNumber: e.target.value }))
              }
              required
            />
            <Button type="submit" isLoading={loadingKey === 'round'}>
              Create Round
            </Button>
          </form>
        </Card>
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card>
          <h2 className="text-lg font-semibold text-slate-900">
            Merit And Allotment
          </h2>
          <form
            className="mt-4 space-y-2"
            onSubmit={(e) => {
              e.preventDefault();
              run(
                'merit',
                () =>
                  apiClient.post('/admissions/merit/generate', {
                    academicSessionId: meritForm.academicSessionId,
                    branchId: meritForm.branchId || undefined,
                    departmentId: meritForm.departmentId || undefined,
                    admissionRoute: meritForm.admissionRoute || undefined,
                  }),
                'Merit list generated.',
              );
            }}
          >
            <Input
              label="Academic Session ID"
              value={meritForm.academicSessionId}
              onChange={(e) =>
                setMeritForm((p) => ({
                  ...p,
                  academicSessionId: e.target.value,
                }))
              }
              required
            />
            <Input
              label="Branch ID (optional)"
              value={meritForm.branchId}
              onChange={(e) =>
                setMeritForm((p) => ({ ...p, branchId: e.target.value }))
              }
            />
            <Input
              label="Department ID (optional)"
              value={meritForm.departmentId}
              onChange={(e) =>
                setMeritForm((p) => ({ ...p, departmentId: e.target.value }))
              }
            />
            <Input
              label="Admission Route (optional)"
              value={meritForm.admissionRoute}
              onChange={(e) =>
                setMeritForm((p) => ({ ...p, admissionRoute: e.target.value }))
              }
            />
            <Button type="submit" isLoading={loadingKey === 'merit'}>
              Generate Merit
            </Button>
          </form>
          <form
            className="mt-4 border-t border-slate-200 pt-4 space-y-2"
            onSubmit={(e) => {
              e.preventDefault();
              run(
                'allot',
                () =>
                  apiClient.post('/admissions/allotment/run', allotmentForm),
                'Seat allotment executed.',
              );
            }}
          >
            <Input
              label="Counselling Round ID"
              value={allotmentForm.counsellingRoundId}
              onChange={(e) =>
                setAllotmentForm({ counsellingRoundId: e.target.value })
              }
              required
            />
            <Button type="submit" isLoading={loadingKey === 'allot'}>
              Run Allotment
            </Button>
          </form>
          <form
            className="mt-4 border-t border-slate-200 pt-4 space-y-2"
            onSubmit={(e) => {
              e.preventDefault();
              run(
                'release',
                () =>
                  apiClient.post(
                    '/admissions/allotment/release-seat',
                    releaseForm,
                  ),
                'Seat released and waitlist promoted.',
              );
            }}
          >
            <Input
              label="Seat Allotment ID"
              value={releaseForm.seatAllotmentId}
              onChange={(e) =>
                setReleaseForm({ seatAllotmentId: e.target.value })
              }
              required
            />
            <Button type="submit" isLoading={loadingKey === 'release'}>
              Release Seat
            </Button>
          </form>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-slate-900">
            Offer / Payment / Withdrawal
          </h2>
          <form
            className="mt-4 space-y-2"
            onSubmit={(e) => {
              e.preventDefault();
              run(
                'offer',
                () =>
                  apiClient.post(
                    `/admissions/applications/${offerForm.applicationId}/offer-letter`,
                    {
                      remark: offerForm.remark || undefined,
                    },
                  ),
                'Offer letter generated.',
              );
            }}
          >
            <Input
              label="Application ID"
              value={offerForm.applicationId}
              onChange={(e) =>
                setOfferForm((p) => ({ ...p, applicationId: e.target.value }))
              }
              required
            />
            <Input
              label="Remark"
              value={offerForm.remark}
              onChange={(e) =>
                setOfferForm((p) => ({ ...p, remark: e.target.value }))
              }
            />
            <Button type="submit" isLoading={loadingKey === 'offer'}>
              Generate Offer Letter
            </Button>
          </form>
          <form
            className="mt-4 border-t border-slate-200 pt-4 space-y-2"
            onSubmit={(e) => {
              e.preventDefault();
              run(
                'payment',
                () =>
                  apiClient.post(
                    `/admissions/applications/${paymentForm.applicationId}/payments`,
                    {
                      amount: Number(paymentForm.amount || 0),
                      transactionRef: paymentForm.transactionRef || undefined,
                      remarks: paymentForm.remarks || undefined,
                    },
                  ),
                'Admission payment recorded.',
              );
            }}
          >
            <Input
              label="Application ID"
              value={paymentForm.applicationId}
              onChange={(e) =>
                setPaymentForm((p) => ({ ...p, applicationId: e.target.value }))
              }
              required
            />
            <Input
              label="Amount"
              type="number"
              value={paymentForm.amount}
              onChange={(e) =>
                setPaymentForm((p) => ({ ...p, amount: e.target.value }))
              }
              required
            />
            <Input
              label="Transaction Ref"
              value={paymentForm.transactionRef}
              onChange={(e) =>
                setPaymentForm((p) => ({
                  ...p,
                  transactionRef: e.target.value,
                }))
              }
            />
            <Input
              label="Remarks"
              value={paymentForm.remarks}
              onChange={(e) =>
                setPaymentForm((p) => ({ ...p, remarks: e.target.value }))
              }
            />
            <Button type="submit" isLoading={loadingKey === 'payment'}>
              Record Payment
            </Button>
          </form>
          <form
            className="mt-4 border-t border-slate-200 pt-4 space-y-2"
            onSubmit={(e) => {
              e.preventDefault();
              run(
                'withdraw',
                () =>
                  apiClient.post(
                    `/admissions/applications/${withdrawForm.applicationId}/withdraw`,
                    {
                      reason: withdrawForm.reason,
                      triggerRefund: withdrawForm.triggerRefund,
                    },
                  ),
                'Application withdrawn.',
              );
            }}
          >
            <Input
              label="Application ID"
              value={withdrawForm.applicationId}
              onChange={(e) =>
                setWithdrawForm((p) => ({
                  ...p,
                  applicationId: e.target.value,
                }))
              }
              required
            />
            <Input
              label="Reason"
              value={withdrawForm.reason}
              onChange={(e) =>
                setWithdrawForm((p) => ({ ...p, reason: e.target.value }))
              }
              required
            />
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={withdrawForm.triggerRefund}
                onChange={(e) =>
                  setWithdrawForm((p) => ({
                    ...p,
                    triggerRefund: e.target.checked,
                  }))
                }
              />
              Trigger refund workflow
            </label>
            <Button type="submit" isLoading={loadingKey === 'withdraw'}>
              Withdraw Application
            </Button>
          </form>
        </Card>
      </section>

      <Card>
        <h2 className="text-lg font-semibold text-slate-900">Bulk Import</h2>
        <form
          className="mt-4 space-y-2"
          onSubmit={(e) => {
            e.preventDefault();
            const parsed = safeJsonParse(importForm.applicationsJson);
            if (!parsed.ok) {
              ToastManager.notify({
                type: 'error',
                title: 'Invalid JSON',
                message: `Applications JSON is invalid: ${parsed.error}`,
              });
              return;
            }
            run(
              'import',
              () =>
                apiClient.post('/admissions/applications/import', {
                  sourceFormat: importForm.sourceFormat,
                  applications: parsed.value,
                }),
              'Bulk import submitted.',
            );
          }}
        >
          <label className="block text-sm font-medium text-slate-700">
            Source Format
            <select
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              value={importForm.sourceFormat}
              onChange={(e) =>
                setImportForm((p) => ({ ...p, sourceFormat: e.target.value }))
              }
            >
              <option value="CSV">CSV</option>
              <option value="EXCEL">EXCEL</option>
            </select>
          </label>
          <TextArea
            label="Applications JSON Array"
            rows={7}
            value={importForm.applicationsJson}
            onChange={(e) =>
              setImportForm((p) => ({ ...p, applicationsJson: e.target.value }))
            }
          />
          <Button type="submit" isLoading={loadingKey === 'import'}>
            Run Bulk Import
          </Button>
        </form>
      </Card>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card>
          <h2 className="text-lg font-semibold text-slate-900">
            Seat Matrix Snapshot
          </h2>
          <pre className="mt-4 max-h-80 overflow-auto rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
            {JSON.stringify(seatRows, null, 2)}
          </pre>
        </Card>
        <Card>
          <h2 className="text-lg font-semibold text-slate-900">
            Applications Snapshot
          </h2>
          <pre className="mt-4 max-h-80 overflow-auto rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
            {JSON.stringify(appRows.slice(0, 30), null, 2)}
          </pre>
        </Card>
      </section>

      <Card>
        <h2 className="text-lg font-semibold text-slate-900">
          Operation Output
        </h2>
        <pre className="mt-4 max-h-96 overflow-auto rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
          {JSON.stringify(result || {}, null, 2)}
        </pre>
      </Card>
    </div>
  );
}
