'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, BookOpen, Users } from 'lucide-react';
import { useApi } from '@/hooks/useApi';
import apiClient from '@/lib/api';
import { Alert } from '@/components/Alert';
import { Button } from '@/components/Button';
import { Card, CardBody } from '@/components/Card';
import { Input } from '@/components/Input';
import { Modal } from '@/components/Modal';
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

export default function AdminSectionsPage() {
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

  const filteredSections = useMemo(() => {
    if (!sections) return [];
    if (!searchQuery) return sections;

    const query = searchQuery.toLowerCase();
    return sections.filter(
      (section) =>
        section.name.toLowerCase().includes(query) ||
        section.department?.name.toLowerCase().includes(query),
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
        {
          subjectIds: selectedSubjects,
        },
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
    setSelectedSubjects(assignedSubjectsResponse.map((subject) => subject.id));
  }, [selectedSection, assignedSubjectsResponse]);

  React.useEffect(() => {
    if (!sections || sections.length === 0) return;

    const sectionId = searchParams.get('sectionId');
    if (!sectionId) return;

    const targetSection = sections.find((section) => section.id === sectionId);
    if (targetSection) {
      handleAssignSubjects(targetSection);
      router.replace('/admin/academics/sections');
    }
  }, [sections, searchParams, router]);

  const isLoading = sectionsLoading || subjectsLoading;

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/academics"
          className="inline-flex items-center gap-1 text-sky-600 hover:text-sky-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Academics
        </Link>
        <h1 className="mt-3 text-3xl font-bold text-slate-900">Sections</h1>
        <p className="mt-1 text-sm text-slate-600">
          Manage sections and assign subjects without leaving admin experience.
        </p>
      </div>

      {sectionsError ? (
        <Alert
          type="error"
          title="Error Loading Sections"
          message={sectionsError.message || 'Failed to load sections data'}
        />
      ) : null}

      {feedback ? (
        <Alert
          type={feedback.type}
          message={feedback.message}
          autoClose={false}
          onClose={() => setFeedback(null)}
        />
      ) : null}

      <Input
        label="Search Sections"
        placeholder="Search by section name or department..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
      />

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((item) => (
            <div
              key={item}
              className="h-20 animate-pulse rounded-xl bg-slate-100"
            />
          ))}
        </div>
      ) : filteredSections.length > 0 ? (
        <div className="space-y-8">
          {(() => {
            const grouped = new Map<string, Section[]>();
            filteredSections.forEach((section) => {
              const departmentId = section.department?.id || 'unknown';
              if (!grouped.has(departmentId)) grouped.set(departmentId, []);
              grouped.get(departmentId)!.push(section);
            });

            return Array.from(grouped.entries()).map(
              ([departmentId, departmentSections]) => (
                <div key={departmentId}>
                  <h2 className="mb-4 text-xl font-bold text-slate-900">
                    {departmentSections[0]?.department?.name || 'Department'}
                  </h2>

                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {departmentSections.map((section) => (
                      <Card
                        key={section.id}
                        className="hover:shadow-soft-lg transition-shadow"
                      >
                        <CardBody>
                          <div>
                            <p className="text-lg font-semibold text-slate-900">
                              {section.name}
                            </p>
                            <p className="mt-1 text-sm text-slate-600">
                              {section.department?.code || 'N/A'}
                            </p>
                          </div>

                          <div className="mt-4 flex items-center gap-2 text-xs text-slate-600">
                            <Users className="h-4 w-4" />
                            <span>Members in this section</span>
                          </div>

                          <div className="mt-4 border-t border-slate-200 pt-4">
                            <Button
                              variant="secondary"
                              size="sm"
                              className="w-full"
                              onClick={() => handleAssignSubjects(section)}
                            >
                              <BookOpen className="mr-2 h-4 w-4" />
                              Assign Subjects
                            </Button>
                          </div>
                        </CardBody>
                      </Card>
                    ))}
                  </div>
                </div>
              ),
            );
          })()}
        </div>
      ) : (
        <Card>
          <CardBody>
            <div className="py-12 text-center">
              <Users className="mx-auto mb-4 h-12 w-12 text-slate-300" />
              <p className="mb-2 text-lg font-medium text-slate-900">
                No Sections Found
              </p>
              <p className="text-slate-600">
                Create sections from department management and assign subjects
                here.
              </p>
            </div>
          </CardBody>
        </Card>
      )}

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
        <div className="max-h-96 space-y-4 overflow-y-auto">
          {assignedSubjectsLoading ? (
            <p className="py-4 text-center text-sm text-slate-600">
              Loading assigned subjects...
            </p>
          ) : subjects && subjects.length > 0 ? (
            <div className="space-y-2">
              {subjects.map((subject) => (
                <label
                  key={subject.id}
                  className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 p-3 hover:bg-slate-50"
                >
                  <input
                    type="checkbox"
                    checked={selectedSubjects.includes(subject.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedSubjects([...selectedSubjects, subject.id]);
                      } else {
                        setSelectedSubjects(
                          selectedSubjects.filter((id) => id !== subject.id),
                        );
                      }
                    }}
                    className="h-4 w-4"
                  />
                  <div className="flex-1">
                    <p className="font-medium text-slate-900">{subject.name}</p>
                    <p className="text-xs text-slate-600">
                      {subject.code} • {subject.credits} credits
                    </p>
                  </div>
                </label>
              ))}
            </div>
          ) : (
            <p className="py-4 text-center text-sm text-slate-600">
              No subjects available. Create subjects first.
            </p>
          )}
        </div>
      </Modal>
    </div>
  );
}
