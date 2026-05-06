'use client';

import React, { useMemo, useState } from 'react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useApi } from '@/hooks/useApi';
import apiClient from '@/lib/api';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { Button } from '@/components/Button';
import { Select, TextArea } from '@/components/Input';
import { Alert } from '@/components/Alert';

interface StudentItem {
  id: string;
  registrationNo: string;
  user?: {
    firstName?: string;
    lastName?: string;
  };
}

interface StudentCompliance {
  profileComplete?: boolean;
  idProofSubmitted?: boolean;
  addressProofSubmitted?: boolean;
  previousMarksheetSubmitted?: boolean;
  medicalRecordSubmitted?: boolean;
  consentFormSubmitted?: boolean;
  notes?: string;
}

export default function AdmissionsCompliancePage() {
  const [studentId, setStudentId] = useState('');
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [form, setForm] = useState<StudentCompliance>({
    profileComplete: false,
    idProofSubmitted: false,
    addressProofSubmitted: false,
    previousMarksheetSubmitted: false,
    medicalRecordSubmitted: false,
    consentFormSubmitted: false,
    notes: '',
  });

  const { data: studentsData } = useApi<
    StudentItem[] | { data: StudentItem[] }
  >('/students?take=500&skip=0');
  const students = useMemo(() => {
    if (Array.isArray(studentsData)) return studentsData;
    return studentsData?.data || [];
  }, [studentsData]);

  const { data: complianceData, refetch: refetchCompliance } =
    useApi<StudentCompliance>(
      studentId ? `/admissions/students/${studentId}/compliance` : null,
    );

  React.useEffect(() => {
    if (complianceData) {
      setForm({
        profileComplete: !!complianceData.profileComplete,
        idProofSubmitted: !!complianceData.idProofSubmitted,
        addressProofSubmitted: !!complianceData.addressProofSubmitted,
        previousMarksheetSubmitted: !!complianceData.previousMarksheetSubmitted,
        medicalRecordSubmitted: !!complianceData.medicalRecordSubmitted,
        consentFormSubmitted: !!complianceData.consentFormSubmitted,
        notes: complianceData.notes || '',
      });
    }
  }, [complianceData]);

  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setFeedback(null);
    if (!studentId) {
      setFeedback({ type: 'error', message: 'Please select a student' });
      return;
    }

    try {
      setSaving(true);
      await apiClient.put(`/admissions/students/${studentId}/compliance`, form);
      await refetchCompliance();
      setFeedback({ type: 'success', message: 'Compliance updated' });
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err?.message || 'Failed to update compliance',
      });
    } finally {
      setSaving(false);
    }
  };

  const options = [
    { value: '', label: 'Select student' },
    ...students.map((s) => ({
      value: s.id,
      label:
        `${s.user?.firstName || ''} ${s.user?.lastName || ''} (${s.registrationNo})`.trim(),
    })),
  ];

  const checks: Array<{ key: keyof StudentCompliance; label: string }> = [
    { key: 'profileComplete', label: 'Profile Complete' },
    { key: 'idProofSubmitted', label: 'ID Proof Submitted' },
    { key: 'addressProofSubmitted', label: 'Address Proof Submitted' },
    {
      key: 'previousMarksheetSubmitted',
      label: 'Previous Marksheet Submitted',
    },
    { key: 'medicalRecordSubmitted', label: 'Medical Record Submitted' },
    { key: 'consentFormSubmitted', label: 'Consent Form Submitted' },
  ];

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-neutral-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-neutral-900">
              Student Compliance
            </h1>
            <p className="text-neutral-600 mt-1">
              Track admission checklist completion for each student.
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
            <CardHeader title="Compliance Checklist" />
            <CardBody>
              <div className="mb-4">
                <Select
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  options={options}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {checks.map((item) => (
                  <label
                    key={item.key}
                    className="flex items-center gap-3 border border-neutral-200 rounded-lg px-3 py-2 bg-white"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(form[item.key])}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, [item.key]: e.target.checked }))
                      }
                    />
                    <span className="text-sm text-neutral-800">
                      {item.label}
                    </span>
                  </label>
                ))}
              </div>

              <div className="mt-4">
                <TextArea
                  label="Notes"
                  value={form.notes || ''}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, notes: e.target.value }))
                  }
                  rows={3}
                />
              </div>

              <div className="mt-4">
                <Button onClick={handleSave} isLoading={saving}>
                  Save Compliance
                </Button>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </ProtectedRoute>
  );
}
