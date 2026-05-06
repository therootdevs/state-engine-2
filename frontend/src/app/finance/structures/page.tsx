'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useApi, useMutation } from '@/hooks/useApi';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { Button } from '@/components/Button';
import { Input, Select } from '@/components/Input';
import { Alert } from '@/components/Alert';
import apiClient from '@/lib/api';

interface AcademicYear {
  id: string;
  name: string;
}

interface StudentItem {
  id: string;
  registrationNo: string;
  name: string;
}

interface FeeInstallment {
  installmentNumber: number;
  amount: number;
  dueDate: string;
  label?: string;
}

interface FeeStructure {
  id: string;
  name: string;
  category: string;
  totalAmount: number;
  admissionRoute?: string;
  studyYear?: string;
  academicYear?: AcademicYear;
  installments?: FeeInstallment[];
}

interface FeeDiscount {
  id: string;
  name: string;
  discountType: string;
  amount: number;
  studentProfile?: {
    registrationNo?: string;
    user?: {
      firstName?: string;
      lastName?: string;
    };
  };
  academicYear?: AcademicYear;
}

interface FeePolicy {
  id: string;
  category: 'GENERAL' | 'SC_ST' | 'OBC';
  defaultAmount: number;
  isActive: boolean;
}

export default function FeeStructuresPage() {
  const [structureName, setStructureName] = useState('');
  const [category, setCategory] = useState('GENERAL');
  const [admissionRoute, setAdmissionRoute] = useState('');
  const [studyYear, setStudyYear] = useState('');
  const [academicYearId, setAcademicYearId] = useState('');
  const [totalAmount, setTotalAmount] = useState('');
  const [installment1Amount, setInstallment1Amount] = useState('');
  const [installment1Date, setInstallment1Date] = useState('');
  const [installment2Amount, setInstallment2Amount] = useState('');
  const [installment2Date, setInstallment2Date] = useState('');

  const [discountName, setDiscountName] = useState('');
  const [discountStudentId, setDiscountStudentId] = useState('');
  const [discountAcademicYearId, setDiscountAcademicYearId] = useState('');
  const [discountType, setDiscountType] = useState('FLAT');
  const [discountAmount, setDiscountAmount] = useState('');

  const [notice, setNotice] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const { data: years } = useApi<AcademicYear[]>('/academics/academic-years');
  const { data: students } = useApi<StudentItem[]>(
    '/students/enhanced/list?take=500&skip=0',
  );
  const { data: structures, refetch: refetchStructures } = useApi<
    FeeStructure[]
  >('/finance/fee-structures');
  const { data: discounts, refetch: refetchDiscounts } = useApi<FeeDiscount[]>(
    '/finance/fee-discounts',
  );
  const { data: feePolicies, refetch: refetchPolicies } = useApi<FeePolicy[]>(
    '/finance/fee-policies',
  );

  const { mutate: createStructure, loading: creatingStructure } = useMutation<
    any,
    any
  >('post', '/finance/fee-structures');
  const { mutate: createDiscount, loading: creatingDiscount } = useMutation<
    any,
    any
  >('post', '/finance/fee-discounts');

  const studentRows = useMemo(() => students || [], [students]);

  const onUpdatePolicy = async (categoryToUpdate: FeePolicy['category']) => {
    setNotice(null);
    const candidate = (feePolicies || []).find(
      (policy) => policy.category === categoryToUpdate,
    );

    if (!candidate) {
      setNotice({
        type: 'error',
        message: `Fee policy for ${categoryToUpdate} not found.`,
      });
      return;
    }

    const amountInput = window.prompt(
      `Enter default amount for ${categoryToUpdate}`,
      String(candidate.defaultAmount || 0),
    );

    if (amountInput === null) return;
    const parsed = Number(amountInput);
    if (!Number.isFinite(parsed) || parsed < 0) {
      setNotice({
        type: 'error',
        message: 'Please enter a valid non-negative amount.',
      });
      return;
    }

    try {
      await apiClient.put(`/finance/fee-policies/${categoryToUpdate}`, {
        amount: parsed,
        isActive: candidate.isActive,
      });
      setNotice({
        type: 'success',
        message: `${categoryToUpdate} fee policy updated successfully.`,
      });
      await refetchPolicies();
    } catch (err: any) {
      const message = Array.isArray(err?.message)
        ? err.message.join(', ')
        : err?.message || 'Failed to update fee policy';
      setNotice({ type: 'error', message });
    }
  };

  const onCreateStructure = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);

    if (!structureName || !category || !totalAmount) {
      setNotice({
        type: 'error',
        message: 'Name, category and total amount are required.',
      });
      return;
    }

    const installments = [
      installment1Amount && installment1Date
        ? {
            installmentNumber: 1,
            amount: Number(installment1Amount),
            dueDate: new Date(installment1Date).toISOString(),
            label: 'Installment 1',
          }
        : null,
      installment2Amount && installment2Date
        ? {
            installmentNumber: 2,
            amount: Number(installment2Amount),
            dueDate: new Date(installment2Date).toISOString(),
            label: 'Installment 2',
          }
        : null,
    ].filter(Boolean);

    try {
      await createStructure({
        name: structureName,
        category,
        admissionRoute: admissionRoute || undefined,
        studyYear: studyYear || undefined,
        academicYearId: academicYearId || undefined,
        totalAmount: Number(totalAmount),
        installments,
      });
      setNotice({
        type: 'success',
        message: 'Fee structure created successfully.',
      });
      setStructureName('');
      setTotalAmount('');
      setInstallment1Amount('');
      setInstallment1Date('');
      setInstallment2Amount('');
      setInstallment2Date('');
      await refetchStructures();
    } catch (err: any) {
      const message = Array.isArray(err?.message)
        ? err.message.join(', ')
        : err?.message || 'Failed to create fee structure';
      setNotice({ type: 'error', message });
    }
  };

  const onCreateDiscount = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);

    if (!discountName || !discountStudentId || !discountAmount) {
      setNotice({
        type: 'error',
        message: 'Discount name, student and amount are required.',
      });
      return;
    }

    try {
      await createDiscount({
        name: discountName,
        studentId: discountStudentId,
        academicYearId: discountAcademicYearId || undefined,
        discountType,
        amount: Number(discountAmount),
      });
      setNotice({
        type: 'success',
        message: 'Fee discount created successfully.',
      });
      setDiscountName('');
      setDiscountAmount('');
      await refetchDiscounts();
    } catch (err: any) {
      const message = Array.isArray(err?.message)
        ? err.message.join(', ')
        : err?.message || 'Failed to create discount';
      setNotice({ type: 'error', message });
    }
  };

  return (
    <ProtectedRoute>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-neutral-900">
              Fee Structures & Discounts
            </h1>
            <p className="text-neutral-600 mt-1">
              Configure policy templates and student-level concessions.
            </p>
          </div>
          <Link href="/finance">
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

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
          <Card>
            <CardHeader
              title="Create Fee Structure"
              subtitle="Backend: POST /finance/fee-structures"
            />
            <CardBody>
              <form className="space-y-3" onSubmit={onCreateStructure}>
                <Input
                  label="Name"
                  value={structureName}
                  onChange={(e) => setStructureName(e.target.value)}
                  required
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <Select
                    label="Category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    options={[
                      { value: 'GENERAL', label: 'GENERAL' },
                      { value: 'SC_ST', label: 'SC_ST' },
                      { value: 'OBC', label: 'OBC' },
                    ]}
                  />
                  <Input
                    label="Total Amount"
                    type="number"
                    min={0}
                    value={totalAmount}
                    onChange={(e) => setTotalAmount(e.target.value)}
                    required
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <Select
                    label="Academic Year"
                    value={academicYearId}
                    onChange={(e) => setAcademicYearId(e.target.value)}
                    options={[
                      { value: '', label: 'Optional' },
                      ...(years || []).map((y) => ({
                        value: y.id,
                        label: y.name,
                      })),
                    ]}
                  />
                  <Select
                    label="Admission Route"
                    value={admissionRoute}
                    onChange={(e) => setAdmissionRoute(e.target.value)}
                    options={[
                      { value: '', label: 'Optional' },
                      { value: 'FIRST_YEAR', label: 'FIRST_YEAR' },
                      { value: 'DSE', label: 'DSE' },
                    ]}
                  />
                  <Select
                    label="Study Year"
                    value={studyYear}
                    onChange={(e) => setStudyYear(e.target.value)}
                    options={[
                      { value: '', label: 'Optional' },
                      { value: 'FIRST', label: 'FIRST' },
                      { value: 'SECOND', label: 'SECOND' },
                      { value: 'THIRD', label: 'THIRD' },
                      { value: 'FINAL', label: 'FINAL' },
                    ]}
                  />
                </div>

                <div className="rounded-lg border border-neutral-200 p-3">
                  <p className="text-sm font-semibold text-neutral-800 mb-2">
                    Installments (Optional)
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Input
                      label="Installment 1 Amount"
                      type="number"
                      min={0}
                      value={installment1Amount}
                      onChange={(e) => setInstallment1Amount(e.target.value)}
                    />
                    <Input
                      label="Installment 1 Due Date"
                      type="date"
                      value={installment1Date}
                      onChange={(e) => setInstallment1Date(e.target.value)}
                    />
                    <Input
                      label="Installment 2 Amount"
                      type="number"
                      min={0}
                      value={installment2Amount}
                      onChange={(e) => setInstallment2Amount(e.target.value)}
                    />
                    <Input
                      label="Installment 2 Due Date"
                      type="date"
                      value={installment2Date}
                      onChange={(e) => setInstallment2Date(e.target.value)}
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  isLoading={creatingStructure}
                  disabled={creatingStructure}
                >
                  Create Structure
                </Button>
              </form>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Create Fee Discount"
              subtitle="Backend: POST /finance/fee-discounts"
            />
            <CardBody>
              <form className="space-y-3" onSubmit={onCreateDiscount}>
                <Input
                  label="Discount Name"
                  value={discountName}
                  onChange={(e) => setDiscountName(e.target.value)}
                  required
                />
                <Select
                  label="Student"
                  value={discountStudentId}
                  onChange={(e) => setDiscountStudentId(e.target.value)}
                  options={[
                    { value: '', label: 'Select Student' },
                    ...studentRows.map((s) => ({
                      value: s.id,
                      label: `${s.name} (${s.registrationNo})`,
                    })),
                  ]}
                />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <Select
                    label="Academic Year"
                    value={discountAcademicYearId}
                    onChange={(e) => setDiscountAcademicYearId(e.target.value)}
                    options={[
                      { value: '', label: 'Optional' },
                      ...(years || []).map((y) => ({
                        value: y.id,
                        label: y.name,
                      })),
                    ]}
                  />
                  <Select
                    label="Discount Type"
                    value={discountType}
                    onChange={(e) => setDiscountType(e.target.value)}
                    options={[
                      { value: 'FLAT', label: 'FLAT' },
                      { value: 'PERCENT', label: 'PERCENT' },
                    ]}
                  />
                  <Input
                    label="Amount"
                    type="number"
                    min={0}
                    value={discountAmount}
                    onChange={(e) => setDiscountAmount(e.target.value)}
                  />
                </div>
                <Button
                  type="submit"
                  isLoading={creatingDiscount}
                  disabled={creatingDiscount}
                >
                  Create Discount
                </Button>
              </form>
            </CardBody>
          </Card>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
          <Card>
            <CardHeader
              title="Fee Structures"
              subtitle={`${(structures || []).length} record(s)`}
            />
            <CardBody>
              {!(structures || []).length ? (
                <p className="text-neutral-600">No fee structures found.</p>
              ) : (
                <div className="space-y-2">
                  {(structures || []).map((s) => (
                    <div
                      key={s.id}
                      className="rounded-lg border border-neutral-200 p-3 text-sm"
                    >
                      <p className="font-semibold text-neutral-900">{s.name}</p>
                      <p className="text-neutral-700">
                        {s.category} | {s.totalAmount.toLocaleString()} |{' '}
                        {s.academicYear?.name || 'No year'}
                      </p>
                      <p className="text-neutral-600">
                        Installments: {(s.installments || []).length}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Fee Discounts"
              subtitle={`${(discounts || []).length} record(s)`}
            />
            <CardBody>
              {!(discounts || []).length ? (
                <p className="text-neutral-600">No fee discounts found.</p>
              ) : (
                <div className="space-y-2">
                  {(discounts || []).map((d) => (
                    <div
                      key={d.id}
                      className="rounded-lg border border-neutral-200 p-3 text-sm"
                    >
                      <p className="font-semibold text-neutral-900">{d.name}</p>
                      <p className="text-neutral-700">
                        {d.discountType} | {d.amount.toLocaleString()} |{' '}
                        {d.academicYear?.name || 'No year'}
                      </p>
                      <p className="text-neutral-600">
                        {d.studentProfile?.registrationNo || '-'} |{' '}
                        {d.studentProfile?.user?.firstName || ''}{' '}
                        {d.studentProfile?.user?.lastName || ''}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>
        </div>

        <Card>
          <CardHeader
            title="Fee Policies"
            subtitle="Backend: GET/PUT /finance/fee-policies"
          />
          <CardBody>
            {!(feePolicies || []).length ? (
              <p className="text-neutral-600">No fee policies found.</p>
            ) : (
              <div className="space-y-2">
                {(feePolicies || []).map((policy) => (
                  <div
                    key={policy.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-neutral-200 p-3 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-neutral-900">
                        {policy.category}
                      </p>
                      <p className="text-neutral-700">
                        Default Amount: {policy.defaultAmount.toLocaleString()}
                      </p>
                      <p className="text-neutral-600">
                        Status: {policy.isActive ? 'ACTIVE' : 'INACTIVE'}
                      </p>
                    </div>
                    <Button
                      variant="secondary"
                      onClick={() => onUpdatePolicy(policy.category)}
                    >
                      Update Amount
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </ProtectedRoute>
  );
}
