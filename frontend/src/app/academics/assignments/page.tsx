'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useApi, useMutation } from '@/hooks/useApi';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { Button } from '@/components/Button';
import { Select } from '@/components/Input';
import { Alert } from '@/components/Alert';
import apiClient from '@/lib/api';

interface FacultyItem {
  id: string;
  code: string;
  name: string;
}

interface SectionItem {
  id: string;
  name: string;
  sectionCode?: string;
}

interface SubjectItem {
  id: string;
  name: string;
  code: string;
}

interface SemesterItem {
  id: string;
  number: number;
  name: string;
}

interface SubjectFacultyAssignment {
  id: string;
  section?: SectionItem;
  subject?: SubjectItem;
  facultyMaster?: FacultyItem;
  semester?: SemesterItem;
  isActive: boolean;
}

export default function SubjectFacultyAssignmentsPage() {
  const [sectionId, setSectionId] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [facultyMasterId, setFacultyMasterId] = useState('');
  const [semesterId, setSemesterId] = useState('');
  const [sectionFilter, setSectionFilter] = useState('');
  const [facultyFilter, setFacultyFilter] = useState('');
  const [notice, setNotice] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { data: sections } = useApi<any>('/academics/sections?take=500&skip=0');
  const { data: subjects } = useApi<any>('/academics/subjects?take=500&skip=0');
  const { data: faculty } = useApi<FacultyItem[]>(
    '/academics/resources/faculty',
  );
  const { data: semesters } = useApi<SemesterItem[]>('/academics/semesters');

  const assignmentQuery = useMemo(() => {
    const params = new URLSearchParams();
    if (sectionFilter) params.set('sectionId', sectionFilter);
    if (facultyFilter) params.set('facultyMasterId', facultyFilter);
    const query = params.toString();
    return `/academics/resources/subject-faculty-assignments${query ? `?${query}` : ''}`;
  }, [sectionFilter, facultyFilter]);

  const {
    data: assignments,
    loading,
    error,
    refetch,
  } = useApi<SubjectFacultyAssignment[]>(assignmentQuery);

  const { mutate: createAssignment, loading: creating } = useMutation<any, any>(
    'post',
    '/academics/resources/subject-faculty-assignments',
  );

  const sectionRows = useMemo<SectionItem[]>(() => {
    if (Array.isArray(sections)) return sections;
    return sections?.data || [];
  }, [sections]);

  const subjectRows = useMemo<SubjectItem[]>(() => {
    if (Array.isArray(subjects)) return subjects;
    return subjects?.data || [];
  }, [subjects]);

  const onCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);

    if (!sectionId || !subjectId || !facultyMasterId) {
      setNotice({
        type: 'error',
        message: 'Section, subject and faculty are required.',
      });
      return;
    }

    try {
      await createAssignment({
        sectionId,
        subjectId,
        facultyMasterId,
        semesterId: semesterId || undefined,
      });
      setNotice({
        type: 'success',
        message: 'Assignment created successfully.',
      });
      await refetch();
    } catch (err: any) {
      const message = Array.isArray(err?.message)
        ? err.message.join(', ')
        : err?.message || 'Failed to create assignment';
      setNotice({ type: 'error', message });
    }
  };

  const onDelete = async (id: string) => {
    setDeletingId(id);
    setNotice(null);
    try {
      await apiClient.delete(
        `/academics/resources/subject-faculty-assignments/${id}`,
      );
      setNotice({
        type: 'success',
        message: 'Assignment removed successfully.',
      });
      await refetch();
    } catch (err: any) {
      const message = Array.isArray(err?.message)
        ? err.message.join(', ')
        : err?.message || 'Failed to remove assignment';
      setNotice({ type: 'error', message });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <ProtectedRoute>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-neutral-900">
              Subject-Faculty Assignments
            </h1>
            <p className="text-neutral-600 mt-1">
              Map section subjects to faculty for operational timetable
              ownership.
            </p>
          </div>
          <Link href="/academics">
            <Button variant="secondary">Back To Academics</Button>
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

        <Card className="mb-6">
          <CardHeader
            title="Create Assignment"
            subtitle="Backend: POST /academics/resources/subject-faculty-assignments"
          />
          <CardBody>
            <form
              className="grid grid-cols-1 md:grid-cols-5 gap-3"
              onSubmit={onCreate}
            >
              <Select
                label="Section"
                value={sectionId}
                onChange={(e) => setSectionId(e.target.value)}
                options={[
                  { value: '', label: 'Select Section' },
                  ...sectionRows.map((s) => ({
                    value: s.id,
                    label: `${s.sectionCode || s.name} - ${s.name}`,
                  })),
                ]}
              />
              <Select
                label="Subject"
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                options={[
                  { value: '', label: 'Select Subject' },
                  ...subjectRows.map((s) => ({
                    value: s.id,
                    label: `${s.code} - ${s.name}`,
                  })),
                ]}
              />
              <Select
                label="Faculty"
                value={facultyMasterId}
                onChange={(e) => setFacultyMasterId(e.target.value)}
                options={[
                  { value: '', label: 'Select Faculty' },
                  ...(faculty || []).map((f) => ({
                    value: f.id,
                    label: `${f.code} - ${f.name}`,
                  })),
                ]}
              />
              <Select
                label="Semester"
                value={semesterId}
                onChange={(e) => setSemesterId(e.target.value)}
                options={[
                  { value: '', label: 'Optional' },
                  ...(semesters || []).map((s) => ({
                    value: s.id,
                    label: `Sem ${s.number} - ${s.name}`,
                  })),
                ]}
              />
              <div className="flex items-end">
                <Button
                  type="submit"
                  isLoading={creating}
                  disabled={creating}
                  className="w-full"
                >
                  Create
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Assignments" subtitle="Active mappings" />
          <CardBody>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
              <Select
                label="Filter By Section"
                value={sectionFilter}
                onChange={(e) => setSectionFilter(e.target.value)}
                options={[
                  { value: '', label: 'All Sections' },
                  ...sectionRows.map((s) => ({
                    value: s.id,
                    label: `${s.sectionCode || s.name} - ${s.name}`,
                  })),
                ]}
              />
              <Select
                label="Filter By Faculty"
                value={facultyFilter}
                onChange={(e) => setFacultyFilter(e.target.value)}
                options={[
                  { value: '', label: 'All Faculty' },
                  ...(faculty || []).map((f) => ({
                    value: f.id,
                    label: `${f.code} - ${f.name}`,
                  })),
                ]}
              />
              <div className="flex items-end">
                <Button
                  variant="secondary"
                  onClick={() => refetch()}
                  className="w-full"
                >
                  Refresh
                </Button>
              </div>
            </div>

            {error && (
              <Alert type="error" message={error.message} autoClose={false} />
            )}
            {loading ? (
              <p className="text-neutral-600">Loading assignments...</p>
            ) : !(assignments || []).length ? (
              <p className="text-neutral-600">No assignments found.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-neutral-200">
                      <th className="text-left px-2 py-2">Section</th>
                      <th className="text-left px-2 py-2">Subject</th>
                      <th className="text-left px-2 py-2">Faculty</th>
                      <th className="text-left px-2 py-2">Semester</th>
                      <th className="text-right px-2 py-2">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(assignments || []).map((a) => (
                      <tr key={a.id} className="border-b border-neutral-100">
                        <td className="px-2 py-2">
                          {a.section?.sectionCode || a.section?.name || '-'}
                        </td>
                        <td className="px-2 py-2">
                          {a.subject?.code || '-'} {a.subject?.name || ''}
                        </td>
                        <td className="px-2 py-2">
                          {a.facultyMaster?.code || '-'}{' '}
                          {a.facultyMaster?.name || ''}
                        </td>
                        <td className="px-2 py-2">
                          {a.semester ? `Sem ${a.semester.number}` : 'All'}
                        </td>
                        <td className="px-2 py-2 text-right">
                          <Button
                            size="sm"
                            variant="ghost"
                            isLoading={deletingId === a.id}
                            onClick={() => onDelete(a.id)}
                          >
                            Remove
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </ProtectedRoute>
  );
}
