'use client';

import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  Filter,
  Download,
  CheckCircle,
  AlertCircle,
  Clock,
  TrendingDown,
  Search,
  Eye,
} from 'lucide-react';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { apiClient } from '@/lib/api';

interface Transaction {
  id: string;
  studentId: string;
  studentName: string;
  registrationNo: string;
  transactionType: 'payment' | 'fee_charge' | 'adjustment' | 'refund';
  amount: number;
  date: string;
  paymentMode?: string;
  referenceNo?: string;
  description: string;
  status: 'completed' | 'pending' | 'failed' | 'cancelled';
  createdBy?: {
    name: string;
    role: string;
  };
  approvedBy?: {
    name: string;
    role: string;
  };
  remarks?: string;
}

interface LedgerBalance {
  totalFees: number;
  totalPayments: number;
  totalAdjustments: number;
  netBalance: number;
}

const transactionTypeConfig = {
  payment: { color: 'text-green-600', bg: 'bg-green-50', icon: '✓' },
  fee_charge: { color: 'text-blue-600', bg: 'bg-blue-50', icon: '+' },
  adjustment: { color: 'text-purple-600', bg: 'bg-purple-50', icon: '≈' },
  refund: { color: 'text-orange-600', bg: 'bg-orange-50', icon: '↩' },
};

const statusConfig = {
  completed: {
    color: 'text-green-700',
    bg: 'bg-green-100',
    icon: <CheckCircle className="w-4 h-4" />,
  },
  pending: {
    color: 'text-yellow-700',
    bg: 'bg-yellow-100',
    icon: <Clock className="w-4 h-4" />,
  },
  failed: {
    color: 'text-red-700',
    bg: 'bg-red-100',
    icon: <AlertCircle className="w-4 h-4" />,
  },
  cancelled: {
    color: 'text-gray-700',
    bg: 'bg-gray-100',
    icon: <AlertCircle className="w-4 h-4" />,
  },
};

