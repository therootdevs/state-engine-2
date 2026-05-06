'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useApi, useMutation } from '@/hooks/useApi';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { Button } from '@/components/Button';
import { Select } from '@/components/Input';
import { Alert } from '@/components/Alert';
import { AlertTriangle, ArrowLeft, Mail, Phone } from 'lucide-react';

interface Defaulter {
  studentId: string;
  registrationNo: string;
  name: string;
  email: string;
  phone?: string;
  class: string;
  totalFees: number;
  paidFees: number;
  pendingFees: number;
  daysOverdue: number;
  status: 'critical' | 'warning' | 'due';
}

interface DefaultersPayload {
  data: {
    defaulters: Defaulter[];
    stats: {
      totalStudents: number;
      totalOutstanding: number;
      criticalDefaulters: number;
      warningDefaulters: number;
      collectionPercentage: number;
      averageOverdueDays: number;
    };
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

export default function FinanceDefaultersPage() {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith('/admin');
  const financeHomePath = isAdminRoute ? '/admin/finance' : '/finance';
  const [filter, setFilter] = useState<'all' | 'critical' | 'warning' | 'due'>(
    'all',
  );
  const [selectedAcademicYear, setSelectedAcademicYear] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [selectedStudent, setSelectedStudent] = useState('');
  const [notice, setNotice] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const { data, loading, error } = useApi<DefaultersPayload>(
    '/finance/defaulters',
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
  const { mutate: sendReminder, loading: reminding } = useMutation<any, any>(
    'post',
    '/finance/defaulters/send-reminder',
  );

  const defaulters = useMemo(() => data?.data?.defaulters || [], [data]);
  const stats = data?.data?.stats;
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

  const filteredDefaulters = useMemo(() => {
    const sectionStudentIds = new Set(sectionStudents.map((s) => s.id));

    return defaulters.filter((d) => {
      if (filter !== 'all' && d.status !== filter) return false;
      if (selectedSection && !sectionStudentIds.has(d.studentId)) return false;
      if (selectedStudent && d.studentId !== selectedStudent) return false;
      return true;
    });
  }, [defaulters, filter, sectionStudents, selectedSection, selectedStudent]);

  const handleReminder = async (d: Defaulter) => {
    setNotice(null);
    try {
      await sendReminder({
        email: d.email,
        studentName: d.name,
        pendingAmount: d.pendingFees,
      });
      setNotice({ type: 'success', message: `Reminder sent to ${d.name}` });
    } catch (err: any) {
      const message = Array.isArray(err?.message)
        ? err.message.join(', ')
        : err?.message || 'Failed to send reminder';
      setNotice({ type: 'error', message });
    }
  };

  const statusClass = (status: Defaulter['status']) => {
    if (status === 'critical') return 'bg-red-100 text-red-800';
    if (status === 'warning') return 'bg-yellow-100 text-yellow-800';
    return 'bg-blue-100 text-blue-800';
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-neutral-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-neutral-900">
                Defaulters
              </h1>
              <p className="text-neutral-600 mt-2">
                Students with pending or overdue fees
              </p>
            </div>
            <Link href={financeHomePath}>
              <Button variant="secondary">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back To Finance
              </Button>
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

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <Card>
              <CardBody>
                <p className="text-sm text-neutral-600">Outstanding</p>
                <p className="text-2xl font-bold mt-2">
                  {stats?.totalOutstanding?.toLocaleString() || 0}
                </p>
              </CardBody>
            </Card>
            <Card>
              <CardBody>
                <p className="text-sm text-neutral-600">Critical</p>
                <p className="text-2xl font-bold text-red-700 mt-2">
                  {stats?.criticalDefaulters || 0}
                </p>
              </CardBody>
            </Card>
            <Card>
              <CardBody>
                <p className="text-sm text-neutral-600">Warning</p>
                <p className="text-2xl font-bold text-yellow-700 mt-2">
                  {stats?.warningDefaulters || 0}
                </p>
              </CardBody>
            </Card>
            <Card>
              <CardBody>
                <p className="text-sm text-neutral-600">Collection</p>
                <p className="text-2xl font-bold text-green-700 mt-2">
                  {stats?.collectionPercentage || 0}%
                </p>
              </CardBody>
            </Card>
          </div>

          <Card className="mb-4">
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

              <div className="flex flex-wrap gap-2">
                {(['all', 'critical', 'warning', 'due'] as const).map((f) => (
                  <Button
                    key={f}
                    size="sm"
                    variant={filter === f ? 'primary' : 'secondary'}
                    onClick={() => setFilter(f)}
                  >
                    {f.toUpperCase()}
                  </Button>
                ))}
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Defaulter List"
              subtitle={`${filteredDefaulters.length} students`}
            />
            <CardBody>
              {error && (
                <Alert type="error" message={error.message} autoClose={false} />
              )}
              {loading ? (
                <p className="text-neutral-600">Loading defaulters...</p>
              ) : filteredDefaulters.length === 0 ? (
                <div className="text-center py-10 text-neutral-600">
                  No students found for this filter.
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredDefaulters.map((d) => (
                    <div
                      key={d.studentId}
                      className="p-4 rounded-lg border border-neutral-200 bg-white"
                    >
                      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-neutral-900">
                              {d.name}
                            </p>
                            <span
                              className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${statusClass(d.status)}`}
                            >
                              {d.status.toUpperCase()}
                            </span>
                          </div>
                          <p className="text-sm text-neutral-600">
                            {d.registrationNo} • {d.class}
                          </p>
                          <div className="mt-2 flex flex-wrap gap-3 text-xs text-neutral-600">
                            <span className="inline-flex items-center gap-1">
                              <Mail className="w-3 h-3" />
                              {d.email}
                            </span>
                            {d.phone && (
                              <span className="inline-flex items-center gap-1">
                                <Phone className="w-3 h-3" />
                                {d.phone}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="text-left lg:text-right">
                          <p className="text-sm text-neutral-600">Pending</p>
                          <p className="text-xl font-bold text-red-700">
                            {d.pendingFees.toLocaleString()}
                          </p>
                          <p className="text-xs text-neutral-600">
                            {d.daysOverdue} days overdue
                          </p>
                        </div>
                        <div>
                          <Button
                            size="sm"
                            onClick={() => handleReminder(d)}
                            isLoading={reminding}
                          >
                            <AlertTriangle className="w-4 h-4 mr-1" />
                            Send Reminder
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    </ProtectedRoute>
  );
}
