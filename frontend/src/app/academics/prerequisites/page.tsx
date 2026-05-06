'use client';

import React, { useMemo, useState } from 'react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useApi } from '@/hooks/useApi';
import apiClient from '@/lib/api';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { Button } from '@/components/Button';
import { Input, Select } from '@/components/Input';
import { Alert } from '@/components/Alert';

interface SubjectItem {
  id: string;
  code: string;
  name: string;
}

interface SubjectPrerequisite {
  id: string;
  minScore?: number;
  prerequisiteSubject?: SubjectItem;
}

export default function SubjectPrerequisitesPage() {
  const [subjectId, setSubjectId] = useState('');
  const [prerequisiteSubjectId, setPrerequisiteSubjectId] = useState('');
  const [minScore, setMinScore] = useState('40');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const { data: subjectsData } = useApi<SubjectItem[]>('/academics/subjects');
  const subjects = useMemo(() => subjectsData || [], [subjectsData]);

  const { data: prerequisitesData, refetch } = useApi<SubjectPrerequisite[]>(
    subjectId ? `/academics/subjects/${subjectId}/prerequisites` : null,
  );

  const prerequisiteOptions = useMemo(() => {
    return [
      { value: '', label: 'Select prerequisite subject' },
      ...subjects
        .filter((s) => s.id !== subjectId)
        .map((s) => ({ value: s.id, label: `${s.code} - ${s.name}` })),
    ];
  }, [subjects, subjectId]);

  const subjectOptions = [
    { value: '', label: 'Select subject' },
    ...subjects.map((s) => ({ value: s.id, label: `${s.code} - ${s.name}` })),
  ];

  const handleAdd = async () => {
    setFeedback(null);
    if (!subjectId || !prerequisiteSubjectId) {
      setFeedback({
        type: 'error',
        message: 'Select both subject and prerequisite subject',
      });
      return;
    }

    try {
      setSaving(true);
      await apiClient.post('/academics/subjects/prerequisites', {
        subjectId,
        prerequisiteSubjectId,
        minScore: Number(minScore),
      });
      setPrerequisiteSubjectId('');
      setMinScore('40');
      await refetch();
      setFeedback({ type: 'success', message: 'Prerequisite added' });
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err?.message || 'Failed to add prerequisite',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-neutral-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-neutral-900">
              Subject Prerequisites
            </h1>
            <p className="text-neutral-600 mt-1">
              Define mandatory prerequisite subjects and minimum scores.
            </p>
          </div>

          {feedback && (
            <Alert
              type={feedback.type}
              message={feedback.message}
              autoClose={false}
              onClose={() => setFeedback(null)}
            />
          )}

          <Card>
            <CardHeader title="Add Prerequisite" />
            <CardBody>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                <Select
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                  options={subjectOptions}
                />
                <Select
                  value={prerequisiteSubjectId}
                  onChange={(e) => setPrerequisiteSubjectId(e.target.value)}
                  options={prerequisiteOptions}
                />
                <Input
                  type="number"
                  label="Minimum Score"
                  value={minScore}
                  onChange={(e) => setMinScore(e.target.value)}
                />
              </div>
              <div className="mt-4">
                <Button onClick={handleAdd} isLoading={saving}>
                  Add Rule
                </Button>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Current Rules" />
            <CardBody>
              {!subjectId ? (
                <p className="text-neutral-600">
                  Select a subject to view its prerequisites.
                </p>
              ) : (prerequisitesData || []).length === 0 ? (
                <p className="text-neutral-600">No prerequisites configured.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-neutral-50 border-b border-neutral-200">
                      <tr>
                        <th className="px-4 py-2 text-left">
                          Prerequisite Subject
                        </th>
                        <th className="px-4 py-2 text-left">Min Score</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(prerequisitesData || []).map((item) => (
                        <tr
                          key={item.id}
                          className="border-b border-neutral-200"
                        >
                          <td className="px-4 py-2">
                            {item.prerequisiteSubject?.code || ''} -{' '}
                            {item.prerequisiteSubject?.name || '-'}
                          </td>
                          <td className="px-4 py-2">{item.minScore ?? '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    </ProtectedRoute>
  );
}