export default function FinanceLedger() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [balances, setBalances] = useState<LedgerBalance | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    type: 'all',
    status: 'all',
    startDate: '',
    endDate: '',
  });
  const [selectedTransaction, setSelectedTransaction] =
    useState<Transaction | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const fetchLedger = async () => {
      try {
        setIsLoading(true);
        const params = new URLSearchParams();
        params.append('skip', '0');
        params.append('take', '100');
        if (searchTerm) params.append('search', searchTerm);
        if (filters.type !== 'all') params.append('type', filters.type);
        if (filters.status !== 'all') params.append('status', filters.status);
        if (filters.startDate) params.append('startDate', filters.startDate);
        if (filters.endDate) params.append('endDate', filters.endDate);

        const response = await apiClient.get(`/finance/ledger?${params}`);
        setTransactions(response.data?.data?.transactions || []);
        setBalances(response.data?.data?.balances || null);
      } catch (error) {
        console.error('Failed to fetch ledger:', error);
      } finally {
        setIsLoading(false);
      }
    };

    const debounceTimer = setTimeout(() => {
      fetchLedger();
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [searchTerm, filters]);

  const handleExportLedger = () => {
    const headers = [
      'Date',
      'RegistrationNo',
      'StudentName',
      'Type',
      'Amount',
      'Status',
      'ReferenceNo',
      'Description',
    ];

    const rows = transactions.map((tx) => [
      new Date(tx.date).toISOString(),
      tx.registrationNo,
      tx.studentName,
      tx.transactionType,
      tx.amount,
      tx.status,
      tx.referenceNo || '',
      tx.description,
    ]);

    const escape = (value: string) =>
      `"${String(value || '').replace(/"/g, '""')}"`;
    const csv = [headers, ...rows]
      .map((row) => row.map((col) => escape(String(col))).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ledger-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Finance Ledger</h1>
          <p className="text-gray-600 mt-1">
            Complete transaction history and audit trail
          </p>
        </div>
        <button
          onClick={handleExportLedger}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
        >
          <Download className="w-4 h-4" />
          Export Ledger
        </button>
      </div>

      {/* Balance Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardBody>
            <div className="flex justify-between items-start">
              <div>
                <p className="text-gray-600 text-sm">Total Fees</p>
                <p className="text-2xl font-bold text-blue-600 mt-2">
                  ৳{(balances?.totalFees || 0).toLocaleString()}
                </p>
              </div>
              <DollarSign className="w-8 h-8 text-blue-400" />
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <div className="flex justify-between items-start">
              <div>
                <p className="text-gray-600 text-sm">Total Payments</p>
                <p className="text-2xl font-bold text-green-600 mt-2">
                  ৳{(balances?.totalPayments || 0).toLocaleString()}
                </p>
              </div>
              <TrendingDown className="w-8 h-8 text-green-400" />
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <div className="flex justify-between items-start">
              <div>
                <p className="text-gray-600 text-sm">Adjustments</p>
                <p className="text-2xl font-bold text-purple-600 mt-2">
                  ৳{(balances?.totalAdjustments || 0).toLocaleString()}
                </p>
              </div>
              <Filter className="w-8 h-8 text-purple-400" />
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <div className="flex justify-between items-start">
              <div>
                <p className="text-gray-600 text-sm">Net Balance</p>
                <p
                  className={`text-2xl font-bold mt-2 ${
                    (balances?.netBalance || 0) > 0
                      ? 'text-red-600'
                      : 'text-green-600'
                  }`}
                >
                  ৳{(balances?.netBalance || 0).toLocaleString()}
                </p>
              </div>
              <AlertCircle className="w-8 h-8 text-red-400" />
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Search & Filters */}
      <Card className="mb-6">
        <CardBody>
          <div className="flex gap-3 items-center flex-wrap mb-4">
            {/* Search */}
            <div className="flex-1 min-w-64 relative">
              <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by student name, reg. no, or ref. no..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition ${
                showFilters
                  ? 'bg-blue-100 text-blue-700 border border-blue-300'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Filter className="w-4 h-4" />
              Filters
            </button>
          </div>

          {/* Filter Options */}
          {showFilters && (
            <div className="pt-4 border-t border-gray-200 grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">
                  Type
                </label>
                <select
                  value={filters.type}
                  onChange={(e) =>
                    setFilters({ ...filters, type: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Types</option>
                  <option value="payment">Payment</option>
                  <option value="fee_charge">Fee Charge</option>
                  <option value="adjustment">Adjustment</option>
                  <option value="refund">Refund</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">
                  Status
                </label>
                <select
                  value={filters.status}
                  onChange={(e) =>
                    setFilters({ ...filters, status: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Status</option>
                  <option value="completed">Completed</option>
                  <option value="pending">Pending</option>
                  <option value="failed">Failed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">
                  From Date
                </label>
                <input
                  type="date"
                  value={filters.startDate}
                  onChange={(e) =>
                    setFilters({ ...filters, startDate: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">
                  To Date
                </label>
                <input
                  type="date"
                  value={filters.endDate}
                  onChange={(e) =>
                    setFilters({ ...filters, endDate: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          )}
        </CardBody>
      </Card>

      {/* Transactions List */}
      <Card>
        <CardHeader title={`Transactions (${transactions.length})`} />
        <CardBody>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(10)].map((_, i) => (
                <div
                  key={i}
                  className="h-20 bg-gray-100 rounded-lg animate-pulse"
                ></div>
              ))}
            </div>
          ) : transactions.length > 0 ? (
            <div className="space-y-2">
              {/* Header */}
              <div className="hidden md:grid grid-cols-12 gap-4 px-4 py-3 bg-gray-100 rounded-lg font-semibold text-xs text-gray-700 mb-3">
                <div className="col-span-1">Type</div>
                <div className="col-span-2">Date</div>
                <div className="col-span-3">Student</div>
                <div className="col-span-2">Amount</div>
                <div className="col-span-2">Status</div>
                <div className="col-span-2">Actions</div>
              </div>

              {/* Transactions */}
              {transactions.map((transaction) => {
                const typeConfig =
                  transactionTypeConfig[transaction.transactionType];
                const statusBadge = statusConfig[transaction.status];

                return (
                  <div
                    key={transaction.id}
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                      {/* Type */}
                      <div className="md:col-span-1">
                        <div
                          className={`inline-flex items-center justify-center w-8 h-8 rounded-full ${typeConfig.bg} ${typeConfig.color} font-bold`}
                        >
                          {typeConfig.icon}
                        </div>
                      </div>

                      {/* Date */}
                      <div className="md:col-span-2">
                        <p className="md:hidden text-xs text-gray-600 font-semibold">
                          Date
                        </p>
                        <p className="text-sm font-medium text-gray-900">
                          {new Date(transaction.date).toLocaleDateString()}
                        </p>
                        <p className="text-xs text-gray-600">
                          {new Date(transaction.date).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>

                      {/* Student */}
                      <div className="md:col-span-3">
                        <p className="md:hidden text-xs text-gray-600 font-semibold">
                          Student
                        </p>
                        <p className="text-sm font-semibold text-gray-900">
                          {transaction.studentName}
                        </p>
                        <p className="text-xs text-gray-600">
                          {transaction.registrationNo}
                        </p>
                      </div>

                      {/* Amount */}
                      <div className="md:col-span-2">
                        <p className="md:hidden text-xs text-gray-600 font-semibold">
                          Amount
                        </p>
                        <p
                          className={`text-sm font-bold ${
                            transaction.transactionType === 'payment' ||
                            transaction.transactionType === 'refund'
                              ? 'text-green-600'
                              : 'text-blue-600'
                          }`}
                        >
                          {transaction.transactionType === 'payment' ||
                          transaction.transactionType === 'refund'
                            ? '-'
                            : '+'}{' '}
                          ৳{transaction.amount.toLocaleString()}
                        </p>
                        {transaction.paymentMode && (
                          <p className="text-xs text-gray-600">
                            {transaction.paymentMode}
                          </p>
                        )}
                      </div>

                      {/* Status */}
                      <div className="md:col-span-2">
                        <p className="md:hidden text-xs text-gray-600 font-semibold">
                          Status
                        </p>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-semibold ${statusBadge.bg} ${statusBadge.color}`}
                        >
                          {statusBadge.icon}
                          {transaction.status.charAt(0).toUpperCase() +
                            transaction.status.slice(1)}
                        </span>
                      </div>

                      {/* Actions */}
                      <div className="md:col-span-2 flex gap-2">
                        <button
                          onClick={() => setSelectedTransaction(transaction)}
                          className="flex items-center gap-1 px-2 py-1 text-xs bg-blue-50 text-blue-600 rounded hover:bg-blue-100 transition"
                        >
                          <Eye className="w-4 h-4" />
                          View
                        </button>
                      </div>
                    </div>

                    {/* Details Section */}
                    {transaction.referenceNo && (
                      <div className="mt-3 pt-3 border-t border-gray-200 text-xs text-gray-600">
                        <p>
                          <strong>Ref No:</strong> {transaction.referenceNo}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8">
              <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-600">No transactions found</p>
            </div>
          )}
        </CardBody>
      </Card>

      {/* Transaction Details Modal */}
      {selectedTransaction && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-2xl max-h-96 overflow-y-auto">
            <CardHeader
              title={`Transaction Details`}
              subtitle={selectedTransaction.id}
            />
            <CardBody>
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <p className="text-xs text-gray-600 font-semibold mb-1">
                    Student
                  </p>
                  <p className="text-sm font-semibold text-gray-900">
                    {selectedTransaction.studentName}
                  </p>
                  <p className="text-xs text-gray-600">
                    {selectedTransaction.registrationNo}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-600 font-semibold mb-1">
                    Type
                  </p>
                  <p className="text-sm font-semibold text-gray-900">
                    {selectedTransaction.transactionType
                      .replace(/_/g, ' ')
                      .toUpperCase()}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-600 font-semibold mb-1">
                    Date
                  </p>
                  <p className="text-sm font-semibold text-gray-900">
                    {new Date(selectedTransaction.date).toLocaleDateString()} at{' '}
                    {new Date(selectedTransaction.date).toLocaleTimeString()}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-600 font-semibold mb-1">
                    Amount
                  </p>
                  <p className="text-sm font-bold text-blue-600">
                    ৳{selectedTransaction.amount.toLocaleString()}
                  </p>
                </div>

                {selectedTransaction.paymentMode && (
                  <div>
                    <p className="text-xs text-gray-600 font-semibold mb-1">
                      Payment Mode
                    </p>
                    <p className="text-sm font-semibold text-gray-900">
                      {selectedTransaction.paymentMode}
                    </p>
                  </div>
                )}

                {selectedTransaction.referenceNo && (
                  <div>
                    <p className="text-xs text-gray-600 font-semibold mb-1">
                      Reference
                    </p>
                    <p className="text-sm font-semibold text-gray-900">
                      {selectedTransaction.referenceNo}
                    </p>
                  </div>
                )}
              </div>

              {/* Audit Trail */}
              <div className="border-t border-gray-200 pt-4">
                <p className="text-xs font-semibold text-gray-700 mb-3">
                  AUDIT TRAIL
                </p>
                <div className="space-y-3">
                  {selectedTransaction.createdBy && (
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <p className="text-xs text-gray-600 font-semibold mb-1">
                        Created By
                      </p>
                      <p className="text-sm font-semibold text-gray-900">
                        {selectedTransaction.createdBy.name}
                      </p>
                      <p className="text-xs text-gray-600">
                        {selectedTransaction.createdBy.role}
                      </p>
                    </div>
                  )}

                  {selectedTransaction.approvedBy && (
                    <div className="p-3 bg-green-50 rounded-lg">
                      <p className="text-xs text-gray-600 font-semibold mb-1">
                        Approved By
                      </p>
                      <p className="text-sm font-semibold text-gray-900">
                        {selectedTransaction.approvedBy.name}
                      </p>
                      <p className="text-xs text-gray-600">
                        {selectedTransaction.approvedBy.role}
                      </p>
                    </div>
                  )}

                  {selectedTransaction.remarks && (
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-600 font-semibold mb-1">
                        Remarks
                      </p>
                      <p className="text-sm text-gray-900">
                        {selectedTransaction.remarks}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <button
                onClick={() => setSelectedTransaction(null)}
                className="mt-6 w-full px-4 py-2 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300 transition"
              >
                Close
              </button>
            </CardBody>
          </Card>
        </div>
      )}
    </div>
  );
}
