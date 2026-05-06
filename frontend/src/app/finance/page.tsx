'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useApi, useMutation } from '@/hooks/useApi';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { Button } from '@/components/Button';
import { Input, Select } from '@/components/Input';
import { Alert } from '@/components/Alert';
import { Modal } from '@/components/Modal';
import apiClient from '@/lib/api';
import { Plus } from 'lucide-react';

type FeeStatus = 'PENDING' | 'PAID' | 'PARTIAL' | 'OVERDUE';

interface FeeDemandApi {
  id: string;
  studentId: string;
  amount: number;
  dueDate: string;
  status: FeeStatus;
  description?: string;
  studentProfile?: {
    registrationNo?: string;
    user?: {
      firstName?: string;
      lastName?: string;
      email?: string;
    };
  };
}

interface FeePaymentApi {
  id: string;
  studentId: string;
  amount: number;
  paymentDate: string;
  paymentMethod: string;
  approvalStatus?: 'PENDING' | 'APPROVED' | 'REJECTED';
  transactionId?: string;
  remarks?: string;
}

interface ListResponse<T> {
  data: T[];
  pagination?: {
    total: number;
    skip: number;
    take: number;
  };
}

interface SectionItem {
  id: string;
  name: string;
  academicYear?: string;
  departmentId?: string;
  department?: {
    id: string;
    name: string;
  };
}

interface RosterStudent {
  id: string;
  registrationNo: string;
  name: string;
  rollNumber: number;
}

