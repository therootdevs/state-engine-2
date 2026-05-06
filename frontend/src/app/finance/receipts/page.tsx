'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useApi } from '@/hooks/useApi';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { Alert } from '@/components/Alert';
import apiClient from '@/lib/api';

interface FinanceReceipt {
  id: string;
  receiptNo: string;
  paymentId: string;
  action: 'GENERATED' | 'DOWNLOADED';
  copyType: 'COLLEGE' | 'STUDENT' | 'BOTH';
  amount: number;
  paymentMethod: string;
  transactionId?: string;
  financialYear: string;
  createdAt: string;
  studentProfile?: {
    registrationNo?: string;
    user?: {
      firstName?: string;
      lastName?: string;
    };
  };
}

interface ReceiptLogsResponse {
  data: FinanceReceipt[];
  pagination: {
    total: number;
    skip: number;
    take: number;
  };
}

export default function FinanceReceiptsLogsPage() {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith('/admin');
  const receiptsSettingsPath = isAdminRoute
    ? '/admin/finance/receipts/settings'
    : '/finance/receipts/settings';
  const financeHomePath = isAdminRoute ? '/admin/finance' : '/finance';
  const receiptDetailBasePath = isAdminRoute
    ? '/admin/finance/receipts'
    : '/finance/receipts';
  const [financialYear, setFinancialYear] = useState('');
  const [exporting, setExporting] = useState(false);
  const [notice, setNotice] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const endpoint = useMemo(() => {
    const q = new URLSearchParams({ take: '300', skip: '0' });
    if (financialYear.trim()) q.set('financialYear', financialYear.trim());
    return `/finance/receipts?${q.toString()}`;
  }, [financialYear]);

  const { data, loading, error } = useApi<ReceiptLogsResponse>(endpoint);

  const logs = data?.data || [];

  const handleExport = async (format: 'csv' | 'xlsx') => {
    setNotice(null);
    setExporting(true);
    try {
      const query = new URLSearchParams({ format });
      if (financialYear.trim())
        query.set('financialYear', financialYear.trim());
      const response = await apiClient.get(
        `/finance/receipts/export?${query.toString()}`,
      );

      const payload = response.data?.data || response.data;
      const binary = atob(payload.base64);
      const len = binary.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i += 1) {
        bytes[i] = binary.charCodeAt(i);
      }

      const blob = new Blob([bytes], { type: payload.contentType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = payload.fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      setNotice({
        type: 'success',
        message: `${format.toUpperCase()} export downloaded`,
      });
    } catch (err: any) {
      const message = Array.isArray(err?.message)
        ? err.message.join(', ')
        : err?.message || 'Failed to export receipt logs';
      setNotice({ type: 'error', message });
    } finally {
      setExporting(false);
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-neutral-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-neutral-900">
                Receipt Logs
              </h1>
              <p className="text-neutral-600 mt-2">
                Financial year audit trail for generated and downloaded receipts
              </p>
            </div>
            <div className="flex gap-2 flex-wrap">
              <Link href={receiptsSettingsPath}>
                <Button variant="secondary">Receipt Branding</Button>
              </Link>
              <Button
                variant="secondary"
                isLoading={exporting}
                onClick={() => handleExport('csv')}
              >
                Export CSV
              </Button>
              <Button
                variant="secondary"
                isLoading={exporting}
                onClick={() => handleExport('xlsx')}
              >
                Export XLSX
              </Button>
              <Link href={financeHomePath}>
                <Button variant="secondary">Back To Finance</Button>
              </Link>
            </div>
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

          <Card className="mb-4">
            <CardBody>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                <Input
                  label="Financial Year"
                  placeholder="e.g. 2026-2027"
                  value={financialYear}
                  onChange={(e) => setFinancialYear(e.target.value)}
                />
                <p className="text-sm text-neutral-600 md:col-span-2">
                  Use this for year-end accounting exports and reconciliation.
                </p>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Receipt Activity"
              subtitle={`${logs.length} logs`}
            />
            <CardBody>
              {error && (
                <Alert type="error" message={error.message} autoClose={false} />
              )}
              {loading ? (
                <p className="text-neutral-600">Loading receipt logs...</p>
              ) : logs.length === 0 ? (
                <p className="text-neutral-600">No receipt logs found.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-neutral-200">
                        <th className="px-3 py-2 text-left">Date</th>
                        <th className="px-3 py-2 text-left">Receipt No</th>
                        <th className="px-3 py-2 text-left">Student</th>
                        <th className="px-3 py-2 text-left">Action</th>
                        <th className="px-3 py-2 text-left">Copy</th>
                        <th className="px-3 py-2 text-right">Amount</th>
                        <th className="px-3 py-2 text-center">View</th>
                      </tr>
                    </thead>
                    <tbody>
                      {logs.map((log) => {
                        const name =
                          `${log.studentProfile?.user?.firstName || ''} ${log.studentProfile?.user?.lastName || ''}`.trim() ||
                          'Student';
                        return (
                          <tr
                            key={log.id}
                            className="border-b border-neutral-100"
                          >
                            <td className="px-3 py-3">
                              {new Date(log.createdAt).toLocaleString()}
                            </td>
                            <td className="px-3 py-3 font-medium">
                              {log.receiptNo}
                            </td>
                            <td className="px-3 py-3">
                              <p className="font-medium text-neutral-900">
                                {name}
                              </p>
                              <p className="text-xs text-neutral-600">
                                {log.studentProfile?.registrationNo || '-'}
                              </p>
                            </td>
                            <td className="px-3 py-3">{log.action}</td>
                            <td className="px-3 py-3">{log.copyType}</td>
                            <td className="px-3 py-3 text-right font-semibold">
                              {log.amount.toLocaleString()}
                            </td>
                            <td className="px-3 py-3 text-center">
                              <Link
                                href={`${receiptDetailBasePath}/${log.paymentId}`}
                              >
                                <Button variant="secondary" size="sm">
                                  Receipt
                                </Button>
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    </ProtectedRoute>
  );
}
