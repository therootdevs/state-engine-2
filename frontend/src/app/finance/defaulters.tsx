'use client';

import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  DollarSign,
  TrendingUp,
  Send,
  Download,
  Calendar,
  Phone,
  Mail,
  Clock,
  CheckCircle,
  MessageSquare,
} from 'lucide-react';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { apiClient } from '@/lib/api';
import Link from 'next/link';
import { useApi } from '@/hooks/useApi';

interface DefaulterStudent {
  studentId: string;
  userId: string;
  registrationNo: string;
  name: string;
  email: string;
  phone?: string;
  class: string;
  totalFees: number;
  paidFees: number;
  pendingFees: number;
  daysOverdue: number;
  lastPaymentDate?: string;
  paymentHistory: Array<{
    amount: number;
    date: string;
    mode: string;
  }>;
  status: 'critical' | 'warning' | 'due';
}

interface FinanceStats {
  totalStudents: number;
  totalOutstanding: number;
  criticalDefaulters: number;
  warningDefaulters: number;
  collectionPercentage: number;
  averageOverdueDays: number;
}

export default function FinanceDefaultersPanel() {
  const [defaulters, setDefaulters] = useState<DefaulterStudent[]>([]);
  const [stats, setStats] = useState<FinanceStats | null>(null);
  const [filter, setFilter] = useState<'all' | 'critical' | 'warning' | 'due'>(
    'all',
  );
  const [selectedStudent, setSelectedStudent] =
    useState<DefaulterStudent | null>(null);
  const { data: defaultersResponse, loading: isLoading } = useApi<{
    data: { defaulters: DefaulterStudent[]; stats: FinanceStats };
  }>('/finance/defaulters');

  useEffect(() => {
    const payload = defaultersResponse?.data;
    if (!payload) return;
    setDefaulters(payload.defaulters || []);
    setStats(payload.stats || null);
  }, [defaultersResponse]);

  const filteredDefaulters = defaulters.filter((d) => {
    if (filter === 'all') return true;
    return d.status === filter;
  });

  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'critical':
        return 'bg-red-50 border-l-4 border-red-500';
      case 'warning':
        return 'bg-yellow-50 border-l-4 border-yellow-500';
      case 'due':
        return 'bg-orange-50 border-l-4 border-orange-500';
      default:
        return 'bg-white border-l-4 border-gray-300';
    }
  };

  const getStatusBadge = (
    status: string,
  ): {
    text: string;
    bg: string;
    text_color: string;
    icon: React.ReactNode;
  } => {
    switch (status) {
      case 'critical':
        return {
          text: 'Critical',
          bg: 'bg-red-100',
          text_color: 'text-red-700',
          icon: <AlertTriangle className="w-4 h-4" />,
        };
      case 'warning':
        return {
          text: 'Warning',
          bg: 'bg-yellow-100',
          text_color: 'text-yellow-700',
          icon: <Clock className="w-4 h-4" />,
        };
      case 'due':
        return {
          text: 'Due',
          bg: 'bg-orange-100',
          text_color: 'text-orange-700',
          icon: <Calendar className="w-4 h-4" />,
        };
      default:
        return {
          text: 'Normal',
          bg: 'bg-gray-100',
          text_color: 'text-gray-700',
          icon: <CheckCircle className="w-4 h-4" />,
        };
    }
  };

  const sendReminder = async (email: string) => {
    try {
      await apiClient.post('/finance/defaulters/send-reminder', {
        email,
        studentName: selectedStudent?.name || 'Student',
        pendingAmount: selectedStudent?.pendingFees || 0,
      });
      alert('Reminder sent successfully!');
    } catch (error) {
      console.error('Failed to send reminder:', error);
      alert('Failed to send reminder');
    }
  };

  const handleExportReport = () => {
    const headers = [
      'RegistrationNo',
      'Name',
      'Email',
      'Phone',
      'Class',
      'PendingFees',
      'DaysOverdue',
      'Status',
    ];

    const rows = filteredDefaulters.map((student) => [
      student.registrationNo,
      student.name,
      student.email,
      student.phone || '',
      student.class,
      student.pendingFees,
      student.daysOverdue,
      student.status,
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
    link.download = `defaulters-${new Date().toISOString().slice(0, 10)}.csv`;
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
          <h1 className="text-3xl font-bold text-gray-900">
            Finance Management
          </h1>
          <p className="text-gray-600 mt-1">
            Fee collection and defaulter tracking
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleExportReport}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition"
          >
            <Download className="w-4 h-4" />
            Export Report
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition">
            <DollarSign className="w-4 h-4" />
            Record Payment
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <Card>
          <CardBody>
            <div className="flex justify-between items-start">
              <div>
                <p className="text-gray-600 text-sm">Total Outstanding</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">
                  ৳{(stats?.totalOutstanding || 0).toLocaleString()}
                </p>
              </div>
              <DollarSign className="w-8 h-8 text-blue-500" />
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <div className="flex justify-between items-start">
              <div>
                <p className="text-gray-600 text-sm">Critical Defaulters</p>
                <p className="text-2xl font-bold text-red-600 mt-2">
                  {stats?.criticalDefaulters || 0}
                </p>
              </div>
              <AlertTriangle className="w-8 h-8 text-red-500" />
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <div className="flex justify-between items-start">
              <div>
                <p className="text-gray-600 text-sm">Warning Defaulters</p>
                <p className="text-2xl font-bold text-yellow-600 mt-2">
                  {stats?.warningDefaulters || 0}
                </p>
              </div>
              <Clock className="w-8 h-8 text-yellow-500" />
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <div className="flex justify-between items-start">
              <div>
                <p className="text-gray-600 text-sm">Collection %</p>
                <p className="text-2xl font-bold text-green-600 mt-2">
                  {stats?.collectionPercentage || 0}%
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-500" />
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <div className="flex justify-between items-start">
              <div>
                <p className="text-gray-600 text-sm">Avg Days Overdue</p>
                <p className="text-2xl font-bold text-orange-600 mt-2">
                  {stats?.averageOverdueDays || 0}
                </p>
              </div>
              <Calendar className="w-8 h-8 text-orange-500" />
            </div>
          </CardBody>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Defaulters List */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader
              title="Defaulters List"
              subtitle={`${filteredDefaulters.length} students with pending fees`}
            />
            <CardBody>
              {/* Filter */}
              <div className="mb-4 flex gap-2">
                {(['all', 'critical', 'warning', 'due'] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`px-3 py-1 text-sm rounded-lg font-medium transition ${
                      filter === f
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {f.charAt(0).toUpperCase() + f.slice(1)}
                  </button>
                ))}
              </div>

              {isLoading ? (
                <div className="space-y-3">
                  {[...Array(5)].map((_, i) => (
                    <div
                      key={i}
                      className="h-20 bg-gray-100 rounded-lg animate-pulse"
                    ></div>
                  ))}
                </div>
              ) : filteredDefaulters.length > 0 ? (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {filteredDefaulters.map((student) => {
                    const statusInfo = getStatusBadge(student.status);
                    return (
                      <div
                        key={student.studentId}
                        className={`p-4 rounded-lg ${getStatusColor(student.status)} cursor-pointer hover:shadow-md transition`}
                        onClick={() => setSelectedStudent(student)}
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-semibold text-gray-900">
                                {student.name}
                              </h3>
                              <span
                                className={`${statusInfo.bg} ${statusInfo.text_color} px-2 py-1 rounded-full text-xs font-semibold flex items-center gap-1`}
                              >
                                {statusInfo.icon}
                                {statusInfo.text}
                              </span>
                            </div>
                            <p className="text-xs text-gray-600">
                              {student.registrationNo} • {student.class}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-bold text-red-600">
                              ৳{student.pendingFees.toLocaleString()}
                            </p>
                            <p className="text-xs text-gray-600">Pending</p>
                          </div>
                        </div>

                        {/* Progress bar */}
                        <div className="mb-2">
                          <div className="flex justify-between text-xs text-gray-600 mb-1">
                            <span>Payment Progress</span>
                            <span>
                              {(
                                (student.paidFees / student.totalFees) *
                                100
                              ).toFixed(0)}
                              %
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-green-500 h-2 rounded-full"
                              style={{
                                width: `${((student.paidFees / student.totalFees) * 100).toFixed(0)}%`,
                              }}
                            ></div>
                          </div>
                        </div>

                        {/* Details */}
                        <div className="flex gap-4 text-xs text-gray-600">
                          <span>📅 {student.daysOverdue} days overdue</span>
                          <span>
                            💰 ৳{student.totalFees.toLocaleString()} total
                          </span>
                          {student.lastPaymentDate && (
                            <span>
                              📍 Last:{' '}
                              {new Date(
                                student.lastPaymentDate,
                              ).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8">
                  <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-2" />
                  <p className="text-gray-600">
                    No defaulters in this category!
                  </p>
                </div>
              )}
            </CardBody>
          </Card>
        </div>

        {/* Side Panel */}
        <div>
          {selectedStudent ? (
            <Card className="sticky top-8">
              <CardHeader
                title={selectedStudent.name}
                subtitle={selectedStudent.registrationNo}
              />
              <CardBody>
                <div className="space-y-4">
                  {/* Contact Info */}
                  <div className="p-3 bg-gray-50 rounded-lg space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <Mail className="w-4 h-4 text-gray-500" />
                      <span className="text-xs text-gray-600 truncate">
                        {selectedStudent.email}
                      </span>
                    </div>
                    {selectedStudent.phone && (
                      <div className="flex items-center gap-2 text-sm">
                        <Phone className="w-4 h-4 text-gray-500" />
                        <span className="text-xs text-gray-600">
                          {selectedStudent.phone}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Fee Summary */}
                  <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <p className="text-xs font-semibold text-gray-700 mb-2">
                      FEE SUMMARY
                    </p>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Total Fees:</span>
                        <span className="font-semibold">
                          ৳{selectedStudent.totalFees.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Paid:</span>
                        <span className="font-semibold text-green-600">
                          ৳{selectedStudent.paidFees.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between border-t pt-2">
                        <span className="text-gray-700 font-semibold">
                          Pending:
                        </span>
                        <span className="font-bold text-red-600">
                          ৳{selectedStudent.pendingFees.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Overdue Alert */}
                  <div className="p-3 bg-red-50 rounded-lg border border-red-200">
                    <p className="text-xs font-semibold text-red-700 mb-1">
                      ⚠️ OVERDUE ALERT
                    </p>
                    <p className="text-sm text-red-600">
                      <strong>{selectedStudent.daysOverdue}</strong> days
                      overdue
                    </p>
                  </div>

                  {/* Recent Payments */}
                  {selectedStudent.paymentHistory.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-gray-700 mb-2">
                        RECENT PAYMENTS
                      </p>
                      <div className="space-y-2 max-h-32 overflow-y-auto">
                        {selectedStudent.paymentHistory
                          .slice(0, 3)
                          .map((payment, idx) => (
                            <div
                              key={idx}
                              className="flex justify-between text-xs p-2 bg-gray-50 rounded"
                            >
                              <span className="text-gray-600">
                                {new Date(payment.date).toLocaleDateString()}
                              </span>
                              <span className="font-semibold text-green-600">
                                ৳{payment.amount.toLocaleString()}
                              </span>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="pt-4 border-t border-gray-200 space-y-2">
                    <Link
                      href={`/finance/payment/${selectedStudent.studentId}`}
                    >
                      <button className="w-full px-3 py-2 bg-green-600 text-white text-sm rounded font-medium hover:bg-green-700 transition flex items-center gap-2 justify-center">
                        <DollarSign className="w-4 h-4" />
                        Record Payment
                      </button>
                    </Link>

                    <button
                      onClick={() => sendReminder(selectedStudent.email)}
                      className="w-full px-3 py-2 bg-blue-600 text-white text-sm rounded font-medium hover:bg-blue-700 transition flex items-center gap-2 justify-center"
                    >
                      <Send className="w-4 h-4" />
                      Send Reminder
                    </button>

                    <button className="w-full px-3 py-2 bg-purple-600 text-white text-sm rounded font-medium hover:bg-purple-700 transition flex items-center gap-2 justify-center">
                      <MessageSquare className="w-4 h-4" />
                      Send SMS
                    </button>

                    <button
                      onClick={() => setSelectedStudent(null)}
                      className="w-full px-3 py-2 bg-gray-200 text-gray-700 text-sm rounded font-medium hover:bg-gray-300 transition"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </CardBody>
            </Card>
          ) : (
            <Card>
              <CardBody>
                <div className="text-center py-6">
                  <AlertTriangle className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">
                    Select a student to view details
                  </p>
                </div>
              </CardBody>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