export default function FinancePage() {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState<'ALL' | FeeStatus>('ALL');
  const [selectedAcademicYear, setSelectedAcademicYear] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [selectedStudent, setSelectedStudent] = useState('');
  const [selectedDemand, setSelectedDemand] = useState<FeeDemandApi | null>(
    null,
  );
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [transactionId, setTransactionId] = useState('');
  const [remarks, setRemarks] = useState('');
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingDemand, setEditingDemand] = useState<FeeDemandApi | null>(null);
  const [editAmount, setEditAmount] = useState('');
  const [editDueDate, setEditDueDate] = useState('');
  const [editStatus, setEditStatus] = useState<FeeStatus>('PENDING');
  const [editDescription, setEditDescription] = useState('');
  const [updatingDemand, setUpdatingDemand] = useState(false);
  const [deletingDemandId, setDeletingDemandId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const {
    data: demandsResponse,
    loading,
    error,
    refetch,
  } = useApi<ListResponse<FeeDemandApi>>(
    '/finance/fee-demands?take=300&skip=0',
  );
  const { data: sections } = useApi<SectionItem[]>(
    '/academics/sections?take=500&skip=0',
  );
  const { data: studentsResponse, loading: studentsLoading } = useApi<
    RosterStudent[]
  >(
    selectedSection
      ? `/students/enhanced/list?section=${selectedSection}&take=500&skip=0`
      : null,
  );

  const { data: paymentsResponse } = useApi<ListResponse<FeePaymentApi>>(
    '/finance/payments?take=500&skip=0',
  );
  const { data: approvedPaymentsResponse } = useApi<
    ListResponse<FeePaymentApi>
  >('/finance/payments?approvalStatus=APPROVED&take=500&skip=0');

  const { mutate: recordPayment, loading: recordingPayment } = useMutation<
    any,
    any
  >('post', '/finance/payments');

  const demands = useMemo(
    () =>
      Array.isArray(demandsResponse)
        ? demandsResponse
        : demandsResponse?.data || [],
    [demandsResponse],
  );
  const payments = useMemo(
    () =>
      Array.isArray(paymentsResponse)
        ? paymentsResponse
        : paymentsResponse?.data || [],
    [paymentsResponse],
  );
  const approvedPayments = useMemo(
    () =>
      Array.isArray(approvedPaymentsResponse)
        ? approvedPaymentsResponse
        : approvedPaymentsResponse?.data || [],
    [approvedPaymentsResponse],
  );
  const sectionStudents = useMemo(
    () => studentsResponse || [],
    [studentsResponse],
  );

  const availableAcademicYears = useMemo(() => {
    const years = new Set<string>();
    (sections || []).forEach((s) => {
      if (s.academicYear) years.add(s.academicYear);
    });
    return Array.from(years).sort();
  }, [sections]);

  const departmentOptions = useMemo(() => {
    const map = new Map<string, string>();
    (sections || []).forEach((s) => {
      if (s.department?.id) map.set(s.department.id, s.department.name);
    });
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [sections]);

  const filteredSections = useMemo(() => {
    return (sections || []).filter((s) => {
      if (selectedAcademicYear && s.academicYear !== selectedAcademicYear)
        return false;
      if (selectedDepartment && s.departmentId !== selectedDepartment)
        return false;
      return true;
    });
  }, [sections, selectedAcademicYear, selectedDepartment]);

  const visibleDemands = useMemo(() => {
    const sectionStudentIds = new Set(sectionStudents.map((s) => s.id));

    return demands.filter((d) => {
      if (statusFilter !== 'ALL' && d.status !== statusFilter) return false;
      if (selectedSection && !sectionStudentIds.has(d.studentId)) return false;
      if (selectedStudent && d.studentId !== selectedStudent) return false;
      return true;
    });
  }, [
    demands,
    statusFilter,
    sectionStudents,
    selectedSection,
    selectedStudent,
  ]);

  const stats = useMemo(() => {
    const totalDemanded = demands.reduce((s, d) => s + d.amount, 0);
    const totalCollected = approvedPayments.reduce((s, p) => s + p.amount, 0);
    const pendingAmount = Math.max(totalDemanded - totalCollected, 0);
    const overdueCount = demands.filter((d) => d.status === 'OVERDUE').length;
    const pendingSubmissionCount = payments.filter(
      (p) => p.approvalStatus === 'PENDING',
    ).length;

    return {
      totalDemanded,
      totalCollected,
      pendingAmount,
      overdueCount,
      pendingSubmissionCount,
    };
  }, [demands, payments, approvedPayments]);

  const paymentHistoryForSelected = useMemo(() => {
    if (!selectedDemand) return [];
    return payments
      .filter((p) => p.studentId === selectedDemand.studentId)
      .sort((a, b) => +new Date(b.paymentDate) - +new Date(a.paymentDate));
  }, [payments, selectedDemand]);

  const latestPaymentByStudent = useMemo(() => {
    const map: Record<string, FeePaymentApi> = {};
    for (const payment of payments) {
      const current = map[payment.studentId];
      if (
        !current ||
        +new Date(payment.paymentDate) > +new Date(current.paymentDate)
      ) {
        map[payment.studentId] = payment;
      }
    }
    return map;
  }, [payments]);

  const openPaymentModal = (demand: FeeDemandApi) => {
    setSelectedDemand(demand);
    setPaymentAmount('');
    setPaymentMethod('CASH');
    setTransactionId('');
    setRemarks('');
    setFeedback(null);
    setShowPaymentModal(true);
  };

  const openEditModal = (demand: FeeDemandApi) => {
    setEditingDemand(demand);
    setEditAmount(String(demand.amount));
    setEditDueDate(new Date(demand.dueDate).toISOString().split('T')[0] || '');
    setEditStatus(demand.status);
    setEditDescription(demand.description || '');
    setShowEditModal(true);
    setFeedback(null);
  };

  const handleUpdateDemand = async () => {
    if (!editingDemand) return;

    setUpdatingDemand(true);
    try {
      await apiClient.put(`/finance/fee-demands/${editingDemand.id}`, {
        amount: Number(editAmount),
        dueDate: editDueDate,
        status: editStatus,
        description: editDescription || undefined,
      });

      setShowEditModal(false);
      setEditingDemand(null);
      setFeedback({
        type: 'success',
        message: 'Fee demand updated successfully',
      });
      refetch();
    } catch (err: any) {
      const message = Array.isArray(err?.message)
        ? err.message.join(', ')
        : err?.message || 'Failed to update fee demand';
      setFeedback({ type: 'error', message });
    } finally {
      setUpdatingDemand(false);
    }
  };

  const handleDeleteDemand = async (demand: FeeDemandApi) => {
    const ok = window.confirm(
      `Delete fee demand for ${demand.studentProfile?.registrationNo || 'this student'}?`,
    );
    if (!ok) return;

    setDeletingDemandId(demand.id);
    setFeedback(null);
    try {
      await apiClient.delete(`/finance/fee-demands/${demand.id}`);
      setFeedback({
        type: 'success',
        message: 'Fee demand deleted successfully',
      });
      refetch();
    } catch (err: any) {
      const message = Array.isArray(err?.message)
        ? err.message.join(', ')
        : err?.message || 'Failed to delete fee demand';
      setFeedback({ type: 'error', message });
    } finally {
      setDeletingDemandId(null);
    }
  };

  const handleRecordPayment = async () => {
    if (!selectedDemand) return;

    try {
      await recordPayment({
        studentId: selectedDemand.studentId,
        amount: Number(paymentAmount),
        paymentMethod,
        transactionId: transactionId || undefined,
        remarks: remarks || undefined,
      });

      setFeedback({
        type: 'success',
        message: 'Payment recorded successfully',
      });
      setShowPaymentModal(false);
      refetch();
    } catch (err: any) {
      const message = Array.isArray(err?.message)
        ? err.message.join(', ')
        : err?.message || 'Failed to record payment';
      setFeedback({ type: 'error', message });
    }
  };

  const statusClass = (status: FeeStatus) => {
    if (status === 'PAID') return 'bg-green-100 text-green-800';
    if (status === 'OVERDUE') return 'bg-red-100 text-red-800';
    if (status === 'PARTIAL') return 'bg-blue-100 text-blue-800';
    return 'bg-yellow-100 text-yellow-800';
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-neutral-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h1 className="text-4xl font-bold text-neutral-900">
                Finance Management
              </h1>
              <p className="text-neutral-600 mt-2">
                Fee demands, payments, and collection tracking
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                onClick={() => router.push('/finance/receipts')}
              >
                Receipts
              </Button>
              <Button
                variant="secondary"
                onClick={() => router.push('/finance/ledger')}
              >
                Ledger
              </Button>
              <Button
                variant="secondary"
                onClick={() => router.push('/finance/defaulters')}
              >
                Defaulters
              </Button>
              <Button
                variant="secondary"
                onClick={() => router.push('/finance/components')}
              >
                Components
              </Button>
              <Button
                variant="secondary"
                onClick={() => router.push('/finance/structures')}
              >
                Structures & Discounts
              </Button>
              <Button
                variant="secondary"
                onClick={() => router.push('/finance/invoices')}
              >
                Invoices & Aging
              </Button>
              <Button onClick={() => router.push('/finance/new-fee')}>
                <Plus className="w-4 h-4 mr-2" />
                New Fee Demand
              </Button>
            </div>
          </div>

          {feedback && (
            <div className="mb-4">
              <Alert
                type={feedback.type}
                message={feedback.message}
                autoClose={false}
                onClose={() => setFeedback(null)}
              />
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
            <Card>
              <CardBody>
                <p className="text-sm text-neutral-600">Total Demanded</p>
                <p className="text-2xl font-bold text-neutral-900 mt-2">
                  {stats.totalDemanded.toLocaleString()}
                </p>
              </CardBody>
            </Card>
            <Card>
              <CardBody>
                <p className="text-sm text-neutral-600">Total Collected</p>
                <p className="text-2xl font-bold text-green-700 mt-2">
                  {stats.totalCollected.toLocaleString()}
                </p>
              </CardBody>
            </Card>
            <Card>
              <CardBody>
                <p className="text-sm text-neutral-600">Pending Amount</p>
                <p className="text-2xl font-bold text-yellow-700 mt-2">
                  {stats.pendingAmount.toLocaleString()}
                </p>
              </CardBody>
            </Card>
            <Card>
              <CardBody>
                <p className="text-sm text-neutral-600">Overdue Demands</p>
                <p className="text-2xl font-bold text-red-700 mt-2">
                  {stats.overdueCount}
                </p>
              </CardBody>
            </Card>
            <Card>
              <CardBody>
                <p className="text-sm text-neutral-600">Pending Approvals</p>
                <p className="text-2xl font-bold text-blue-700 mt-2">
                  {stats.pendingSubmissionCount}
                </p>
              </CardBody>
            </Card>
          </div>

          <Card className="mb-6">
            <CardBody>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                <Select
                  value={selectedAcademicYear}
                  onChange={(e) => {
                    setSelectedAcademicYear(e.target.value);
                    setSelectedSection('');
                    setSelectedStudent('');
                  }}
                  options={[
                    { value: '', label: 'All Academic Years' },
                    ...availableAcademicYears.map((year) => ({
                      value: year,
                      label: year,
                    })),
                  ]}
                />

                <Select
                  value={selectedDepartment}
                  onChange={(e) => {
                    setSelectedDepartment(e.target.value);
                    setSelectedSection('');
                    setSelectedStudent('');
                  }}
                  options={[
                    { value: '', label: 'All Departments' },
                    ...departmentOptions.map((d) => ({
                      value: d.id,
                      label: d.name,
                    })),
                  ]}
                />

                <Select
                  value={selectedSection}
                  onChange={(e) => {
                    setSelectedSection(e.target.value);
                    setSelectedStudent('');
                  }}
                  options={[
                    { value: '', label: 'All Sections' },
                    ...filteredSections.map((s) => ({
                      value: s.id,
                      label: `${s.name} - ${s.department?.name || ''}`,
                    })),
                  ]}
                />

                <Select
                  value={selectedStudent}
                  onChange={(e) => setSelectedStudent(e.target.value)}
                  options={[
                    {
                      value: '',
                      label: selectedSection
                        ? studentsLoading
                          ? 'Loading students...'
                          : 'All Students'
                        : 'Select Section First',
                    },
                    ...sectionStudents.map((s) => ({
                      value: s.id,
                      label: `${s.name} (${s.registrationNo})`,
                    })),
                  ]}
                  disabled={!selectedSection}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
                <Select
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as 'ALL' | FeeStatus)
                  }
                  options={[
                    { value: 'ALL', label: 'All Statuses' },
                    { value: 'PENDING', label: 'Pending' },
                    { value: 'PARTIAL', label: 'Partial' },
                    { value: 'PAID', label: 'Paid' },
                    { value: 'OVERDUE', label: 'Overdue' },
                  ]}
                />
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Fee Demands"
              subtitle={`${visibleDemands.length} records`}
            />
            <CardBody>
              {error && (
                <Alert type="error" message={error.message} autoClose={false} />
              )}
              {loading ? (
                <p className="text-neutral-600">Loading fee demands...</p>
              ) : visibleDemands.length === 0 ? (
                <p className="text-neutral-600">No fee demands found.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-neutral-200">
                        <th className="text-left px-3 py-2">Student</th>
                        <th className="text-left px-3 py-2">Description</th>
                        <th className="text-right px-3 py-2">Amount</th>
                        <th className="text-left px-3 py-2">Due Date</th>
                        <th className="text-center px-3 py-2">Status</th>
                        <th className="text-center px-3 py-2">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleDemands.map((demand) => {
                        const name =
                          `${demand.studentProfile?.user?.firstName || ''} ${demand.studentProfile?.user?.lastName || ''}`.trim() ||
                          'Student';
                        const latestPayment =
                          latestPaymentByStudent[demand.studentId];
                        return (
                          <tr
                            key={demand.id}
                            className="border-b border-neutral-100"
                          >
                            <td className="px-3 py-3">
                              <p className="font-medium text-neutral-900">
                                {name}
                              </p>
                              <p className="text-xs text-neutral-600">
                                {demand.studentProfile?.registrationNo || '-'}
                              </p>
                            </td>
                            <td className="px-3 py-3 text-neutral-700">
                              {demand.description || '-'}
                            </td>
                            <td className="px-3 py-3 text-right font-semibold">
                              {demand.amount.toLocaleString()}
                            </td>
                            <td className="px-3 py-3">
                              {new Date(demand.dueDate).toLocaleDateString()}
                            </td>
                            <td className="px-3 py-3 text-center">
                              <span
                                className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${statusClass(demand.status)}`}
                              >
                                {demand.status}
                              </span>
                            </td>
                            <td className="px-3 py-3 text-center">
                              <div className="flex items-center justify-center gap-1">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => openPaymentModal(demand)}
                                  disabled={demand.status === 'PAID'}
                                >
                                  Pay
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => openEditModal(demand)}
                                >
                                  Edit
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => handleDeleteDemand(demand)}
                                  isLoading={deletingDemandId === demand.id}
                                >
                                  Delete
                                </Button>
                                {latestPayment && (
                                  <Link
                                    href={`/finance/receipts/${latestPayment.id}`}
                                  >
                                    <Button size="sm" variant="ghost">
                                      Print Receipt
                                    </Button>
                                  </Link>
                                )}
                              </div>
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

          {showPaymentModal && selectedDemand && (
            <Modal
              isOpen={showPaymentModal}
              onClose={() => setShowPaymentModal(false)}
              title="Record Payment"
            >
              <div className="space-y-4 py-2">
                <div className="p-3 rounded-lg bg-neutral-50 border border-neutral-200">
                  <p className="text-sm text-neutral-600">Selected Student</p>
                  <p className="font-semibold">
                    {selectedDemand.studentProfile?.user?.firstName || ''}{' '}
                    {selectedDemand.studentProfile?.user?.lastName || ''}
                  </p>
                  <p className="text-sm text-neutral-600 mt-1">
                    Demand: {selectedDemand.amount.toLocaleString()}
                  </p>
                </div>

                <Input
                  label="Amount"
                  type="number"
                  min={0.01}
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  required
                />

                <Select
                  label="Payment Method"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  options={[
                    { value: 'CASH', label: 'CASH' },
                    { value: 'CHEQUE', label: 'CHEQUE' },
                    { value: 'ONLINE', label: 'ONLINE' },
                    { value: 'BANK_TRANSFER', label: 'BANK_TRANSFER' },
                  ]}
                />

                <Input
                  label="Transaction Reference"
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  placeholder="Optional"
                />

                <Input
                  label="Remarks"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Optional"
                />

                {paymentHistoryForSelected.length > 0 && (
                  <div className="border border-neutral-200 rounded-lg p-3">
                    <p className="text-sm font-semibold mb-2">
                      Recent Payments For This Student
                    </p>
                    <div className="space-y-1 max-h-28 overflow-auto text-sm">
                      {paymentHistoryForSelected.slice(0, 5).map((payment) => (
                        <div
                          key={payment.id}
                          className="flex justify-between text-neutral-700"
                        >
                          <span>
                            {new Date(payment.paymentDate).toLocaleDateString()}{' '}
                            - {payment.paymentMethod}
                          </span>
                          <div className="flex items-center gap-2">
                            <span>{payment.amount.toLocaleString()}</span>
                            <Link href={`/finance/receipts/${payment.id}`}>
                              <Button size="sm" variant="ghost">
                                Receipt
                              </Button>
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    variant="secondary"
                    onClick={() => setShowPaymentModal(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleRecordPayment}
                    isLoading={recordingPayment}
                    disabled={!paymentAmount || Number(paymentAmount) <= 0}
                  >
                    Save Payment
                  </Button>
                </div>
              </div>
            </Modal>
          )}

          {showEditModal && editingDemand && (
            <Modal
              isOpen={showEditModal}
              onClose={() => setShowEditModal(false)}
              title="Edit Fee Demand"
            >
              <div className="space-y-4 py-2">
                <Input
                  label="Amount"
                  type="number"
                  min={1}
                  value={editAmount}
                  onChange={(e) => setEditAmount(e.target.value)}
                  required
                />

                <Input
                  label="Due Date"
                  type="date"
                  value={editDueDate}
                  onChange={(e) => setEditDueDate(e.target.value)}
                  required
                />

                <Select
                  label="Status"
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as FeeStatus)}
                  options={[
                    { value: 'PENDING', label: 'PENDING' },
                    { value: 'PARTIAL', label: 'PARTIAL' },
                    { value: 'PAID', label: 'PAID' },
                    { value: 'OVERDUE', label: 'OVERDUE' },
                  ]}
                />

                <Input
                  label="Description"
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                />

                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    variant="secondary"
                    onClick={() => setShowEditModal(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleUpdateDemand}
                    isLoading={updatingDemand}
                    disabled={
                      !editAmount || Number(editAmount) <= 0 || !editDueDate
                    }
                  >
                    Save Changes
                  </Button>
                </div>
              </div>
            </Modal>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
