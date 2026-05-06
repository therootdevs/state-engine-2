'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Card } from '@/components/Card';
import { Input, Select } from '@/components/Input';
import { Button } from '@/components/Button';
import { Alert, ToastManager } from '@/components/Alert';
import apiClient from '@/lib/api';
import {
  Briefcase,
  Plus,
  Search,
  Users,
  Shield,
  UserCheck,
} from 'lucide-react';

interface Department {
  id: string;
  name: string;
  code: string;
}

interface EmployeeProfile {
  id: string;
  employeeLoginId: string;
  designation: string;
  employmentType: 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'VISITING';
  joiningDate: string;
  isActive: boolean;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    phone?: string;
    isActive: boolean;
    userRoles: Array<{
      role?: {
        name: string;
      };
    }>;
  };
  department: {
    id: string;
    name: string;
    code: string;
    branch?: {
      name: string;
      code: string;
    };
  };
}

interface EmployeeStats {
  total: number;
  active: number;
  inactive: number;
}

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<EmployeeProfile[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [stats, setStats] = useState<EmployeeStats>({
    total: 0,
    active: 0,
    inactive: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'active' | 'inactive'
  >('all');

  const fetchData = async () => {
    setLoading(true);
    setError('');

    try {
      const params = new URLSearchParams();
      params.set('take', '200');
      params.set('skip', '0');
      if (search.trim()) params.set('search', search.trim());
      if (departmentId) params.set('departmentId', departmentId);
      if (statusFilter !== 'all')
        params.set('isActive', statusFilter === 'active' ? 'true' : 'false');

      const [employeesResponse, departmentsResponse, statsResponse] =
        await Promise.all([
          apiClient.get(`/employees?${params.toString()}`),
          apiClient.get('/academics/departments?take=500&skip=0'),
          apiClient.get('/employees/stats'),
        ]);

      const employeesPayload = employeesResponse.data?.data;
      const departmentsPayload = departmentsResponse.data?.data;

      setEmployees(
        Array.isArray(employeesPayload)
          ? employeesPayload
          : Array.isArray(employeesPayload?.data)
            ? employeesPayload.data
            : [],
      );

      setDepartments(
        Array.isArray(departmentsPayload)
          ? departmentsPayload
          : Array.isArray(departmentsPayload?.data)
            ? departmentsPayload.data
            : [],
      );
      setStats(statsResponse.data.data || { total: 0, active: 0, inactive: 0 });
    } catch (err: any) {
      const message = err?.message || 'Failed to load employees';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const timeout = setTimeout(fetchData, 300);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, departmentId, statusFilter]);

  const departmentOptions = useMemo(
    () => [
      { value: '', label: 'All Departments' },
      ...departments.map((d) => ({
        value: d.id,
        label: `${d.name} (${d.code})`,
      })),
    ],
    [departments],
  );

  const toggleStatus = async (employee: EmployeeProfile) => {
    try {
      await apiClient.put(`/employees/${employee.id}/status`, {
        isActive: !employee.isActive,
      });
      ToastManager.notify({
        type: 'success',
        title: 'Employee Updated',
        message: `${employee.user.firstName} ${employee.user.lastName} is now ${!employee.isActive ? 'active' : 'inactive'}.`,
      });
      fetchData();
    } catch (err: any) {
      ToastManager.notify({
        type: 'error',
        title: 'Update Failed',
        message: err?.message || 'Unable to update employee status',
      });
    }
  };

  return (
    <ProtectedRoute>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-neutral-900">
              Employee Module
            </h1>
            <p className="text-neutral-600 mt-1">
              Manage staff accounts with generated login IDs and role mapping.
            </p>
          </div>

          <Link href="/employees/new">
            <Button className="bg-[var(--erp-active-orange)] hover:bg-orange-600 focus:ring-orange-500 text-white">
              <Plus className="w-4 h-4 mr-2" />
              Create New Employee
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="border-blue-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-neutral-600">Total Employees</p>
                <p className="text-2xl font-bold text-neutral-900">
                  {stats.total}
                </p>
              </div>
              <Users className="w-7 h-7 text-blue-600" />
            </div>
          </Card>

          <Card className="border-emerald-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-neutral-600">Active</p>
                <p className="text-2xl font-bold text-emerald-700">
                  {stats.active}
                </p>
              </div>
              <UserCheck className="w-7 h-7 text-emerald-600" />
            </div>
          </Card>

          <Card className="border-orange-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-neutral-600">Inactive</p>
                <p className="text-2xl font-bold text-orange-700">
                  {stats.inactive}
                </p>
              </div>
              <Shield className="w-7 h-7 text-orange-600" />
            </div>
          </Card>
        </div>

        <Card>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              label="Search"
              placeholder="Name, login ID, designation, email"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              icon={<Search className="w-4 h-4" />}
            />

            <Select
              label="Department"
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
              options={departmentOptions}
            />

            <Select
              label="Status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')
              }
              options={[
                { value: 'all', label: 'All' },
                { value: 'active', label: 'Active' },
                { value: 'inactive', label: 'Inactive' },
              ]}
            />
          </div>
        </Card>

        {error && (
          <Alert
            type="error"
            title="Load Error"
            message={error}
            onClose={() => setError('')}
          />
        )}

        <Card className="p-0 overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-neutral-600">
              Loading employees...
            </div>
          ) : employees.length === 0 ? (
            <div className="p-10 text-center">
              <Briefcase className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
              <p className="text-neutral-700 font-medium">No employees found</p>
              <p className="text-sm text-neutral-500 mt-1">
                Create your first employee to generate a staff login ID.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-neutral-50 border-b border-neutral-200">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-neutral-900">
                      Login ID
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-neutral-900">
                      Employee
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-neutral-900">
                      Department
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-neutral-900">
                      Role
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-neutral-900">
                      Status
                    </th>
                    <th className="px-4 py-3 text-right font-semibold text-neutral-900">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map((employee) => {
                    const role =
                      employee.user.userRoles[0]?.role?.name || 'FACULTY';
                    return (
                      <tr
                        key={employee.id}
                        className="border-b last:border-b-0 border-neutral-100"
                      >
                        <td className="px-4 py-3">
                          <span className="font-semibold text-[var(--erp-royale-blue)]">
                            {employee.employeeLoginId}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div>
                            <p className="font-medium text-neutral-900">
                              {employee.user.firstName} {employee.user.lastName}
                            </p>
                            <p className="text-xs text-neutral-600">
                              {employee.designation} • {employee.user.email}
                            </p>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-neutral-900">
                            {employee.department.code}
                          </p>
                          <p className="text-xs text-neutral-600">
                            {employee.department.name}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700">
                            {role}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-semibold ${employee.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-orange-50 text-orange-700'}`}
                          >
                            {employee.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="hover:bg-neutral-100"
                            onClick={() => toggleStatus(employee)}
                          >
                            {employee.isActive ? 'Deactivate' : 'Activate'}
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </ProtectedRoute>
  );
}
