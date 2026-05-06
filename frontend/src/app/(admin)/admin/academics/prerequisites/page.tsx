'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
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

interface PrerequisiteItem {
  id: string;
  minScore?: number;
  prerequisiteSubject?: SubjectItem;
}

export default function AdminPrerequisitesPage() {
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

  const { data: prerequisitesData, refetch } = useApi<PrerequisiteItem[]>(
    subjectId ? `/academics/subjects/${subjectId}/prerequisites` : null,
  );

  const prerequisiteOptions = useMemo(
    () => [
      { value: '', label: 'Select prerequisite subject' },
      ...subjects
        .filter((subject) => subject.id !== subjectId)
        .map((subject) => ({
          value: subject.id,
          label: `${subject.code} - ${subject.name}`,
        })),
    ],
    [subjects, subjectId],
  );

  const subjectOptions = [
    { value: '', label: 'Select subject' },
    ...subjects.map((subject) => ({
      value: subject.id,
      label: `${subject.code} - ${subject.name}`,
    })),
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
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/academics"
          className="inline-flex items-center gap-1 text-sky-600 hover:text-sky-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Academics
        </Link>
        <h1 className="mt-3 text-3xl font-bold text-slate-900">
          Subject Prerequisites
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Define mandatory prerequisite subjects and minimum scores.
        </p>
      </div>

      {feedback ? (
        <Alert
          type={feedback.type}
          message={feedback.message}
          autoClose={false}
          onClose={() => setFeedback(null)}
        />
      ) : null}

      <Card>
        <CardHeader title="Add Prerequisite" />
        <CardBody>
          <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-3">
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
            <p className="text-slate-600">
              Select a subject to view its prerequisites.
            </p>
          ) : (prerequisitesData || []).length === 0 ? (
            <p className="text-slate-600">No prerequisites configured.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-slate-200 bg-slate-50">
                  <tr>
                    <th className="px-4 py-2 text-left">
                      Prerequisite Subject
                    </th>
                    <th className="px-4 py-2 text-left">Min Score</th>
                  </tr>
                </thead>
                <tbody>
                  {(prerequisitesData || []).map((item) => (
                    <tr key={item.id} className="border-b border-slate-200">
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
  );
}
