'use client';

import React, { useMemo } from 'react';
import { Card } from '@/components/Card';
import { Alert } from '@/components/Alert';
import { useApi } from '@/hooks/useApi';
import { useAuthStore } from '@/store/auth';
import { hasCapabilityAction } from '@/lib/rbac';

interface StudentMe {
  id: string;
}

interface ExamTimetable {
  id: string;
  name: string;
  code: string;
  type: string;
  examDate: string;
  duration?: number;
  subject?: { name?: string; code?: string };
}

interface ResultRow {
  id: string;
  marksObtained?: number;
  grade?: string;
  exam?: {
    id: string;
    name?: string;
    code?: string;
    examDate?: string;
    subject?: { name?: string };
  };
}

export default function StudentExamsPage() {
  const capabilities = useAuthStore((state) => state.capabilities || []);
  const canStudentsView = hasCapabilityAction(capabilities, 'students', 'view');
  const options = { staleTimeMs: 10000, refetchIntervalMs: 15000 };

  const { data: me } = useApi<StudentMe>(
    canStudentsView ? '/students/me' : null,
    options,
  );
  const { data: examsPayload, loading } = useApi<
    { data?: ExamTimetable[] } | ExamTimetable[]
  >(canStudentsView ? '/exams?take=200&skip=0' : null, options);
  const { data: resultsPayload } = useApi<ResultRow[] | { data?: ResultRow[] }>(
    canStudentsView && me?.id ? `/exams/results/student/${me.id}` : null,
    options,
  );

  const exams = useMemo(
    () =>
      Array.isArray(examsPayload)
        ? examsPayload
        : Array.isArray(examsPayload?.data)
          ? examsPayload.data
          : [],
    [examsPayload],
  );

  const results = useMemo(
    () =>
      Array.isArray(resultsPayload)
        ? resultsPayload
        : Array.isArray(resultsPayload?.data)
          ? resultsPayload.data
          : [],
    [resultsPayload],
  );

  const upcomingExams = useMemo(
    () =>
      exams
        .filter((exam) => new Date(exam.examDate).getTime() >= Date.now())
        .sort(
          (a, b) =>
            new Date(a.examDate).getTime() - new Date(b.examDate).getTime(),
        ),
    [exams],
  );

  const recentResults = useMemo(
    () =>
      [...results].sort(
        (a, b) =>
          new Date(b.exam?.examDate || 0).getTime() -
          new Date(a.exam?.examDate || 0).getTime(),
      ),
    [results],
  );

  return (
    <div className="space-y-5">
      {!canStudentsView ? (
        <Alert
          type="error"
          message="Exam access is restricted by your role permissions."
          autoClose={false}
        />
      ) : null}

      <Card>
        <h2 className="text-xl font-bold text-slate-900">Exam Center</h2>
        <p className="mt-1 text-sm text-slate-600">
          View upcoming exams and your published results.
        </p>
      </Card>

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <h3 className="text-lg font-semibold text-slate-900">
            Upcoming Exams
          </h3>
          <div className="mt-3 space-y-2">
            {(loading ? [] : upcomingExams.slice(0, 12)).map((exam) => (
              <div
                key={exam.id}
                className="rounded-lg border border-slate-200 bg-white p-3"
              >
                <p className="text-sm font-semibold text-slate-900">
                  {exam.name} ({exam.code})
                </p>
                <p className="text-xs text-slate-600">
                  {exam.subject?.name || '-'} • {exam.type}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {new Date(exam.examDate).toLocaleString()}{' '}
                  {exam.duration ? `• ${exam.duration} min` : ''}
                </p>
              </div>
            ))}
            {!loading && upcomingExams.length === 0 ? (
              <p className="text-sm text-slate-500">
                No upcoming exams published.
              </p>
            ) : null}
          </div>
        </Card>

        <Card>
          <h3 className="text-lg font-semibold text-slate-900">My Results</h3>
          <div className="mt-3 space-y-2">
            {recentResults.slice(0, 12).map((result) => (
              <div
                key={result.id}
                className="rounded-lg border border-slate-200 bg-white p-3"
              >
                <p className="text-sm font-semibold text-slate-900">
                  {result.exam?.name || 'Exam'} ({result.exam?.code || '-'})
                </p>
                <p className="text-xs text-slate-600">
                  {result.exam?.subject?.name || '-'} • Grade:{' '}
                  {result.grade || '-'}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Marks: {result.marksObtained ?? '-'} •{' '}
                  {result.exam?.examDate
                    ? new Date(result.exam.examDate).toLocaleDateString()
                    : '-'}
                </p>
              </div>
            ))}
            {recentResults.length === 0 ? (
              <p className="text-sm text-slate-500">
                No results published yet.
              </p>
            ) : null}
          </div>
        </Card>
      </section>
    </div>
  );
}

