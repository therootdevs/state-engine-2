'use client';

import React, { useEffect, useState } from 'react';
import {
  Search,
  ChevronRight,
  Plus,
  Download,
  Filter,
  Mail,
  Phone,
  Calendar,
  AlertCircle,
  Edit,
  User,
} from 'lucide-react';
import Image from 'next/image';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { Alert } from '@/components/Alert';
import Link from 'next/link';
import { useApi } from '@/hooks/useApi';
import { useRouter } from 'next/navigation';

interface Student {
  id: string;
  userId: string;
  registrationNo: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    avatar?: string;
  };
  studentClass: string;
  rollNumber: number;
  admissionDate: string;
  enrollments?: Array<{
    section: {
      id: string;
      name: string;
      department?: { id: string; name: string };
    };
  }>;
}

export default function StudentsPage() {
  const router = useRouter();
  const [students, setStudents] = useState<Student[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilters, setSelectedFilters] = useState<
    Record<string, string>
  >({});
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const { data: studentsResponse, loading: isLoading } = useApi<{
    data: Student[];
  }>('/students?take=500&skip=0');
  const { data: departmentsResponse } = useApi<{
    data: Array<{ id: string; name: string }>;
  }>('/academics/departments?take=500&skip=0');
  const { data: sectionsResponse } = useApi<{
    data: Array<{ id: string; name: string; departmentId: string }>;
  }>('/academics/sections?take=500&skip=0');
  const departments = departmentsResponse?.data || [];
  const sections = sectionsResponse?.data || [];

  useEffect(() => {
    const all = studentsResponse?.data || [];
    const normalized = all.map((s: any) => ({
      ...s,
      enrollments: s.enrollments || [],
    }));
    setStudents(normalized);
  }, [studentsResponse]);

  // Filter students based on selected filters
  const filteredStudents = students.filter((student) => {
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const name =
        `${student.user?.firstName || ''} ${student.user?.lastName || ''}`.toLowerCase();
      const reg = (student.registrationNo || '').toLowerCase();
      const email = (student.user?.email || '').toLowerCase();
      if (!name.includes(q) && !reg.includes(q) && !email.includes(q))
        return false;
    }

    if (selectedFilters.department) {
      const hasEnrollment = student.enrollments?.some(
        (e) => e.section.department?.id === selectedFilters.department,
      );
      if (!hasEnrollment) return false;
    }

    if (selectedFilters.section) {
      const hasSection = student.enrollments?.some(
        (e) => e.section.id === selectedFilters.section,
      );
      if (!hasSection) return false;
    }

    if (selectedFilters.status === 'active' && !(student as any).isActive)
      return false;
    if (selectedFilters.status === 'inactive' && (student as any).isActive)
      return false;

    return true;
  });

  const handleFilterChange = (key: string, value: string) => {
    setSelectedFilters((prev) => ({
      ...prev,
      [key]: value === prev[key] ? '' : value,
    }));
  };

  const exportStudents = () => {
    const headers = [
      'Name',
      'RegistrationNo',
      'Email',
      'Phone',
      'Class',
      'RollNumber',
    ];
    const rows = filteredStudents.map((student) => [
      `${student.user?.firstName || ''} ${student.user?.lastName || ''}`.trim(),
      student.registrationNo || '',
      student.user?.email || '',
      student.user?.phone || '',
      student.studentClass || '',
      student.rollNumber || '',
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
    link.download = `students-enhanced-${new Date().toISOString().slice(0, 10)}.csv`;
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
          <h1 className="text-3xl font-bold text-gray-900">Students</h1>
          <p className="text-gray-600 mt-1">
            {filteredStudents.length} students found
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={exportStudents}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition"
          >
            <Download className="w-4 h-4" />
            Export
          </button>
          <button
            onClick={() => router.push('/students/new')}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
          >
            <Plus className="w-4 h-4" />
            Add Student
          </button>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <div className="flex gap-3 items-center flex-wrap">
          {/* Search */}
          <div className="flex-1 min-w-64 relative">
            <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, email, or registration..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Filter Toggles */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition ${
              showFilters
                ? 'bg-blue-100 text-blue-700 border border-blue-300'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Filter className="w-4 h-4" />
            Filters{' '}
            {Object.keys(selectedFilters).length > 0 &&
              `(${Object.keys(selectedFilters).length})`}
          </button>
        </div>

        {/* Filter Options */}
        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-200 grid grid-cols-2 md:grid-cols-4 gap-4">
            {/* Department Filter */}
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">
                Department
              </label>
              <select
                value={selectedFilters.department || ''}
                onChange={(e) =>
                  handleFilterChange('department', e.target.value)
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Departments</option>
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Section Filter */}
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">
                Section
              </label>
              <select
                value={selectedFilters.section || ''}
                onChange={(e) => handleFilterChange('section', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Sections</option>
                {sections.map((sec) => (
                  <option key={sec.id} value={sec.id}>
                    {sec.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Status Filter */}
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">
                Status
              </label>
              <select
                value={selectedFilters.status || ''}
                onChange={(e) => handleFilterChange('status', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Students</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            {/* Clear Filters */}
            <div className="flex items-end">
              <button
                onClick={() => setSelectedFilters({})}
                className="w-full px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
              >
                Clear All
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Students Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Students List */}
        <div className="lg:col-span-3">
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className="bg-white rounded-lg h-20 animate-pulse"
                ></div>
              ))}
            </div>
          ) : filteredStudents.length > 0 ? (
            <div className="space-y-3">
              {filteredStudents.map((student) => (
                <Card
                  key={student.id}
                  className="cursor-pointer hover:shadow-lg transition"
                  onClick={() => setSelectedStudent(student)}
                >
                  <CardBody>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 flex-1">
                        {student.user.avatar ? (
                          <Image
                            src={student.user.avatar}
                            alt={student.user.firstName}
                            width={48}
                            height={48}
                            unoptimized
                            className="w-12 h-12 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                            <User className="w-6 h-6 text-blue-600" />
                          </div>
                        )}

                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">
                            {student.user.firstName} {student.user.lastName}
                          </h3>
                          <div className="flex gap-4 mt-1 text-xs text-gray-600">
                            <span>📚 {student.registrationNo}</span>
                            <span>🎓 {student.studentClass}</span>
                            <span>#{student.rollNumber}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-2 items-center">
                        <span
                          className={`px-2 py-1 text-xs font-semibold rounded-full ${
                            (student as any).isActive
                              ? 'bg-green-100 text-green-700'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {(student as any).isActive ? 'Active' : 'Inactive'}
                        </span>
                        <ChevronRight className="w-5 h-5 text-gray-400" />
                      </div>
                    </div>
                  </CardBody>
                </Card>
              ))}
            </div>
          ) : (
            <Alert
              type="info"
              title="No Students Found"
              message="Try adjusting your search or filters."
            />
          )}
        </div>

        {/* Side Panel */}
        <div className="lg:col-span-1">
          {selectedStudent ? (
            <Card className="sticky top-8">
              <CardHeader
                title={`${selectedStudent.user.firstName} ${selectedStudent.user.lastName}`}
                subtitle={selectedStudent.registrationNo}
              />
              <CardBody>
                <div className="space-y-4">
                  {/* Student Info */}
                  <div className="p-3 bg-gray-50 rounded-lg space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <Mail className="w-4 h-4 text-gray-500" />
                      <span className="text-xs text-gray-600 truncate">
                        {selectedStudent.user.email}
                      </span>
                    </div>
                    {selectedStudent.user.phone && (
                      <div className="flex items-center gap-2 text-sm">
                        <Phone className="w-4 h-4 text-gray-500" />
                        <span className="text-xs text-gray-600">
                          {selectedStudent.user.phone}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="w-4 h-4 text-gray-500" />
                      <span className="text-xs text-gray-600">
                        {new Date(
                          selectedStudent.admissionDate,
                        ).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  {/* Current Sections */}
                  {selectedStudent.enrollments &&
                    selectedStudent.enrollments.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-gray-600 mb-2">
                          ENROLLED IN
                        </p>
                        <div className="space-y-1">
                          {selectedStudent.enrollments.map((enrollment) => (
                            <div
                              key={enrollment.section.id}
                              className="p-2 bg-blue-50 rounded-lg"
                            >
                              <p className="text-xs font-medium text-gray-900">
                                {enrollment.section.name}
                              </p>
                              <p className="text-xs text-gray-600">
                                {enrollment.section.department?.name}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                  {/* Action Buttons */}
                  <div className="pt-4 border-t border-gray-200 space-y-2">
                    <Link href={`/student-profile/${selectedStudent.id}`}>
                      <button className="w-full px-3 py-2 bg-blue-600 text-white text-sm rounded font-medium hover:bg-blue-700 transition">
                        View Full Profile
                      </button>
                    </Link>
                    <button
                      onClick={() =>
                        router.push(`/students/${selectedStudent.id}/edit`)
                      }
                      className="w-full px-3 py-2 bg-green-600 text-white text-sm rounded font-medium hover:bg-green-700 transition flex items-center gap-2 justify-center"
                    >
                      <Edit className="w-4 h-4" />
                      Edit Details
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
                  <AlertCircle className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">
                    Select a student to view details in the side panel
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
