'use client';

import React, { Suspense, useState, useMemo } from 'react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useApi } from '@/hooks/useApi';
import apiClient from '@/lib/api';
import { Card, CardBody } from '@/components/Card';
import { Button } from '@/components/Button';
import { Alert } from '@/components/Alert';
import { Input } from '@/components/Input';
import { Modal } from '@/components/Modal';
import { ArrowLeft, BookOpen, Users } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ApiResponse } from '@/types';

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
  credits: number;
}

interface Section {
  id: string;
  name: string;
  department: Department;
}

function SectionsPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchQuery, setSearchQuery] = useState('');
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [selectedSection, setSelectedSection] = useState<Section | null>(null);
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Fetch data
  const {
    data: sections,
    loading: sectionsLoading,
    error: sectionsError,
    refetch: refetchSections,
  } = useApi<Section[]>('/academics/sections');
  const { data: subjects, loading: subjectsLoading } = useApi<Subject[]>(
    '/academics/subjects',
  );
  const { data: assignedSubjectsResponse, loading: assignedSubjectsLoading } =
    useApi<Subject[]>(
      selectedSection
        ? `/academics/sections/${selectedSection.id}/subjects`
        : null,
    );

  // Filter sections by search
  const filteredSections = useMemo(() => {
    if (!sections) return [];
    if (!searchQuery) return sections;

    const query = searchQuery.toLowerCase();
    return sections.filter(
      (s) =>
        s.name.toLowerCase().includes(query) ||
        s.department?.name.toLowerCase().includes(query),
    );
  }, [sections, searchQuery]);

  const handleAssignSubjects = (section: Section) => {
    setFeedback(null);
    setSelectedSection(section);
    setSelectedSubjects([]);
    setIsAssignModalOpen(true);
  };

  const handleSubmitAssignment = async () => {
    if (!selectedSection) return;

    setIsSaving(true);
    setFeedback(null);
    try {
      await apiClient.post<ApiResponse<Subject[]>>(
        `/academics/sections/${selectedSection.id}/subjects`,
        { subjectIds: selectedSubjects },
      );

      setFeedback({
        type: 'success',
        message: `Subjects assigned to ${selectedSection.name} successfully`,
      });
      setIsAssignModalOpen(false);
      await refetchSections();
    } catch (e: any) {
      const message = Array.isArray(e?.message)
        ? e.message.join(', ')
        : e?.message || 'Failed to assign subjects';
      setFeedback({ type: 'error', message });
    } finally {
      setIsSaving(false);
    }
  };

  React.useEffect(() => {
    if (!selectedSection || !assignedSubjectsResponse) return;
    setSelectedSubjects(assignedSubjectsResponse.map((s) => s.id));
  }, [selectedSection, assignedSubjectsResponse]);

  React.useEffect(() => {
    if (!sections || sections.length === 0) return;
    const sectionId = searchParams.get('sectionId');
    if (!sectionId) return;

    const targetSection = sections.find((s) => s.id === sectionId);
    if (targetSection) {
      handleAssignSubjects(targetSection);
      router.replace('/academics/sections');
    }
  }, [sections, searchParams, router]);

  const isLoading = sectionsLoading || subjectsLoading;
  const hasError = sectionsError;

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-neutral-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header with Back Link */}
          <div className="mb-8">
            <Link
              href="/academics"
              className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 mb-4"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Academics
            </Link>
            <h1 className="text-4xl font-bold text-neutral-900">Sections</h1>
            <p className="text-neutral-600 mt-2">
              Manage sections and assign subjects to them
            </p>
          </div>

          {/* Error State */}
          {hasError && (
            <Alert
              type="error"
              title="Error Loading Sections"
              message={hasError.message || 'Failed to load sections data'}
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
              label="Search Sections"
              placeholder="Search by section name or department..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Loading State */}
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="h-20 bg-neutral-100 rounded-lg animate-pulse"
                />
              ))}
            </div>
          ) : filteredSections && filteredSections.length > 0 ? (
            // Sections Grid by Department
            <div className="space-y-8">
              {(() => {
                // Group sections by department
                const grouped = new Map<string, Section[]>();
                filteredSections.forEach((section) => {
                  const deptId = section.department?.id || 'unknown';
                  if (!grouped.has(deptId)) {
                    grouped.set(deptId, []);
                  }
                  grouped.get(deptId)!.push(section);
                });

                return Array.from(grouped.entries()).map(
                  ([deptId, deptSections]) => (
                    <div key={deptId}>
                      <h2 className="text-xl font-bold text-neutral-900 mb-4">
                        {deptSections[0]?.department?.name || 'Department'}
                      </h2>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {deptSections.map((section) => (
                          <Card
                            key={section.id}
                            className="hover:shadow-soft-lg transition-shadow"
                          >
                            <div className="space-y-4">
                              <CardBody>
                                <div>
                                  <p className="text-lg font-semibold text-neutral-900">
                                    {section.name}
                                  </p>
                                  <p className="text-sm text-neutral-600 mt-1">
                                    {section.department?.code || 'N/A'}
                                  </p>
                                </div>

                                <div className="flex items-center gap-2 text-xs text-neutral-600">
                                  <Users className="w-4 h-4" />
                                  <span>Members in this section</span>
                                </div>

                                <div className="pt-4 border-t border-neutral-200">
                                  <Button
                                    variant="secondary"
                                    size="sm"
                                    className="w-full"
                                    onClick={() =>
                                      handleAssignSubjects(section)
                                    }
                                  >
                                    <BookOpen className="w-4 h-4 mr-2" />
                                    Assign Subjects
                                  </Button>
                                </div>
                              </CardBody>
                            </div>
                          </Card>
                        ))}
                      </div>
                    </div>
                  ),
                );
              })()}
            </div>
          ) : (
            // Empty State
            <Card>
              <CardBody>
                <div className="text-center py-12">
                  <Users className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
                  <p className="text-lg font-medium text-neutral-900 mb-2">
                    No Sections Found
                  </p>
                  <p className="text-neutral-600">
                    Create sections to organize students and assign subjects
                  </p>
                </div>
              </CardBody>
            </Card>
          )}
        </div>

        {/* Assign Subjects Modal */}
        <Modal
          isOpen={isAssignModalOpen}
          onClose={() => setIsAssignModalOpen(false)}
          title={`Assign Subjects to ${selectedSection?.name}`}
          size="lg"
          footer={
            <>
              <Button
                variant="secondary"
                onClick={() => setIsAssignModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSubmitAssignment}
                disabled={isSaving || selectedSubjects.length === 0}
                isLoading={isSaving}
              >
                Assign ({selectedSubjects.length})
              </Button>
            </>
          }
        >
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {assignedSubjectsLoading ? (
              <p className="text-sm text-neutral-600 text-center py-4">
                Loading assigned subjects...
              </p>
            ) : subjects && subjects.length > 0 ? (
              <div className="space-y-2">
                {subjects.map((subject) => (
                  <label
                    key={subject.id}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-neutral-50 border border-neutral-200 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedSubjects.includes(subject.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedSubjects([
                            ...selectedSubjects,
                            subject.id,
                          ]);
                        } else {
                          setSelectedSubjects(
                            selectedSubjects.filter((id) => id !== subject.id),
                          );
                        }
                      }}
                      className="w-4 h-4"
                    />
                    <div className="flex-1">
                      <p className="font-medium text-neutral-900">
                        {subject.name}
                      </p>
                      <p className="text-xs text-neutral-600">
                        {subject.code} • {subject.credits} credits
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            ) : (
              <p className="text-sm text-neutral-600 text-center py-4">
                No subjects available. Create subjects first.
              </p>
            )}
          </div>
        </Modal>
      </div>
    </ProtectedRoute>
  );
}

export default function SectionsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-neutral-50 flex items-center justify-center text-neutral-600">
          Loading...
        </div>
      }
    >
      <SectionsPageContent />
    </Suspense>
  );
}
