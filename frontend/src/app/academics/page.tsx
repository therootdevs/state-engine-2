'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useApi, useMutation } from '@/hooks/useApi';
import apiClient from '@/lib/api';
import { Card, CardBody } from '@/components/Card';
import { Button } from '@/components/Button';
import { Badge } from '@/components/Badge';
import { Input } from '@/components/Input';
import { Modal } from '@/components/Modal';
import { Alert } from '@/components/Alert';
import {
  ChevronDown,
  ChevronRight,
  Plus,
  Book,
  LayoutGrid,
  BookOpen,
  Search,
} from 'lucide-react';

interface Department {
  id: string;
  name: string;
  code: string;
}

interface Subject {
  id: string;
  name: string;
  code: string;
  companyId: string;
  departmentId?: string;
  credits: number;
}

interface SectionSubject {
  subjectId: string;
}

interface Section {
  id: string;
  name: string;
  department: Department;
  sectionSubjects?: SectionSubject[];
}

interface GroupedAcademics {
  department: Department;
  subjects: Subject[];
  sections: Section[];
}

function DepartmentGroup({
  data,
  expandedDept,
  toggleExpand,
  onCreateSubject,
  onAssignSubjects,
  onEditSubject,
}: {
  data: GroupedAcademics;
  expandedDept: string | null;
  toggleExpand: (id: string) => void;
  onCreateSubject: (deptId: string) => void;
  onAssignSubjects: (sectionId: string) => void;
  onEditSubject: (subject: Subject) => void;
}) {
  const isExpanded = expandedDept === data.department.id;
  const subjectCount = data.subjects.length;
  const sectionCount = data.sections.length;

  return (
    <div className="mb-6">
      {/* Department Header */}
      <button
        onClick={() => toggleExpand(data.department.id)}
        className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-blue-25 hover:from-blue-100 hover:to-blue-50 rounded-lg border border-blue-200 transition-colors"
      >
        <div className="flex items-center gap-3">
          {isExpanded ? (
            <ChevronDown className="w-5 h-5 text-blue-600" />
          ) : (
            <ChevronRight className="w-5 h-5 text-blue-600" />
          )}
          <div className="flex items-center gap-3">
            <LayoutGrid className="w-5 h-5 text-blue-600" />
            <div className="text-left">
              <p className="font-semibold text-neutral-900">
                {data.department.name}
              </p>
              <p className="text-xs text-neutral-600">{data.department.code}</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="info">{subjectCount} Subjects</Badge>
          <Badge variant="default">{sectionCount} Sections</Badge>
        </div>
      </button>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="mt-3 ml-4 space-y-3 border-l-2 border-blue-200 pl-4">
          {/* Subjects Section */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Book className="w-4 h-4 text-neutral-600" />
                <p className="text-sm font-semibold text-neutral-700">
                  Subjects
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onCreateSubject(data.department.id)}
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>

            {data.subjects.length > 0 ? (
              <div className="space-y-2">
                {data.subjects.map((subject) => (
                  <div
                    key={subject.id}
                    className="bg-white border border-neutral-200 rounded-lg p-3 hover:shadow-soft-md transition-shadow"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="font-medium text-neutral-900">
                          {subject.name}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs bg-neutral-100 px-2 py-1 rounded text-neutral-700">
                            {subject.code}
                          </span>
                          <span className="text-xs text-neutral-500">
                            {subject.credits} credits
                          </span>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onEditSubject(subject)}
                      >
                        Edit
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4 bg-neutral-50 rounded-lg border border-dashed border-neutral-200">
                <BookOpen className="w-8 h-8 text-neutral-300 mx-auto mb-2" />
                <p className="text-sm text-neutral-500">No subjects yet</p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onCreateSubject(data.department.id)}
                  className="mt-2"
                >
                  Create First Subject
                </Button>
              </div>
            )}
          </div>

          {/* Sections Section */}
          {data.sections.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <LayoutGrid className="w-4 h-4 text-neutral-600" />
                <p className="text-sm font-semibold text-neutral-700">
                  Sections
                </p>
              </div>
              <div className="space-y-2">
                {data.sections.map((section) => (
                  <div
                    key={section.id}
                    className="bg-neutral-50 border border-neutral-200 rounded-lg p-3 flex items-center justify-between"
                  >
                    <div>
                      <p className="text-sm font-medium text-neutral-900">
                        {section.name}
                      </p>
                      <p className="text-xs text-neutral-500 mt-1">
                        {section.sectionSubjects?.length || 0} subjects assigned
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onAssignSubjects(section.id)}
                    >
                      Assign Subjects
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function AcademicsPage() {
  const router = useRouter();
  const [expandedDept, setExpandedDept] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingSubjectId, setEditingSubjectId] = useState<string | null>(null);
  const [newSubjectForm, setNewSubjectForm] = useState({
    name: '',
    code: '',
    credits: 4,
  });
  const [editSubjectForm, setEditSubjectForm] = useState({
    name: '',
    code: '',
    credits: 4,
  });
  const [savingEdit, setSavingEdit] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Fetch data
  const {
    data: departments,
    loading: deptsLoading,
    error: deptsError,
    refetch: refetchDepartments,
  } = useApi<Department[]>('/academics/departments');
  const {
    data: subjects,
    loading: subjectsLoading,
    error: subjectsError,
    refetch: refetchSubjects,
  } = useApi<Subject[]>('/academics/subjects');
  const { mutate: createSubject, loading: creatingSubject } = useMutation<
    Subject,
    { name: string; code: string; credits: number }
  >('post', '/academics/subjects');
  const {
    data: sections,
    loading: sectionsLoading,
    error: sectionsError,
    refetch: refetchSections,
  } = useApi<Section[]>('/academics/sections');

  // Group data by department
  const groupedData = useMemo(() => {
    if (!departments || !subjects || !sections) return [];

    return departments
      .map((dept) => ({
        department: dept,
        subjects: subjects.filter((s) => s.departmentId === dept.id),
        sections: sections.filter((sec) => sec.department?.id === dept.id),
      }))
      .filter((group) => {
        if (!searchQuery) return true;
        const query = searchQuery.toLowerCase();
        return (
          group.department.name.toLowerCase().includes(query) ||
          group.department.code.toLowerCase().includes(query) ||
          group.subjects.some(
            (s) =>
              s.name.toLowerCase().includes(query) ||
              s.code.toLowerCase().includes(query),
          )
        );
      });
  }, [departments, subjects, sections, searchQuery]);

  const toggleExpand = (deptId: string) => {
    setExpandedDept(expandedDept === deptId ? null : deptId);
  };

  const handleCreateSubject = () => {
    setFeedback(null);
    setIsCreateModalOpen(true);
  };

  const handleAssignSubjects = (sectionId: string) => {
    router.push(`/academics/sections?sectionId=${sectionId}`);
  };

  const handleEditSubject = (subject: Subject) => {
    setFeedback(null);
    setEditingSubjectId(subject.id);
    setEditSubjectForm({
      name: subject.name,
      code: subject.code,
      credits: subject.credits,
    });
    setIsEditModalOpen(true);
  };

  const handleSubmitSubject = async () => {
    if (!newSubjectForm.name || !newSubjectForm.code) {
      setFeedback({ type: 'error', message: 'Please fill in all fields' });
      return;
    }

    try {
      await createSubject({
        name: newSubjectForm.name.trim(),
        code: newSubjectForm.code.trim(),
        credits: newSubjectForm.credits,
      });
      setIsCreateModalOpen(false);
      setNewSubjectForm({ name: '', code: '', credits: 4 });
      await Promise.all([
        refetchSubjects(),
        refetchDepartments(),
        refetchSections(),
      ]);
      setFeedback({ type: 'success', message: 'Subject created successfully' });
    } catch (e: any) {
      setFeedback({
        type: 'error',
        message: e?.message || 'Failed to create subject',
      });
    }
  };

  const handleSubmitEditSubject = async () => {
    if (!editingSubjectId) return;
    if (!editSubjectForm.name || !editSubjectForm.code) {
      setFeedback({ type: 'error', message: 'Please fill in all fields' });
      return;
    }

    setSavingEdit(true);
    try {
      await apiClient.put(`/academics/subjects/${editingSubjectId}`, {
        name: editSubjectForm.name.trim(),
        code: editSubjectForm.code.trim(),
        credits: editSubjectForm.credits,
      });

      setIsEditModalOpen(false);
      setEditingSubjectId(null);
      await refetchSubjects();
      setFeedback({ type: 'success', message: 'Subject updated successfully' });
    } catch (e: any) {
      setFeedback({
        type: 'error',
        message: e?.message || 'Failed to update subject',
      });
    } finally {
      setSavingEdit(false);
    }
  };

  const isLoading = deptsLoading || subjectsLoading || sectionsLoading;
  const hasError = deptsError || subjectsError || sectionsError;

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-neutral-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-neutral-900">Academics</h1>
            <p className="text-neutral-600 mt-2">
              Manage departments, subjects, and sections
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                variant="secondary"
                onClick={() => router.push('/academics/session-control')}
              >
                Session Control
              </Button>
              <Button
                variant="secondary"
                onClick={() => router.push('/academics/resources')}
              >
                Resource Masters
              </Button>
              <Button
                variant="secondary"
                onClick={() => router.push('/academics/assignments')}
              >
                Faculty Assignments
              </Button>
              <Button
                variant="secondary"
                onClick={() => router.push('/academics/prerequisites')}
              >
                Subject Prerequisites
              </Button>
            </div>
          </div>

          {/* Error States */}
          {hasError && (
            <Alert
              type="error"
              title="Error Loading Data"
              message={
                (deptsError || subjectsError || sectionsError)?.message ||
                'Failed to load academics data'
              }
            />
          )}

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

          {/* Quick Access Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Link href="/academics/departments">
              <Card className="hover:shadow-soft-lg transition-shadow cursor-pointer h-full">
                <div className="text-center">
                  <CardBody>
                    <BookOpen className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                    <p className="text-sm font-medium text-neutral-700">
                      Departments
                    </p>
                    <p className="text-2xl font-bold text-neutral-900 mt-1">
                      {departments?.length || 0}
                    </p>
                  </CardBody>
                </div>
              </Card>
            </Link>

            <Link href="/academics/sections">
              <Card className="hover:shadow-soft-lg transition-shadow cursor-pointer h-full">
                <div className="text-center">
                  <CardBody>
                    <LayoutGrid className="w-8 h-8 text-green-500 mx-auto mb-2" />
                    <p className="text-sm font-medium text-neutral-700">
                      Sections
                    </p>
                    <p className="text-2xl font-bold text-neutral-900 mt-1">
                      {sections?.length || 0}
                    </p>
                  </CardBody>
                </div>
              </Card>
            </Link>

            <Card className="bg-gradient-to-br from-purple-50 to-indigo-50">
              <div className="text-center">
                <CardBody>
                  <Book className="w-8 h-8 text-purple-500 mx-auto mb-2" />
                  <p className="text-sm font-medium text-neutral-700">
                    Subjects
                  </p>
                  <p className="text-2xl font-bold text-neutral-900 mt-1">
                    {subjects?.length || 0}
                  </p>
                </CardBody>
              </div>
            </Card>
          </div>

          {/* Search & Create */}
          <div className="mb-8 flex gap-4 items-end">
            <div className="flex-1">
              <Input
                label="Search Departments & Subjects"
                placeholder="Search by name or code..."
                icon={<Search className="w-5 h-5" />}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button onClick={() => handleCreateSubject()} className="h-10">
              <Plus className="w-4 h-4 mr-2" />
              New Subject
            </Button>
          </div>

          {/* Loading State */}
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-16 bg-neutral-100 rounded-lg animate-pulse"
                />
              ))}
            </div>
          ) : groupedData.length > 0 ? (
            // Department Groups
            <div>
              {groupedData.map((group) => (
                <DepartmentGroup
                  key={group.department.id}
                  data={group}
                  expandedDept={expandedDept}
                  toggleExpand={toggleExpand}
                  onCreateSubject={handleCreateSubject}
                  onAssignSubjects={handleAssignSubjects}
                  onEditSubject={handleEditSubject}
                />
              ))}
            </div>
          ) : (
            // Empty State
            <Card>
              <CardBody>
                <div className="text-center py-12">
                  <LayoutGrid className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
                  <p className="text-lg font-medium text-neutral-900 mb-2">
                    No Departments Found
                  </p>
                  <p className="text-neutral-600 mb-6">
                    Create departments first to organize subjects and sections
                  </p>
                  <Link href="/academics/departments">
                    <Button variant="secondary">Create Department</Button>
                  </Link>
                </div>
              </CardBody>
            </Card>
          )}

          {/* Summary Stats */}
          {!isLoading && groupedData.length > 0 && (
            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardBody>
                  <p className="text-sm text-neutral-600">Total Departments</p>
                  <p className="text-3xl font-bold text-neutral-900 mt-2">
                    {departments?.length || 0}
                  </p>
                </CardBody>
              </Card>
              <Card>
                <CardBody>
                  <p className="text-sm text-neutral-600">Total Subjects</p>
                  <p className="text-3xl font-bold text-neutral-900 mt-2">
                    {subjects?.length || 0}
                  </p>
                </CardBody>
              </Card>
              <Card>
                <CardBody>
                  <p className="text-sm text-neutral-600">Total Sections</p>
                  <p className="text-3xl font-bold text-neutral-900 mt-2">
                    {sections?.length || 0}
                  </p>
                </CardBody>
              </Card>
            </div>
          )}
        </div>

        {/* Create Subject Modal */}
        <Modal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          title="Create New Subject"
          size="md"
          footer={
            <>
              <Button
                variant="secondary"
                onClick={() => setIsCreateModalOpen(false)}
                disabled={creatingSubject}
              >
                Cancel
              </Button>
              <Button onClick={handleSubmitSubject} isLoading={creatingSubject}>
                Create Subject
              </Button>
            </>
          }
        >
          <div className="space-y-6">
            <Input
              label="Subject Name"
              placeholder="e.g., Data Structures"
              value={newSubjectForm.name}
              onChange={(e) =>
                setNewSubjectForm({ ...newSubjectForm, name: e.target.value })
              }
              required
            />
            <Input
              label="Subject Code"
              placeholder="e.g., CS-101"
              value={newSubjectForm.code}
              onChange={(e) =>
                setNewSubjectForm({ ...newSubjectForm, code: e.target.value })
              }
              required
            />
            <Input
              label="Credits"
              type="number"
              value={newSubjectForm.credits.toString()}
              onChange={(e) =>
                setNewSubjectForm({
                  ...newSubjectForm,
                  credits: parseInt(e.target.value) || 0,
                })
              }
              required
            />
          </div>
        </Modal>

        <Modal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          title="Edit Subject"
          size="md"
          footer={
            <>
              <Button
                variant="secondary"
                onClick={() => setIsEditModalOpen(false)}
                disabled={savingEdit}
              >
                Cancel
              </Button>
              <Button onClick={handleSubmitEditSubject} isLoading={savingEdit}>
                Save Changes
              </Button>
            </>
          }
        >
          <div className="space-y-6">
            <Input
              label="Subject Name"
              value={editSubjectForm.name}
              onChange={(e) =>
                setEditSubjectForm({ ...editSubjectForm, name: e.target.value })
              }
              required
            />
            <Input
              label="Subject Code"
              value={editSubjectForm.code}
              onChange={(e) =>
                setEditSubjectForm({ ...editSubjectForm, code: e.target.value })
              }
              required
            />
            <Input
              label="Credits"
              type="number"
              value={editSubjectForm.credits.toString()}
              onChange={(e) =>
                setEditSubjectForm({
                  ...editSubjectForm,
                  credits: parseInt(e.target.value) || 0,
                })
              }
              required
            />
          </div>
        </Modal>
      </div>
    </ProtectedRoute>
  );
}
