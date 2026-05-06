'use client';

import React, { useState, useMemo } from 'react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useApi } from '@/hooks/useApi';
import apiClient from '@/lib/api';
import { Card, CardBody } from '@/components/Card';
import { Button } from '@/components/Button';
import { Badge } from '@/components/Badge';
import { Alert } from '@/components/Alert';
import { Input } from '@/components/Input';
import { Modal } from '@/components/Modal';
import {
  ArrowLeft,
  Plus,
  Building2,
  BookOpen,
  Edit,
  Trash2,
} from 'lucide-react';
import Link from 'next/link';

interface Department {
  id: string;
  name: string;
  code: string;
  branchId: string;
}

interface Branch {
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

interface Section {
  id: string;
  name: string;
  sectionCode: string;
  branchId: string;
  departmentId: string;
  academicYear: string;
  capacity?: number;
}

export default function DepartmentsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isSectionsModalOpen, setIsSectionsModalOpen] = useState(false);
  const [selectedDept, setSelectedDept] = useState<Department | null>(null);
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const [sectionSaving, setSectionSaving] = useState(false);
  const [sectionError, setSectionError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    branchId: '',
  });
  const currentYear = new Date().getFullYear();
  const [sectionFormData, setSectionFormData] = useState({
    name: '',
    sectionCode: '',
    academicYear: `${currentYear}-${currentYear + 1}`,
    capacity: '40',
  });

  // Fetch data
  const {
    data: departments,
    loading: deptsLoading,
    error: deptsError,
    refetch: refetchDepartments,
  } = useApi<Department[]>('/academics/departments');
  const { data: subjects, loading: subjectsLoading } = useApi<Subject[]>(
    '/academics/subjects',
  );
  const { data: branches, loading: branchesLoading } = useApi<Branch[]>(
    '/academics/branches',
  );
  const {
    data: sections,
    loading: sectionsLoading,
    refetch: refetchSections,
  } = useApi<Section[]>('/academics/sections?take=500&skip=0');

  // Filter departments by search
  const filteredDepts = useMemo(() => {
    if (!departments) return [];
    if (!searchQuery) return departments;

    const query = searchQuery.toLowerCase();
    return departments.filter(
      (d) =>
        d.name.toLowerCase().includes(query) ||
        d.code.toLowerCase().includes(query),
    );
  }, [departments, searchQuery]);

  const selectedDeptSections = useMemo(() => {
    if (!sections || !selectedDept) return [];
    return sections.filter(
      (section) => section.departmentId === selectedDept.id,
    );
  }, [sections, selectedDept]);

  const handleCreateDept = () => {
    setFormData({ name: '', code: '', branchId: branches?.[0]?.id || '' });
    setSelectedDept(null);
    setIsCreateModalOpen(true);
  };

  const handleEditDept = (dept: Department) => {
    setSelectedDept(dept);
    setFormData({ name: dept.name, code: dept.code, branchId: dept.branchId });
    setIsEditModalOpen(true);
  };

  const handleManageSections = (dept: Department) => {
    setSelectedDept(dept);
    setEditingSectionId(null);
    setSectionError(null);
    setSectionFormData({
      name: '',
      sectionCode: '',
      academicYear: `${currentYear}-${currentYear + 1}`,
      capacity: '40',
    });
    setIsSectionsModalOpen(true);
  };

  const handleDeleteDept = async (deptId: string) => {
    const confirmed = window.confirm('Delete this department?');
    if (!confirmed) return;

    try {
      await apiClient.delete(`/academics/departments/${deptId}`);
      await refetchDepartments();
      setFeedback({
        type: 'success',
        message: 'Department deleted successfully',
      });
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err?.message || 'Failed to delete department',
      });
    }
  };

  const handleSubmitCreate = async () => {
    if (!formData.name || !formData.code || !formData.branchId) {
      setFeedback({ type: 'error', message: 'Please fill in all fields' });
      return;
    }

    try {
      setSaving(true);
      await apiClient.post('/academics/departments', {
        name: formData.name.trim(),
        code: formData.code.trim(),
        branchId: formData.branchId,
      });
      await refetchDepartments();
      setIsCreateModalOpen(false);
      setFeedback({
        type: 'success',
        message: 'Department created successfully',
      });
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err?.message || 'Failed to create department',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitEdit = async () => {
    if (!formData.name || !formData.code || !selectedDept) {
      setFeedback({ type: 'error', message: 'Please fill in all fields' });
      return;
    }

    try {
      setSaving(true);
      await apiClient.put(`/academics/departments/${selectedDept.id}`, {
        name: formData.name.trim(),
        code: formData.code.trim(),
      });
      await refetchDepartments();
      setIsEditModalOpen(false);
      setFeedback({
        type: 'success',
        message: 'Department updated successfully',
      });
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err?.message || 'Failed to update department',
      });
    } finally {
      setSaving(false);
    }
  };

  const isLoading = deptsLoading || subjectsLoading;
  const hasError = deptsError;

  const getErrorMessage = (err: any, fallback: string) => {
    const message = err?.message;
    if (Array.isArray(message)) return message.join(', ');
    if (typeof message === 'string' && message.length > 0) return message;
    return fallback;
  };

  const handleCreateSection = async () => {
    if (!selectedDept) return;
    if (
      !sectionFormData.name ||
      !sectionFormData.sectionCode ||
      !sectionFormData.academicYear
    ) {
      setSectionError('Name, section code, and academic year are required.');
      return;
    }

    try {
      setSectionSaving(true);
      setSectionError(null);
      await apiClient.post('/academics/sections', {
        name: sectionFormData.name.trim(),
        sectionCode: sectionFormData.sectionCode.trim(),
        branchId: selectedDept.branchId,
        departmentId: selectedDept.id,
        academicYear: sectionFormData.academicYear.trim(),
        capacity: sectionFormData.capacity
          ? Number(sectionFormData.capacity)
          : undefined,
      });

      await refetchSections();
      setSectionFormData({
        name: '',
        sectionCode: '',
        academicYear: `${currentYear}-${currentYear + 1}`,
        capacity: '40',
      });
    } catch (err: any) {
      setSectionError(getErrorMessage(err, 'Failed to create section'));
    } finally {
      setSectionSaving(false);
    }
  };

  const handleEditSectionStart = (section: Section) => {
    setEditingSectionId(section.id);
    setSectionError(null);
    setSectionFormData({
      name: section.name,
      sectionCode: section.sectionCode,
      academicYear: section.academicYear,
      capacity: section.capacity ? String(section.capacity) : '',
    });
  };

  const handleUpdateSection = async () => {
    if (!editingSectionId || !sectionFormData.name) {
      setSectionError('Section name is required for update.');
      return;
    }

    try {
      setSectionSaving(true);
      setSectionError(null);
      await apiClient.put(`/academics/sections/${editingSectionId}`, {
        name: sectionFormData.name.trim(),
        capacity: sectionFormData.capacity
          ? Number(sectionFormData.capacity)
          : undefined,
      });

      await refetchSections();
      setEditingSectionId(null);
      setSectionFormData({
        name: '',
        sectionCode: '',
        academicYear: `${currentYear}-${currentYear + 1}`,
        capacity: '40',
      });
    } catch (err: any) {
      setSectionError(getErrorMessage(err, 'Failed to update section'));
    } finally {
      setSectionSaving(false);
    }
  };

  const handleDeleteSection = async (sectionId: string) => {
    const confirmed = window.confirm('Delete this section?');
    if (!confirmed) return;

    try {
      setSectionSaving(true);
      setSectionError(null);
      await apiClient.delete(`/academics/sections/${sectionId}`);
      await refetchSections();
    } catch (err: any) {
      setSectionError(getErrorMessage(err, 'Failed to delete section'));
    } finally {
      setSectionSaving(false);
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-neutral-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8 flex items-center justify-between">
            <div>
              <Link
                href="/academics"
                className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 mb-4"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Academics
              </Link>
              <h1 className="text-4xl font-bold text-neutral-900">
                Departments
              </h1>
              <p className="text-neutral-600 mt-2">
                Manage academic departments and their subjects
              </p>
            </div>
            <Button onClick={handleCreateDept}>
              <Plus className="w-4 h-4 mr-2" />
              New Department
            </Button>
          </div>

          {/* Error State */}
          {hasError && (
            <Alert
              type="error"
              title="Error Loading Departments"
              message={hasError.message || 'Failed to load departments data'}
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

          {/* Search */}
          <div className="mb-8">
            <Input
              label="Search Departments"
              placeholder="Search by name or code..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Loading State */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div
                  key={i}
                  className="h-48 bg-neutral-100 rounded-lg animate-pulse"
                />
              ))}
            </div>
          ) : filteredDepts && filteredDepts.length > 0 ? (
            // Departments Grid
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredDepts.map((dept) => (
                <Card
                  key={dept.id}
                  className="hover:shadow-soft-lg transition-shadow flex flex-col"
                >
                  <div className="space-y-4 flex-1">
                    <CardBody>
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-lg font-semibold text-neutral-900">
                            {dept.name}
                          </p>
                          <p className="text-sm text-neutral-600 mt-1">
                            {dept.code}
                          </p>
                        </div>
                        <Building2 className="w-5 h-5 text-blue-500" />
                      </div>

                      {/* Subject Count */}
                      <div className="pt-4 border-t border-neutral-200">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-sm font-medium text-neutral-700">
                            Subjects
                          </span>
                          <Badge variant="info">
                            {subjects?.filter((s) => s.departmentId === dept.id)
                              .length || 0}
                          </Badge>
                        </div>

                        {/* Subject List Preview */}
                        <div className="space-y-2">
                          {subjects
                            ?.filter((s) => s.departmentId === dept.id)
                            .slice(0, 3)
                            .map((subject) => (
                              <div
                                key={subject.id}
                                className="flex items-center justify-between text-xs bg-neutral-50 p-2 rounded"
                              >
                                <div className="flex items-center gap-2">
                                  <BookOpen className="w-3 h-3 text-neutral-500" />
                                  <span className="font-medium text-neutral-700">
                                    {subject.code}
                                  </span>
                                </div>
                                <span className="text-neutral-600">
                                  {subject.credits} cr
                                </span>
                              </div>
                            ))}
                        </div>

                        {subjects?.filter((s) => s.departmentId === dept.id)
                          .length ||
                          (0 > 3 && (
                            <p className="text-xs text-blue-600 mt-2">
                              +
                              {(subjects?.filter(
                                (s) => s.departmentId === dept.id,
                              ).length || 0) - 3}{' '}
                              more
                            </p>
                          ))}
                      </div>
                    </CardBody>
                  </div>

                  {/* Actions */}
                  <div className="border-t border-neutral-200 pt-4 flex gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleManageSections(dept)}
                    >
                      Sections
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleEditDept(dept)}
                    >
                      <Edit className="w-4 h-4 mr-1" />
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleDeleteDept(dept.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            // Empty State
            <Card>
              <CardBody>
                <div className="text-center py-12">
                  <Building2 className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
                  <p className="text-lg font-medium text-neutral-900 mb-2">
                    No Departments Found
                  </p>
                  <p className="text-neutral-600 mb-6">
                    Create departments to organize your academic structure
                  </p>
                  <Button onClick={handleCreateDept}>
                    <Plus className="w-4 h-4 mr-2" />
                    Create First Department
                  </Button>
                </div>
              </CardBody>
            </Card>
          )}
        </div>

        {/* Create Department Modal */}
        <Modal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          title="Create New Department"
          footer={
            <>
              <Button
                variant="secondary"
                onClick={() => setIsCreateModalOpen(false)}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button onClick={handleSubmitCreate} isLoading={saving}>
                Create Department
              </Button>
            </>
          }
        >
          <div className="space-y-4">
            <Input
              label="Branch"
              value={
                branchesLoading
                  ? 'Loading branches...'
                  : branches?.find((b) => b.id === formData.branchId)?.name ||
                    'Select branch in list below'
              }
              disabled
            />
            <select
              value={formData.branchId}
              onChange={(e) =>
                setFormData({ ...formData, branchId: e.target.value })
              }
              className="w-full px-3 py-2 border border-neutral-300 rounded-lg"
            >
              <option value="">Select Branch</option>
              {(branches || []).map((branch) => (
                <option key={branch.id} value={branch.id}>
                  {branch.name} ({branch.code})
                </option>
              ))}
            </select>
            <Input
              label="Department Name"
              placeholder="e.g., Computer Science"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
            />
            <Input
              label="Department Code"
              placeholder="e.g., CS"
              value={formData.code}
              onChange={(e) =>
                setFormData({ ...formData, code: e.target.value })
              }
            />
          </div>
        </Modal>

        {/* Edit Department Modal */}
        <Modal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          title={`Edit Department: ${selectedDept?.name}`}
          footer={
            <>
              <Button
                variant="secondary"
                onClick={() => setIsEditModalOpen(false)}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button onClick={handleSubmitEdit} isLoading={saving}>
                Save Changes
              </Button>
            </>
          }
        >
          <div className="space-y-4">
            <Input
              label="Department Name"
              placeholder="e.g., Computer Science"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
            />
            <Input
              label="Department Code"
              placeholder="e.g., CS"
              value={formData.code}
              onChange={(e) =>
                setFormData({ ...formData, code: e.target.value })
              }
            />
          </div>
        </Modal>

        {/* Manage Sections Modal */}
        <Modal
          isOpen={isSectionsModalOpen}
          onClose={() => setIsSectionsModalOpen(false)}
          title={`Manage Sections: ${selectedDept?.name || ''}`}
          size="lg"
          footer={
            <>
              <Button
                variant="secondary"
                onClick={() => setIsSectionsModalOpen(false)}
                disabled={sectionSaving}
              >
                Close
              </Button>
              <Button
                onClick={
                  editingSectionId ? handleUpdateSection : handleCreateSection
                }
                isLoading={sectionSaving}
              >
                {editingSectionId ? 'Update Section' : 'Create Section'}
              </Button>
            </>
          }
        >
          <div className="space-y-4">
            {sectionError && (
              <Alert
                type="error"
                title="Section Error"
                message={sectionError}
              />
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Input
                label="Section Name"
                placeholder="e.g., A"
                value={sectionFormData.name}
                onChange={(e) =>
                  setSectionFormData({
                    ...sectionFormData,
                    name: e.target.value,
                  })
                }
              />
              <Input
                label="Section Code"
                placeholder="e.g., CS-A"
                value={sectionFormData.sectionCode}
                onChange={(e) =>
                  setSectionFormData({
                    ...sectionFormData,
                    sectionCode: e.target.value,
                  })
                }
                disabled={!!editingSectionId}
              />
              <Input
                label="Academic Year"
                placeholder="e.g., 2026-2027"
                value={sectionFormData.academicYear}
                onChange={(e) =>
                  setSectionFormData({
                    ...sectionFormData,
                    academicYear: e.target.value,
                  })
                }
                disabled={!!editingSectionId}
              />
              <Input
                label="Capacity"
                type="number"
                min="1"
                value={sectionFormData.capacity}
                onChange={(e) =>
                  setSectionFormData({
                    ...sectionFormData,
                    capacity: e.target.value,
                  })
                }
              />
            </div>

            {editingSectionId && (
              <div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setEditingSectionId(null);
                    setSectionFormData({
                      name: '',
                      sectionCode: '',
                      academicYear: `${currentYear}-${currentYear + 1}`,
                      capacity: '40',
                    });
                    setSectionError(null);
                  }}
                >
                  Cancel Editing
                </Button>
              </div>
            )}

            <div className="border-t border-neutral-200 pt-3">
              <p className="text-sm font-medium text-neutral-900 mb-2">
                Existing Sections ({selectedDeptSections.length})
              </p>

              {sectionsLoading ? (
                <p className="text-sm text-neutral-600">Loading sections...</p>
              ) : selectedDeptSections.length > 0 ? (
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {selectedDeptSections.map((section) => (
                    <div
                      key={section.id}
                      className="flex items-center justify-between border border-neutral-200 rounded-lg px-3 py-2"
                    >
                      <div>
                        <p className="text-sm font-semibold text-neutral-900">
                          {section.name} ({section.sectionCode})
                        </p>
                        <p className="text-xs text-neutral-600">
                          Year: {section.academicYear} • Capacity:{' '}
                          {section.capacity || 'N/A'}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleEditSectionStart(section)}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteSection(section.id)}
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-neutral-600">
                  No sections yet for this department.
                </p>
              )}
            </div>
          </div>
        </Modal>
      </div>
    </ProtectedRoute>
  );
}
