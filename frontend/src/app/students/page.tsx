'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useApi } from '@/hooks/useApi';
import apiClient from '@/lib/api';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { Button } from '@/components/Button';
import { Input, Select } from '@/components/Input';
import { Badge } from '@/components/Badge';
import { Modal } from '@/components/Modal';
import { Alert } from '@/components/Alert';
import { SkeletonTable } from '@/components/Skeleton';
import { Student } from '@/types';
import {
  Plus,
  Search,
  X,
  Edit,
  Trash2,
  Eye,
  ChevronLeft,
  ChevronRight,
  Download,
  Mail,
  Phone,
  GraduationCap,
  Calendar,
  AlertCircle,
} from 'lucide-react';

export default function StudentsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sortBy, setSortBy] = useState('firstName');
  const [order, setOrder] = useState<'ASC' | 'DESC'>('ASC');
  const [filterStatus, setFilterStatus] = useState<
    'all' | 'active' | 'inactive'
  >('active');
  const [filterDepartment, setFilterDepartment] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Debounce search
  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const take = 15;
  const query: Record<string, string> = {
    skip: String((page - 1) * take),
    take: String(take),
  };
  if (debouncedSearch) {
    query.search = debouncedSearch;
  }

  const queryString = new URLSearchParams(query);

  const {
    data: studentsData,
    loading,
    error,
    refetch,
  } = useApi<Student[]>(`/students?${queryString}`);

  const { data: departmentsData } = useApi<any[]>('/academics/departments');

  const [deleting, setDeleting] = useState(false);

  const students = React.useMemo(() => studentsData || [], [studentsData]);

  const getStudentName = (student: Student) => {
    const firstName =
      (student as any).firstName ?? student.user?.firstName ?? '';
    const lastName = (student as any).lastName ?? student.user?.lastName ?? '';
    const fullName = `${firstName} ${lastName}`.trim();
    return fullName || 'Unknown Student';
  };

  const getStudentInitials = (student: Student) => {
    const name = getStudentName(student);
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('');
  };

  const getStudentEmail = (student: Student) =>
    (student as any).email ?? student.user?.email ?? '-';
  const getStudentPhone = (student: Student) =>
    (student as any).phone ?? student.user?.phone ?? '-';
  const getStudentRegisterNo = (student: Student) =>
    (student as any).registerNumber ?? student.registrationNo ?? '-';
  const getStudentDepartment = (student: Student) => {
    const mappedDepartment =
      (student as any).section?.department?.name ??
      student.enrollments?.[0]?.section?.department?.name;
    if (mappedDepartment) return mappedDepartment;

    if (student.studentClass?.includes(' - ')) {
      const afterDash = student.studentClass.split(' - ')[1] || '';
      const deptCode = afterDash.split(' ')[0]?.trim();
      const deptName = departmentsData?.find((d) => d.code === deptCode)?.name;
      if (deptName) return deptName;
      if (deptCode) return deptCode;
    }

    return '-';
  };

  const filteredStudents = React.useMemo(() => {
    let list = [...students];

    if (filterStatus === 'active') {
      list = list.filter((s) => s.isActive);
    } else if (filterStatus === 'inactive') {
      list = list.filter((s) => !s.isActive);
    }

    if (filterDepartment) {
      list = list.filter((s) => {
        const deptId =
          (s as any).section?.department?.id ||
          s.enrollments?.[0]?.section?.department?.id;
        if (deptId === filterDepartment) return true;

        const selectedDept = departmentsData?.find(
          (d) => d.id === filterDepartment,
        );
        if (!selectedDept) return false;

        return (s.studentClass || '').includes(selectedDept.code);
      });
    }

    if (sortBy === 'createdAt') {
      list.sort((a, b) => {
        const aTs = new Date(a.createdAt || '').getTime();
        const bTs = new Date(b.createdAt || '').getTime();
        return order === 'ASC' ? aTs - bTs : bTs - aTs;
      });
    } else {
      list.sort((a, b) => {
        const aName = getStudentName(a).toLowerCase();
        const bName = getStudentName(b).toLowerCase();
        if (aName < bName) return order === 'ASC' ? -1 : 1;
        if (aName > bName) return order === 'ASC' ? 1 : -1;
        return 0;
      });
    }

    return list;
  }, [
    students,
    filterStatus,
    filterDepartment,
    sortBy,
    order,
    departmentsData,
  ]);

  const handleDelete = async () => {
    if (!selectedStudent) return;

    try {
      setDeleting(true);
      await apiClient.delete(`/students/${selectedStudent.id}`);
      setFeedback({ type: 'success', message: 'Student deleted successfully' });
      setShowDeleteConfirm(false);
      setSelectedStudent(null);
      refetch();
    } catch (err) {
      setFeedback({ type: 'error', message: 'Failed to delete student' });
    } finally {
      setDeleting(false);
    }
  };

  const clearFilters = () => {
    setSearch('');
    setDebouncedSearch('');
    setFilterStatus('active');
    setFilterDepartment('');
    setSortBy('firstName');
    setOrder('ASC');
    setPage(1);
  };

  const hasActiveFilters =
    search || filterStatus !== 'active' || filterDepartment;

  const exportStudents = () => {
    const headers = [
      'Name',
      'RegistrationNo',
      'Email',
      'Phone',
      'Department',
      'Status',
    ];

    const rows = filteredStudents.map((student) => [
      getStudentName(student),
      getStudentRegisterNo(student),
      getStudentEmail(student),
      getStudentPhone(student),
      getStudentDepartment(student),
      student.isActive ? 'ACTIVE' : 'INACTIVE',
    ]);

    const escape = (value: string) =>
      `"${String(value || '').replace(/"/g, '""')}"`;
    const csv = [headers, ...rows]
      .map((row) => row.map((col) => escape(String(col))).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    const stamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `students-${stamp}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  // Status badge component
  const StatusBadge = ({ isActive }: { isActive: boolean }) => (
    <Badge variant={isActive ? 'success' : 'danger'}>
      {isActive ? '✓ Active' : '✗ Inactive'}
    </Badge>
  );

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-neutral-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-neutral-900">Students</h1>
              <p className="text-neutral-600 mt-2">
                Manage student records, enrollment, and details
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={exportStudents}>
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
              <Link href="/students/new">
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Student
                </Button>
              </Link>
            </div>
          </div>

          {feedback && (
            <div className="mb-6">
              <Alert
                type={feedback.type}
                message={feedback.message}
                autoClose={false}
                onClose={() => setFeedback(null)}
              />
            </div>
          )}

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardBody>
                <p className="text-sm text-neutral-600">Total Students</p>
                <p className="text-3xl font-bold text-neutral-900 mt-2">
                  {filteredStudents.length}
                </p>
              </CardBody>
            </Card>
            <Card>
              <CardBody>
                <p className="text-sm text-neutral-600">Active</p>
                <p className="text-3xl font-bold text-green-600 mt-2">
                  {filteredStudents.filter((s) => s.isActive).length}
                </p>
              </CardBody>
            </Card>
            <Card>
              <CardBody>
                <p className="text-sm text-neutral-600">Inactive</p>
                <p className="text-3xl font-bold text-red-600 mt-2">
                  {filteredStudents.filter((s) => !s.isActive).length}
                </p>
              </CardBody>
            </Card>
          </div>

          {/* Search & Filter Bar */}
          <Card className="mb-6">
            <CardBody>
              <div className="space-y-4">
                {/* Search Input */}
                <div className="relative">
                  <Input
                    placeholder="Search by name, email, register number, or phone..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    icon={<Search className="w-5 h-5" />}
                  />
                  {search && (
                    <button
                      onClick={() => setSearch('')}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Filters */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Select
                    value={filterStatus}
                    onChange={(e) => {
                      setFilterStatus(e.target.value as any);
                      setPage(1);
                    }}
                    options={[
                      { value: 'all', label: 'All Students' },
                      { value: 'active', label: 'Active Only' },
                      { value: 'inactive', label: 'Inactive Only' },
                    ]}
                  />

                  <Select
                    value={filterDepartment}
                    onChange={(e) => {
                      setFilterDepartment(e.target.value);
                      setPage(1);
                    }}
                    options={[
                      { value: '', label: 'All Departments' },
                      ...(departmentsData?.map((d) => ({
                        value: d.id,
                        label: d.name,
                      })) || []),
                    ]}
                  />

                  <Select
                    value={sortBy}
                    onChange={(e) => {
                      setSortBy(e.target.value);
                      setPage(1);
                    }}
                    options={[
                      { value: 'firstName', label: 'Name (A-Z)' },
                      { value: 'registerNumber', label: 'Register No.' },
                      { value: 'email', label: 'Email' },
                      { value: 'createdAt', label: 'Newest First' },
                    ]}
                  />

                  <Select
                    value={order}
                    onChange={(e) => {
                      setOrder(e.target.value as 'ASC' | 'DESC');
                      setPage(1);
                    }}
                    options={[
                      { value: 'ASC', label: 'Ascending' },
                      { value: 'DESC', label: 'Descending' },
                    ]}
                  />
                </div>

                {/* Filter Pills */}
                {hasActiveFilters && (
                  <div className="flex items-center gap-2 flex-wrap pt-2">
                    <span className="text-sm text-neutral-600">
                      Active filters:
                    </span>
                    {search && (
                      <div className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                        <span>Search: &quot;{search}&quot;</span>
                        <button
                          onClick={() => setSearch('')}
                          className="hover:text-blue-900"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                    {filterStatus !== 'active' && (
                      <div className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                        <span>
                          Status:{' '}
                          {filterStatus === 'all' ? 'All' : filterStatus}
                        </span>
                        <button
                          onClick={() => setFilterStatus('active')}
                          className="hover:text-blue-900"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                    {filterDepartment && (
                      <div className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                        <span>
                          Dept:{' '}
                          {
                            departmentsData?.find(
                              (d) => d.id === filterDepartment,
                            )?.name
                          }
                        </span>
                        <button
                          onClick={() => setFilterDepartment('')}
                          className="hover:text-blue-900"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                    <button
                      onClick={clearFilters}
                      className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                    >
                      Clear all
                    </button>
                  </div>
                )}
              </div>
            </CardBody>
          </Card>

          {/* Error Alert */}
          {error && (
            <div className="mb-6">
              <Alert
                type="error"
                title="Error Loading Students"
                message={error.message || 'Failed to load student data'}
              />
            </div>
          )}

          {/* Students Table */}
          <Card className="mb-6">
            <CardHeader
              title="Student Roster"
              subtitle={`${filteredStudents.length} students shown`}
            />
            <CardBody>
              {loading ? (
                <SkeletonTable />
              ) : filteredStudents.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-neutral-50 border-b border-neutral-200">
                      <tr>
                        <th className="px-6 py-3 text-left font-semibold text-neutral-900">
                          Name
                        </th>
                        <th className="px-6 py-3 text-left font-semibold text-neutral-900">
                          Register No.
                        </th>
                        <th className="px-6 py-3 text-left font-semibold text-neutral-900">
                          Email
                        </th>
                        <th className="px-6 py-3 text-left font-semibold text-neutral-900">
                          Department
                        </th>
                        <th className="px-6 py-3 text-center font-semibold text-neutral-900">
                          Status
                        </th>
                        <th className="px-6 py-3 text-center font-semibold text-neutral-900">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200">
                      {filteredStudents.map((student) => (
                        <tr
                          key={student.id}
                          className="hover:bg-neutral-50 transition-colors"
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                                <span className="text-sm font-semibold text-blue-700">
                                  {getStudentInitials(student)}
                                </span>
                              </div>
                              <div>
                                <p className="font-medium text-neutral-900">
                                  {getStudentName(student)}
                                </p>
                                <p className="text-xs text-neutral-500">
                                  {getStudentPhone(student)}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <code className="bg-neutral-100 px-2 py-1 rounded text-xs">
                              {getStudentRegisterNo(student)}
                            </code>
                          </td>
                          <td className="px-6 py-4">
                            <a
                              href={`mailto:${getStudentEmail(student)}`}
                              className="text-blue-600 hover:text-blue-700 truncate"
                            >
                              {getStudentEmail(student)}
                            </a>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-neutral-700">
                              {getStudentDepartment(student)}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <StatusBadge isActive={student.isActive} />
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                onClick={() => {
                                  setSelectedStudent(student);
                                  setShowViewModal(true);
                                }}
                                className="p-2 hover:bg-neutral-100 rounded-lg transition"
                                title="View"
                              >
                                <Eye className="w-4 h-4 text-neutral-600" />
                              </button>
                              <Link href={`/students/${student.id}`}>
                                <button
                                  className="p-2 hover:bg-neutral-100 rounded-lg transition"
                                  title="Edit"
                                >
                                  <Edit className="w-4 h-4 text-neutral-600" />
                                </button>
                              </Link>
                              <button
                                onClick={() => {
                                  setSelectedStudent(student);
                                  setShowDeleteConfirm(true);
                                }}
                                className="p-2 hover:bg-red-50 rounded-lg transition"
                                title="Delete"
                              >
                                <Trash2 className="w-4 h-4 text-red-600" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-12">
                  <AlertCircle className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
                  <p className="text-neutral-600 text-lg font-medium mb-2">
                    No students found
                  </p>
                  <p className="text-neutral-500 text-sm mb-6">
                    {search || hasActiveFilters
                      ? 'Try adjusting your search or filters'
                      : 'Add your first student to get started'}
                  </p>
                  {!search && !hasActiveFilters && (
                    <Link href="/students/new">
                      <Button>
                        <Plus className="w-4 h-4 mr-2" />
                        Create First Student
                      </Button>
                    </Link>
                  )}
                </div>
              )}
            </CardBody>
          </Card>

          {/* Pagination */}
          <div className="flex items-center justify-end gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={page === 1 || loading}
              onClick={() => setPage(page - 1)}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="text-sm text-neutral-600 px-2">Page {page}</span>
            <Button
              variant="secondary"
              size="sm"
              disabled={loading || students.length < take}
              onClick={() => setPage(page + 1)}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>

          {/* View Modal */}
          {showViewModal && selectedStudent && (
            <Modal
              isOpen={showViewModal}
              title={getStudentName(selectedStudent)}
              onClose={() => {
                setShowViewModal(false);
                setSelectedStudent(null);
              }}
            >
              <div className="py-6 space-y-6">
                {/* Student Info Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <p className="text-xs text-neutral-600 font-semibold uppercase">
                      Register Number
                    </p>
                    <p className="text-lg font-semibold text-neutral-900 mt-1">
                      {getStudentRegisterNo(selectedStudent)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-neutral-600 font-semibold uppercase">
                      Status
                    </p>
                    <div className="mt-1">
                      <StatusBadge isActive={selectedStudent.isActive} />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-5 h-5 text-neutral-400" />
                    <div>
                      <p className="text-xs text-neutral-600 font-semibold uppercase">
                        Email
                      </p>
                      <p className="text-neutral-900">
                        {getStudentEmail(selectedStudent)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-5 h-5 text-neutral-400" />
                    <div>
                      <p className="text-xs text-neutral-600 font-semibold uppercase">
                        Phone
                      </p>
                      <p className="text-neutral-900">
                        {getStudentPhone(selectedStudent)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <GraduationCap className="w-5 h-5 text-neutral-400" />
                    <div>
                      <p className="text-xs text-neutral-600 font-semibold uppercase">
                        Department
                      </p>
                      <p className="text-neutral-900">
                        {getStudentDepartment(selectedStudent)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-neutral-400" />
                    <div>
                      <p className="text-xs text-neutral-600 font-semibold uppercase">
                        Enrolled
                      </p>
                      <p className="text-neutral-900">
                        {new Date(
                          selectedStudent.createdAt,
                        ).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-4 border-t border-neutral-200">
                  <Link
                    href={`/students/${selectedStudent.id}`}
                    className="flex-1"
                  >
                    <Button className="w-full">
                      <Edit className="w-4 h-4 mr-2" />
                      Edit Profile
                    </Button>
                  </Link>
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setShowViewModal(false);
                      setSelectedStudent(null);
                    }}
                  >
                    Close
                  </Button>
                </div>
              </div>
            </Modal>
          )}

          {/* Delete Confirmation Modal */}
          {showDeleteConfirm && selectedStudent && (
            <Modal
              isOpen={showDeleteConfirm}
              title="Delete Student"
              onClose={() => {
                setShowDeleteConfirm(false);
                setSelectedStudent(null);
              }}
            >
              <div className="py-6">
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                  <p className="text-red-900 font-medium mb-2">
                    Are you sure you want to delete this student?
                  </p>
                  <p className="text-red-800 text-sm">
                    {getStudentName(selectedStudent)} (
                    {getStudentRegisterNo(selectedStudent)})
                  </p>
                  <p className="text-red-700 text-sm mt-2">
                    This action cannot be undone and all associated data will be
                    lost.
                  </p>
                </div>

                <div className="flex gap-2 justify-end">
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setShowDeleteConfirm(false);
                      setSelectedStudent(null);
                    }}
                    disabled={deleting}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="secondary"
                    className="bg-red-600 hover:bg-red-700 text-white"
                    onClick={handleDelete}
                    isLoading={deleting}
                  >
                    Delete Student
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
