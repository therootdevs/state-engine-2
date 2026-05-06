'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useApi } from '@/hooks/useApi';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { Button } from '@/components/Button';
import { Select } from '@/components/Input';
import { Alert } from '@/components/Alert';
import { ArrowLeft } from 'lucide-react';

interface StudentItem {
  id: string;
  registrationNo: string;
  name: string;
  rollNumber: number;
}

interface StudentLedger {
  id: string;
  type: 'DEMAND' | 'PAYMENT' | 'ADJUSTMENT' | string;
  amount: number;
  date: string;
  description: string;
  balance: number;
  paymentMethod?: string;
  referenceNo?: string;
}

interface LedgerData {
  transactions: StudentLedger[];
  balances: {
    totalFees: number;
    totalPayments: number;
    netBalance: number;
  };
}

interface LedgerResponse {
  data?: LedgerData;
  transactions?: StudentLedger[];
  balances?: {
    totalFees: number;
    totalPayments: number;
    netBalance: number;
  };
}

export default function FinanceLedgerPage() {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith('/admin');
  const financeHomePath = isAdminRoute ? '/admin/finance' : '/finance';
  const [studentId, setStudentId] = useState('');

  const { data: studentsResponse, loading: studentsLoading } = useApi<
    StudentItem[]
  >('/students/enhanced/list?take=500&skip=0');

  const {
    data: ledgerResponse,
    loading,
    error,
  } = useApi<LedgerResponse>(
    studentId ? `/finance/ledger?studentId=${studentId}` : null,
  );

  const students = studentsResponse || [];

  const ledgerData = (
    ledgerResponse?.transactions ? ledgerResponse : ledgerResponse?.data
  ) as LedgerData | undefined;
  const transactions = useMemo(
    () => ledgerData?.transactions || [],
    [ledgerData],
  );
  const balances = ledgerData?.balances;

  const sortedTx = useMemo(
    () =>
      [...transactions].sort((a, b) => +new Date(b.date) - +new Date(a.date)),
    [transactions],
  );

  const badgeClass = (type: string) => {
    if (type === 'PAYMENT') return 'bg-green-100 text-green-800';
    if (type === 'DEMAND') return 'bg-blue-100 text-blue-800';
    if (type === 'ADJUSTMENT') return 'bg-purple-100 text-purple-800';
    return 'bg-neutral-100 text-neutral-800';
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-neutral-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-neutral-900">
                Student Ledger
              </h1>
              <p className="text-neutral-600 mt-2">
                Demand and payment transaction trail
              </p>
            </div>
            <Link href={financeHomePath}>
              <Button variant="secondary">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back To Finance
              </Button>
            </Link>
          </div>

          <Card className="mb-6">
            <CardBody>
              <Select
                label="Select Student"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                options={[
                  {
                    value: '',
                    label: studentsLoading
                      ? 'Loading students...'
                      : 'Choose a student to view ledger',
                  },
                  ...students.map((s) => ({
                    value: s.id,
                    label: `${s.name} (${s.registrationNo})`,
                  })),
                ]}
              />
            </CardBody>
          </Card>

          {!studentId ? (
            <Card>
              <CardBody>
                <p className="text-neutral-600">
                  Pick a student to view detailed ledger.
                </p>
              </CardBody>
            </Card>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <Card>
                  <CardBody>
                    <p className="text-sm text-neutral-600">Total Fees</p>
                    <p className="text-2xl font-bold mt-2">
                      {balances?.totalFees?.toLocaleString() || 0}
                    </p>
                  </CardBody>
                </Card>
                <Card>
                  <CardBody>
                    <p className="text-sm text-neutral-600">Total Payments</p>
                    <p className="text-2xl font-bold text-green-700 mt-2">
                      {balances?.totalPayments?.toLocaleString() || 0}
                    </p>
                  </CardBody>
                </Card>
                <Card>
                  <CardBody>
                    <p className="text-sm text-neutral-600">Net Balance</p>
                    <p className="text-2xl font-bold text-red-700 mt-2">
                      {balances?.netBalance?.toLocaleString() || 0}
                    </p>
                  </CardBody>
                </Card>
              </div>

              <Card>
                <CardHeader
                  title="Transactions"
                  subtitle={`${sortedTx.length} entries`}
                />
                <CardBody>
                  {error && (
                    <Alert
                      type="error"
                      message={error.message}
                      autoClose={false}
                    />
                  )}
                  {loading ? (
                    <p className="text-neutral-600">Loading ledger...</p>
                  ) : sortedTx.length === 0 ? (
                    <p className="text-neutral-600">
                      No transactions found for this student.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-neutral-200">
                            <th className="text-left px-3 py-2">Date</th>
                            <th className="text-left px-3 py-2">Type</th>
                            <th className="text-left px-3 py-2">Description</th>
                            <th className="text-right px-3 py-2">Amount</th>
                            <th className="text-right px-3 py-2">Balance</th>
                          </tr>
                        </thead>
                        <tbody>
                          {sortedTx.map((tx) => (
                            <tr
                              key={tx.id}
                              className="border-b border-neutral-100"
                            >
                              <td className="px-3 py-3">
                                {new Date(tx.date).toLocaleString()}
                              </td>
                              <td className="px-3 py-3">
                                <span
                                  className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${badgeClass(tx.type)}`}
                                >
                                  {tx.type}
                                </span>
                              </td>
                              <td className="px-3 py-3">{tx.description}</td>
                              <td className="px-3 py-3 text-right font-semibold">
                                {tx.amount.toLocaleString()}
                              </td>
                              <td className="px-3 py-3 text-right">
                                {tx.balance.toLocaleString()}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </CardBody>
              </Card>
            </>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
