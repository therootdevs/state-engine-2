'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Card, CardBody, CardFooter, CardHeader } from '@/components/Card';
import { Input, Select } from '@/components/Input';
import { Button } from '@/components/Button';
import { Alert, ToastManager } from '@/components/Alert';
import apiClient from '@/lib/api';
import { ArrowLeft, BadgeCheck, Hash } from 'lucide-react';

interface Department {
  id: string;
  name: string;
  code: string;
}

interface PreviewResponse {
  employeeLoginId: string;
  nextNumber: number;
  companyCode: string;
  departmentCode: string;
}

export default function CreateEmployeePage() {
  const router = useRouter();
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith('/admin');
  const employeesHomePath = isAdminRoute ? '/admin/employees' : '/employees';
  const [departments, setDepartments] = useState<Department[]>([]);
  const [preview, setPreview] = useState<PreviewResponse | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    password: '',
    departmentId: '',
    designation: '',
    role: 'FACULTY',
    employmentType: 'FULL_TIME',
    phone: '',
    email: '',
    joiningDate: new Date().toISOString().slice(0, 10),
  });

  useEffect(() => {
    const loadDepartments = async () => {
      try {
        const response = await apiClient.get(
          '/academics/departments?take=500&skip=0',
        );
        const payload = response.data?.data;
        const list = Array.isArray(payload)
          ? payload
          : Array.isArray(payload?.data)
            ? payload.data
            : [];
        setDepartments(list);
      } catch (err: any) {
        setError(err?.message || 'Failed to load departments');
      }
    };

    loadDepartments();
  }, []);

  useEffect(() => {
    const loadPreview = async () => {
      if (!formData.departmentId) {
        setPreview(null);
        return;
      }

      setLoadingPreview(true);
      try {
        const response = await apiClient.get(
          `/employees/id-preview/${formData.departmentId}`,
        );
        setPreview(response.data.data || null);
      } catch {
        setPreview(null);
      } finally {
        setLoadingPreview(false);
      }
    };

    loadPreview();
  }, [formData.departmentId]);

  const departmentOptions = useMemo(
    () => [
      { value: '', label: 'Select department' },
      ...departments.map((d) => ({
        value: d.id,
        label: `${d.name} (${d.code})`,
      })),
    ],
    [departments],
  );

  const validateForm = () => {
    if (!formData.firstName.trim()) return 'First name is required';
    if (!formData.lastName.trim()) return 'Last name is required';
    if (!formData.password || formData.password.length < 6)
      return 'Password must be at least 6 characters';
    if (!formData.departmentId) return 'Department is required';
    if (!formData.designation.trim()) return 'Designation is required';
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError('');
    setCreating(true);
    try {
      const response = await apiClient.post('/employees', {
        ...formData,
        email: formData.email.trim() || undefined,
        phone: formData.phone.trim() || undefined,
      });

      const employee = response.data.data;
      ToastManager.notify({
        type: 'success',
        title: 'Employee Created',
        message: `Login ID ${employee.employeeLoginId} has been created and can be used for sign-in.`,
      });
      router.push(employeesHomePath);
    } catch (err: any) {
      setError(err?.message || 'Failed to create employee');
    } finally {
      setCreating(false);
    }
  };

  return (
    <ProtectedRoute>
      <div className="max-w-3xl mx-auto space-y-6">
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--erp-royale-blue)] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        <Card>
          <CardHeader
            title="Create New Employee"
            subtitle="Generate a mapped login ID and user account for faculty/staff"
          />
          <CardBody>
            <form
              id="create-employee-form"
              className="space-y-5"
              onSubmit={handleSubmit}
            >
              {error && (
                <Alert
                  type="error"
                  title="Validation Error"
                  message={error}
                  onClose={() => setError('')}
                />
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="First Name"
                  value={formData.firstName}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      firstName: e.target.value,
                    }))
                  }
                  required
                />
                <Input
                  label="Last Name"
                  value={formData.lastName}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      lastName: e.target.value,
                    }))
                  }
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Password"
                  type="password"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      password: e.target.value,
                    }))
                  }
                  helperText="Employee will use this with generated login ID"
                  required
                />
                <Input
                  label="Designation"
                  value={formData.designation}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      designation: e.target.value,
                    }))
                  }
                  placeholder="Assistant Professor, Accountant, etc."
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Select
                  label="Department"
                  options={departmentOptions}
                  value={formData.departmentId}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      departmentId: e.target.value,
                    }))
                  }
                  required
                />
                <Input
                  label="Joining Date"
                  type="date"
                  value={formData.joiningDate}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      joiningDate: e.target.value,
                    }))
                  }
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Select
                  label="Role"
                  value={formData.role}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, role: e.target.value }))
                  }
                  options={[
                    { value: 'FACULTY', label: 'FACULTY' },
                    { value: 'HOD', label: 'HOD' },
                    { value: 'ADMIN', label: 'ADMIN' },
                  ]}
                />
                <Select
                  label="Employment Type"
                  value={formData.employmentType}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      employmentType: e.target.value,
                    }))
                  }
                  options={[
                    { value: 'FULL_TIME', label: 'Full Time' },
                    { value: 'PART_TIME', label: 'Part Time' },
                    { value: 'CONTRACT', label: 'Contract' },
                    { value: 'VISITING', label: 'Visiting' },
                  ]}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Contact Email (optional)"
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, email: e.target.value }))
                  }
                  placeholder="staff@college.edu"
                />
                <Input
                  label="Phone (optional)"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, phone: e.target.value }))
                  }
                  placeholder="9876543210"
                />
              </div>
            </form>

            <div className="mt-5 rounded-xl border border-orange-200 bg-orange-50 p-4">
              <div className="flex items-start gap-3">
                <Hash className="w-5 h-5 text-orange-700 mt-0.5" />
                <div>
                  <p className="font-semibold text-orange-900">
                    Generated Login ID Preview
                  </p>
                  {loadingPreview ? (
                    <p className="text-sm text-orange-700 mt-1">
                      Calculating next employee ID...
                    </p>
                  ) : preview ? (
                    <div className="mt-1 text-sm text-orange-800">
                      <p>
                        <span className="font-semibold">Login ID:</span>{' '}
                        {preview.employeeLoginId}
                      </p>
                      <p className="text-xs mt-1">
                        Format: {preview.companyCode} + {preview.departmentCode}{' '}
                        + {String(preview.nextNumber).padStart(2, '0')}
                      </p>
                    </div>
                  ) : (
                    <p className="text-sm text-orange-700 mt-1">
                      Select a department to preview login ID.
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50 p-4">
              <div className="flex items-start gap-3">
                <BadgeCheck className="w-5 h-5 text-blue-700 mt-0.5" />
                <p className="text-sm text-blue-800">
                  Example mapping: company code{' '}
                  <span className="font-semibold">6419</span> + department code{' '}
                  <span className="font-semibold">CS-001</span> + sequence{' '}
                  <span className="font-semibold">01</span> ={' '}
                  <span className="font-semibold">6419CS00101</span>
                </p>
              </div>
            </div>
          </CardBody>
          <CardFooter align="between">
            <Button
              variant="secondary"
              onClick={() => router.push('/employees')}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="create-employee-form"
              isLoading={creating}
              className="bg-[var(--erp-active-orange)] hover:bg-orange-600 focus:ring-orange-500 text-white"
            >
              Create Employee
            </Button>
          </CardFooter>
        </Card>
      </div>
    </ProtectedRoute>
  );
}
