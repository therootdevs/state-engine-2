'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useParams, usePathname, useRouter } from 'next/navigation';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Card, CardBody, CardHeader, CardFooter } from '@/components/Card';
import { Input, Select } from '@/components/Input';
import { Button } from '@/components/Button';
import { Alert } from '@/components/Alert';
import { SkeletonCard } from '@/components/Skeleton';
import { useApi, useMutation } from '@/hooks/useApi';
import { Student } from '@/types';
import apiClient from '@/lib/api';
import { ArrowLeft } from 'lucide-react';

interface Branch {
  id: string;
  name: string;
  code: string;
}

interface Department {
  id: string;
  name: string;
  code: string;
  branchId: string;
}

interface Section {
  id: string;
  name: string;
  sectionCode: string;
  branchId: string;
  departmentId: string;
}

interface UpdateStudentPayload {
  departmentId: string;
  admissionRoute: 'FIRST_YEAR' | 'DSE';
  studyYear: 'FIRST' | 'SECOND' | 'THIRD' | 'FINAL';
  studentClass: string;
  rollNumber: number;
  gender: string;
}

export default function EditStudentPage() {
  const params = useParams();
  const router = useRouter();
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith('/admin');
  const studentId = params.id as string;
  const studentsHomePath = isAdminRoute ? '/admin/students' : '/students';
  const studentDetailPath = `${studentsHomePath}/${studentId}`;

  const {
    data: student,
    loading: studentLoading,
    error: studentError,
  } = useApi<Student>(`/students/${studentId}`);

  const { mutate: updateStudent, loading: saving } = useMutation<
    any,
    UpdateStudentPayload
  >('put', `/students/${studentId}`);

  const [branches, setBranches] = useState<Branch[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [masterLoading, setMasterLoading] = useState(true);

  const [departmentId, setDepartmentId] = useState('');
  const [admissionRoute, setAdmissionRoute] = useState<'FIRST_YEAR' | 'DSE'>(
    'FIRST_YEAR',
  );
  const [studyYear, setStudyYear] = useState<
    'FIRST' | 'SECOND' | 'THIRD' | 'FINAL'
  >('FIRST');
  const [studentClass, setStudentClass] = useState('');
  const [rollNumber, setRollNumber] = useState(1);
  const [gender, setGender] = useState('M');
  const [sectionId, setSectionId] = useState('');

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    const fetchMasterData = async () => {
      try {
        const [branchesResponse, departmentsResponse, sectionsResponse] =
          await Promise.all([
            apiClient.get('/academics/branches?take=500&skip=0'),
            apiClient.get('/academics/departments?take=500&skip=0'),
            apiClient.get('/academics/sections?take=500&skip=0'),
          ]);

        setBranches(branchesResponse.data.data || []);
        setDepartments(departmentsResponse.data.data || []);
        setSections(sectionsResponse.data.data || []);
      } catch (err: any) {
        setErrorMessage(err?.message || 'Failed to load master data');
      } finally {
        setMasterLoading(false);
      }
    };

    fetchMasterData();
  }, []);

  useEffect(() => {
    if (!student) return;

    const currentSectionId =
      student.section?.id || student.enrollments?.[0]?.section?.id || '';
    const currentDepartmentId =
      (student as any).departmentId ||
      student.department?.id ||
      student.section?.department?.id ||
      student.enrollments?.[0]?.section?.department?.id ||
      '';

    setDepartmentId(currentDepartmentId);
    setAdmissionRoute(
      ((student as any).admissionRoute || 'FIRST_YEAR') as 'FIRST_YEAR' | 'DSE',
    );
    setStudyYear(
      ((student as any).studyYear || 'FIRST') as
        | 'FIRST'
        | 'SECOND'
        | 'THIRD'
        | 'FINAL',
    );
    setStudentClass(student.studentClass || '');
    setRollNumber(student.rollNumber || 1);
    setGender(student.gender || 'M');
    setSectionId(currentSectionId);
  }, [student]);

  const branchId = student?.branchId || '';

  const currentSectionId =
    student?.section?.id || student?.enrollments?.[0]?.section?.id || '';

  const availableDepartments = useMemo(() => {
    if (!branchId) return departments;
    return departments.filter((d) => d.branchId === branchId);
  }, [departments, branchId]);

  const availableSections = useMemo(() => {
    return sections.filter((s) => {
      if (branchId && s.branchId !== branchId) return false;
      if (departmentId && s.departmentId !== departmentId) return false;
      return true;
    });
  }, [sections, branchId, departmentId]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!departmentId) {
      setErrorMessage('Department is required');
      return;
    }

    if (rollNumber < 1) {
      setErrorMessage('Roll number must be at least 1');
      return;
    }

    try {
      await updateStudent({
        departmentId,
        admissionRoute,
        studyYear,
        studentClass,
        rollNumber,
        gender,
      });

      if (sectionId && sectionId !== currentSectionId) {
        await apiClient.post(`/students/${studentId}/enrollments`, {
          sectionId,
        });
      }

      setSuccessMessage('Student updated successfully');
      setTimeout(() => router.push(studentDetailPath), 700);
    } catch (err: any) {
      const message = Array.isArray(err?.message)
        ? err.message.join(', ')
        : err?.message || 'Failed to update student';
      setErrorMessage(message);
    }
  };

  if (studentLoading || masterLoading) {
    return (
      <ProtectedRoute>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <SkeletonCard />
        </div>
      </ProtectedRoute>
    );
  }

  if (studentError || !student) {
    return (
      <ProtectedRoute>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Alert
            type="error"
            title="Unable to Load Student"
            message={studentError?.message || 'Student not found'}
          />
          <Button
            variant="secondary"
            className="mt-4"
            onClick={() => router.push(studentsHomePath)}
          >
            Back to Students
          </Button>
        </div>
      </ProtectedRoute>
    );
  }

  const fullName = `${student.user?.firstName || student.firstName || ''} ${
    student.user?.lastName || student.lastName || ''
  }`.trim();

  return (
    <ProtectedRoute>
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
            title="Edit Student"
            subtitle={fullName || student.registrationNo}
          />
          <CardBody>
            <form onSubmit={handleSave} className="space-y-5">
              {errorMessage && <Alert type="error" message={errorMessage} />}
              {successMessage && (
                <Alert type="success" message={successMessage} />
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Registration Number"
                  value={student.registrationNo}
                  disabled
                />
                <Input
                  label="Branch"
                  value={
                    branches.find((b) => b.id === branchId)?.name ||
                    branchId ||
                    'N/A'
                  }
                  disabled
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Select
                  label="Admission Route"
                  value={admissionRoute}
                  onChange={(e) =>
                    setAdmissionRoute(e.target.value as 'FIRST_YEAR' | 'DSE')
                  }
                  options={[
                    { value: 'FIRST_YEAR', label: 'FIRST_YEAR' },
                    { value: 'DSE', label: 'DSE' },
                  ]}
                  required
                />
                <Select
                  label="Study Year"
                  value={studyYear}
                  onChange={(e) =>
                    setStudyYear(
                      e.target.value as 'FIRST' | 'SECOND' | 'THIRD' | 'FINAL',
                    )
                  }
                  options={[
                    { value: 'FIRST', label: 'FIRST' },
                    { value: 'SECOND', label: 'SECOND' },
                    { value: 'THIRD', label: 'THIRD' },
                    { value: 'FINAL', label: 'FINAL' },
                  ]}
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Select
                  label="Department"
                  value={departmentId}
                  onChange={(e) => {
                    setDepartmentId(e.target.value);
                    setSectionId('');
                  }}
                  options={availableDepartments.map((d) => ({
                    value: d.id,
                    label: `${d.name} (${d.code})`,
                  }))}
                  required
                />
                <Select
                  label="Section"
                  value={sectionId}
                  onChange={(e) => setSectionId(e.target.value)}
                  options={availableSections.map((s) => ({
                    value: s.id,
                    label: `${s.name} (${s.sectionCode})`,
                  }))}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Input
                  label="Roll Number"
                  type="number"
                  value={rollNumber}
                  min={1}
                  onChange={(e) => setRollNumber(Number(e.target.value) || 1)}
                  required
                />
                <Select
                  label="Gender"
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  options={[
                    { value: 'M', label: 'Male' },
                    { value: 'F', label: 'Female' },
                    { value: 'O', label: 'Other' },
                  ]}
                  required
                />
                <Input
                  label="Class Label"
                  value={studentClass}
                  onChange={(e) => setStudentClass(e.target.value)}
                  placeholder="e.g. SECOND YEAR - CSE (DSE)"
                  required
                />
              </div>
            </form>
          </CardBody>
          <CardFooter align="right">
            <Button
              variant="secondary"
              onClick={() => router.push(studentDetailPath)}
            >
              Cancel
            </Button>
            <Button onClick={handleSave} isLoading={saving}>
              Save Changes
            </Button>
          </CardFooter>
        </Card>
      </div>
    </ProtectedRoute>
  );
}
