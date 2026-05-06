'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Card, CardBody, CardHeader, CardFooter } from '@/components/Card';
import { Button } from '@/components/Button';
import { Input, Select } from '@/components/Input';
import { Alert } from '@/components/Alert';
import { useApi, useMutation } from '@/hooks/useApi';
import { ArrowLeft } from 'lucide-react';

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

export default function NewFeeDemandPage() {
  const router = useRouter();
  const [selectedAcademicYear, setSelectedAcademicYear] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [sectionId, setSectionId] = useState('');
  const [studentId, setStudentId] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState(
    new Date().toISOString().split('T')[0],
  );
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const { mutate: createDemand } = useMutation<any, any>(
    'post',
    '/finance/fee-demands',
  );

  const { data: sections } = useApi<SectionItem[]>(
    '/academics/sections?take=500&skip=0',
  );
  const { data: studentsResponse, loading: studentsLoading } = useApi<
    RosterStudent[]
  >(
    sectionId
      ? `/students/enhanced/list?section=${sectionId}&take=500&skip=0`
      : null,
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

  const students = studentsResponse || [];

  const submitCreateDemand = async () => {
    setMessage(null);

    if (!studentId || !amount || !dueDate) {
      setMessage({
        type: 'error',
        text: 'Student, amount, and due date are required',
      });
      return;
    }

    try {
      setSaving(true);
      const created = await createDemand({
        studentId,
        amount: Number(amount),
        dueDate,
        description: description || undefined,
      });

      if (!created || !created.id) {
        setMessage({
          type: 'error',
          text: 'Demand was not created. Please try again.',
        });
        return;
      }

      setMessage({ type: 'success', text: 'Fee demand created successfully' });
      router.push('/finance');
    } catch (err: any) {
      const text = Array.isArray(err?.message)
        ? err.message.join(', ')
        : err?.message || 'Failed to create fee demand';
      setMessage({ type: 'error', text });
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitCreateDemand();
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-neutral-50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>

          <Card>
            <CardHeader
              title="Create Fee Demand"
              subtitle="Academic year to section to student flow"
            />
            <CardBody>
              <form
                id="create-fee-demand-form"
                onSubmit={handleSubmit}
                className="space-y-5"
              >
                {message && (
                  <Alert
                    type={message.type}
                    message={message.text}
                    autoClose={false}
                  />
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Select
                    label="Academic Year"
                    value={selectedAcademicYear}
                    onChange={(e) => {
                      setSelectedAcademicYear(e.target.value);
                      setSectionId('');
                      setStudentId('');
                    }}
                    options={[
                      { value: '', label: 'All Academic Years' },
                      ...availableAcademicYears.map((y) => ({
                        value: y,
                        label: y,
                      })),
                    ]}
                  />

                  <Select
                    label="Department"
                    value={selectedDepartment}
                    onChange={(e) => {
                      setSelectedDepartment(e.target.value);
                      setSectionId('');
                      setStudentId('');
                    }}
                    options={[
                      { value: '', label: 'All Departments' },
                      ...departmentOptions.map((d) => ({
                        value: d.id,
                        label: d.name,
                      })),
                    ]}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Select
                    label="Section"
                    value={sectionId}
                    onChange={(e) => {
                      setSectionId(e.target.value);
                      setStudentId('');
                    }}
                    options={[
                      { value: '', label: 'Select Section' },
                      ...filteredSections.map((s) => ({
                        value: s.id,
                        label: `${s.name} - ${s.department?.name || ''}`,
                      })),
                    ]}
                    required
                  />

                  <Select
                    label="Student"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    options={[
                      {
                        value: '',
                        label: studentsLoading
                          ? 'Loading students...'
                          : 'Select Student',
                      },
                      ...students.map((s) => ({
                        value: s.id,
                        label: `${s.name} (${s.registrationNo})`,
                      })),
                    ]}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Amount"
                    type="number"
                    min={1}
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                  />

                  <Input
                    label="Due Date"
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    required
                  />
                </div>

                <Input
                  label="Description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Tuition fee, lab fee, transport, etc"
                />
              </form>
            </CardBody>
            <CardFooter align="right">
              <Button
                variant="secondary"
                onClick={() => router.push('/finance')}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                form="create-fee-demand-form"
                isLoading={saving}
                disabled={saving}
              >
                Create Demand
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </ProtectedRoute>
  );
}
