'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useApi, useMutation } from '@/hooks/useApi';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { Alert } from '@/components/Alert';

interface GradingBand {
  grade: string;
  minPercentage: number;
  maxPercentage: number;
  gradePoint?: number;
  isPassing?: boolean;
}

interface GradingScheme {
  id: string;
  name: string;
  isActive: boolean;
  grades: GradingBand[];
}

interface BandForm {
  grade: string;
  minPercentage: string;
  maxPercentage: string;
  gradePoint: string;
  isPassing: boolean;
}

export default function GradingSchemesPage() {
  const [name, setName] = useState('');
  const [bands, setBands] = useState<BandForm[]>([
    {
      grade: 'A+',
      minPercentage: '90',
      maxPercentage: '100',
      gradePoint: '10',
      isPassing: true,
    },
    {
      grade: 'A',
      minPercentage: '80',
      maxPercentage: '89.99',
      gradePoint: '9',
      isPassing: true,
    },
    {
      grade: 'B',
      minPercentage: '70',
      maxPercentage: '79.99',
      gradePoint: '8',
      isPassing: true,
    },
    {
      grade: 'C',
      minPercentage: '60',
      maxPercentage: '69.99',
      gradePoint: '7',
      isPassing: true,
    },
    {
      grade: 'F',
      minPercentage: '0',
      maxPercentage: '59.99',
      gradePoint: '0',
      isPassing: false,
    },
  ]);
  const [notice, setNotice] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const { data, loading, error, refetch } = useApi<GradingScheme[]>(
    '/exams/grading-schemes',
  );
  const { mutate: createScheme, loading: creating } = useMutation<any, any>(
    'post',
    '/exams/grading-schemes',
  );

  const schemes = useMemo(() => data || [], [data]);

  const updateBand = (
    idx: number,
    key: keyof BandForm,
    value: string | boolean,
  ) => {
    setBands((prev) =>
      prev.map((band, i) => (i === idx ? { ...band, [key]: value } : band)),
    );
  };

  const addBand = () => {
    setBands((prev) => [
      ...prev,
      {
        grade: '',
        minPercentage: '0',
        maxPercentage: '0',
        gradePoint: '',
        isPassing: true,
      },
    ]);
  };

  const removeBand = (idx: number) => {
    setBands((prev) => prev.filter((_, i) => i !== idx));
  };

  const onCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);

    if (!name.trim() || bands.length === 0) {
      setNotice({
        type: 'error',
        message: 'Name and at least one grading band are required.',
      });
      return;
    }

    try {
      await createScheme({
        name,
        grades: bands.map((b) => ({
          grade: b.grade.trim(),
          minPercentage: Number(b.minPercentage),
          maxPercentage: Number(b.maxPercentage),
          gradePoint: b.gradePoint === '' ? undefined : Number(b.gradePoint),
          isPassing: b.isPassing,
        })),
      });
      setNotice({
        type: 'success',
        message: 'Grading scheme created successfully.',
      });
      setName('');
      await refetch();
    } catch (err: any) {
      const message = Array.isArray(err?.message)
        ? err.message.join(', ')
        : err?.message || 'Failed to create grading scheme';
      setNotice({ type: 'error', message });
    }
  };

  return (
    <ProtectedRoute>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-neutral-900">
              Grading Schemes
            </h1>
            <p className="text-neutral-600 mt-1">
              Configure reusable grade bands and grade points for exam/result
              automation.
            </p>
          </div>
          <Link href="/exams">
            <Button variant="secondary">Back To Exams</Button>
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
            title="Create Grading Scheme"
            subtitle="Backend: POST /exams/grading-schemes"
          />
          <CardBody>
            <form onSubmit={onCreate} className="space-y-4">
              <Input
                label="Scheme Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="CBCS 10 Point"
                required
              />

              <div className="space-y-3">
                {bands.map((band, idx) => (
                  <div
                    key={`${idx}-${band.grade}`}
                    className="grid grid-cols-1 md:grid-cols-6 gap-2 items-end rounded-lg border border-neutral-200 p-3"
                  >
                    <Input
                      label="Grade"
                      value={band.grade}
                      onChange={(e) => updateBand(idx, 'grade', e.target.value)}
                      placeholder="A+"
                    />
                    <Input
                      label="Min %"
                      type="number"
                      value={band.minPercentage}
                      onChange={(e) =>
                        updateBand(idx, 'minPercentage', e.target.value)
                      }
                    />
                    <Input
                      label="Max %"
                      type="number"
                      value={band.maxPercentage}
                      onChange={(e) =>
                        updateBand(idx, 'maxPercentage', e.target.value)
                      }
                    />
                    <Input
                      label="Grade Point"
                      type="number"
                      value={band.gradePoint}
                      onChange={(e) =>
                        updateBand(idx, 'gradePoint', e.target.value)
                      }
                    />
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-2">
                        Passing
                      </label>
                      <input
                        type="checkbox"
                        checked={band.isPassing}
                        onChange={(e) =>
                          updateBand(idx, 'isPassing', e.target.checked)
                        }
                        className="h-4 w-4"
                      />
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => removeBand(idx)}
                      disabled={bands.length === 1}
                    >
                      Remove
                    </Button>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <Button type="button" variant="secondary" onClick={addBand}>
                  Add Grade Band
                </Button>
                <Button type="submit" isLoading={creating} disabled={creating}>
                  Create Scheme
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Configured Schemes"
            subtitle={`${schemes.length} record(s)`}
          />
          <CardBody>
            {error && (
              <Alert type="error" message={error.message} autoClose={false} />
            )}
            {loading ? (
              <p className="text-neutral-600">Loading grading schemes...</p>
            ) : schemes.length === 0 ? (
              <p className="text-neutral-600">No grading schemes found.</p>
            ) : (
              <div className="space-y-3">
                {schemes.map((scheme) => (
                  <div
                    key={scheme.id}
                    className="rounded-lg border border-neutral-200 p-3"
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-neutral-900">
                        {scheme.name}
                      </p>
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${scheme.isActive ? 'bg-green-100 text-green-800' : 'bg-neutral-100 text-neutral-700'}`}
                      >
                        {scheme.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <div className="mt-2 overflow-x-auto">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="border-b border-neutral-100">
                            <th className="text-left py-1">Grade</th>
                            <th className="text-left py-1">Range</th>
                            <th className="text-left py-1">Point</th>
                            <th className="text-left py-1">Pass</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(scheme.grades || []).map((band, i) => (
                            <tr
                              key={`${scheme.id}-${i}`}
                              className="border-b border-neutral-50 last:border-b-0"
                            >
                              <td className="py-1">{band.grade}</td>
                              <td className="py-1">
                                {band.minPercentage} - {band.maxPercentage}
                              </td>
                              <td className="py-1">{band.gradePoint ?? '-'}</td>
                              <td className="py-1">
                                {band.isPassing ? 'Yes' : 'No'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </ProtectedRoute>
  );
}
