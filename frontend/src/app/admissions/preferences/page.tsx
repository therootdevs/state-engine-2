'use client';

import React, { useMemo, useState } from 'react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useApi } from '@/hooks/useApi';
import apiClient from '@/lib/api';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { Button } from '@/components/Button';
import { Select, Input } from '@/components/Input';
import { Alert } from '@/components/Alert';

interface ParentItem {
  id: string;
  relation: string;
  user?: {
    firstName?: string;
    lastName?: string;
    email?: string;
  };
}

interface ParentCommunicationPreference {
  emailEnabled?: boolean;
  smsEnabled?: boolean;
  pushEnabled?: boolean;
  doNotDisturbStart?: string;
  doNotDisturbEnd?: string;
}

interface StudentParentMap {
  id: string;
  isPrimary: boolean;
  studentProfile?: {
    id: string;
    registrationNo?: string;
    user?: {
      firstName?: string;
      lastName?: string;
    };
  };
}

export default function ParentPreferencesPage() {
  const [parentId, setParentId] = useState('');
  const [form, setForm] = useState<ParentCommunicationPreference>({
    emailEnabled: true,
    smsEnabled: false,
    pushEnabled: true,
    doNotDisturbStart: '',
    doNotDisturbEnd: '',
  });
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const { data: parentsData } = useApi<ParentItem[] | { data: ParentItem[] }>(
    '/admissions/parents?take=500&skip=0',
  );
  const parents = useMemo(() => {
    if (Array.isArray(parentsData)) return parentsData;
    return parentsData?.data || [];
  }, [parentsData]);

  const { data: prefData, refetch } = useApi<ParentCommunicationPreference>(
    parentId ? `/admissions/parents/${parentId}/preferences` : null,
  );
  const { data: parentStudentsData } = useApi<StudentParentMap[]>(
    parentId ? `/admissions/parents/${parentId}/students` : null,
  );

  React.useEffect(() => {
    if (!prefData) return;
    setForm({
      emailEnabled: prefData.emailEnabled ?? true,
      smsEnabled: prefData.smsEnabled ?? false,
      pushEnabled: prefData.pushEnabled ?? true,
      doNotDisturbStart: prefData.doNotDisturbStart || '',
      doNotDisturbEnd: prefData.doNotDisturbEnd || '',
    });
  }, [prefData]);

  const parentOptions = [
    { value: '', label: 'Select parent' },
    ...parents.map((p) => ({
      value: p.id,
      label:
        `${p.user?.firstName || ''} ${p.user?.lastName || ''} (${p.relation})`.trim(),
    })),
  ];

  const handleSave = async () => {
    setFeedback(null);
    if (!parentId) {
      setFeedback({ type: 'error', message: 'Please select a parent profile' });
      return;
    }

    try {
      setSaving(true);
      await apiClient.put(`/admissions/parents/${parentId}/preferences`, {
        emailEnabled: !!form.emailEnabled,
        smsEnabled: !!form.smsEnabled,
        pushEnabled: !!form.pushEnabled,
        doNotDisturbStart: form.doNotDisturbStart || undefined,
        doNotDisturbEnd: form.doNotDisturbEnd || undefined,
      });
      await refetch();
      setFeedback({ type: 'success', message: 'Preferences saved' });
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err?.message || 'Failed to save preferences',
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
              Parent Communication Preferences
            </h1>
            <p className="text-neutral-600 mt-1">
              Configure notification channel preferences and DND windows.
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
            <CardHeader title="Preference Settings" />
            <CardBody>
              <div className="mb-4">
                <Select
                  value={parentId}
                  onChange={(e) => setParentId(e.target.value)}
                  options={parentOptions}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <label className="flex items-center gap-3 border border-neutral-200 rounded-lg px-3 py-2 bg-white">
                  <input
                    type="checkbox"
                    checked={!!form.emailEnabled}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, emailEnabled: e.target.checked }))
                    }
                  />
                  <span className="text-sm text-neutral-800">Email</span>
                </label>
                <label className="flex items-center gap-3 border border-neutral-200 rounded-lg px-3 py-2 bg-white">
                  <input
                    type="checkbox"
                    checked={!!form.smsEnabled}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, smsEnabled: e.target.checked }))
                    }
                  />
                  <span className="text-sm text-neutral-800">SMS</span>
                </label>
                <label className="flex items-center gap-3 border border-neutral-200 rounded-lg px-3 py-2 bg-white">
                  <input
                    type="checkbox"
                    checked={!!form.pushEnabled}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, pushEnabled: e.target.checked }))
                    }
                  />
                  <span className="text-sm text-neutral-800">Push</span>
                </label>
              </div>

              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="DND Start (HH:mm)"
                  placeholder="22:00"
                  value={form.doNotDisturbStart || ''}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      doNotDisturbStart: e.target.value,
                    }))
                  }
                />
                <Input
                  label="DND End (HH:mm)"
                  placeholder="06:00"
                  value={form.doNotDisturbEnd || ''}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, doNotDisturbEnd: e.target.value }))
                  }
                />
              </div>

              <div className="mt-4">
                <Button onClick={handleSave} isLoading={saving}>
                  Save Preferences
                </Button>
              </div>

              <div className="mt-6 rounded-lg border border-neutral-200 p-3">
                <p className="text-sm font-semibold text-neutral-800">
                  Linked Students
                </p>
                {(parentStudentsData || []).length === 0 ? (
                  <p className="mt-2 text-sm text-neutral-600">
                    No students mapped to this parent.
                  </p>
                ) : (
                  <div className="mt-2 space-y-2">
                    {(parentStudentsData || []).map((mapping) => (
                      <div
                        key={mapping.id}
                        className="rounded border border-neutral-200 px-3 py-2 text-sm"
                      >
                        <p className="font-medium text-neutral-900">
                          {mapping.studentProfile?.user?.firstName || ''}{' '}
                          {mapping.studentProfile?.user?.lastName || ''}
                        </p>
                        <p className="text-neutral-600">
                          {mapping.studentProfile?.registrationNo || '-'}
                          {mapping.isPrimary ? ' | PRIMARY' : ''}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </ProtectedRoute>
  );
}
