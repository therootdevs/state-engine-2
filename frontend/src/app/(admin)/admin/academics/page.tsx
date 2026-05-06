'use client';

import { BookOpen, Layers, Shapes } from 'lucide-react';
import { useApi } from '@/hooks/useApi';
import { Alert } from '@/components/Alert';
import { Card, MetricCard } from '@/components/Card';
import { extractRows, extractTotal } from '@/utils/apiPayload';
import Link from 'next/link';

interface SubjectRow {
  id: string;
  code?: string;
  name?: string;
}

interface SectionRow {
  id: string;
  name?: string;
  sectionCode?: string;
}

interface CurriculumItem {
  id: string;
  type?: string;
  title?: string;
}

interface Curriculum {
  id: string;
  code?: string;
  name?: string;
  items?: CurriculumItem[];
}

interface Paged<T> {
  data: T[];
  pagination?: {
    total: number;
  };
}

export default function AdminAcademicsPage() {
  const options = { staleTimeMs: 1000, refetchIntervalMs: 5000 };
  const {
    data: subjectsData,
    loading,
    error,
  } = useApi<Paged<SubjectRow> | SubjectRow[]>(
    '/academics/subjects?take=30&skip=0',
    options,
  );
  const { data: sectionsData } = useApi<Paged<SectionRow> | SectionRow[]>(
    '/academics/sections?take=30&skip=0',
    options,
  );
  const { data: curriculumsData } = useApi<
    Paged<Curriculum> | Curriculum[]
  >('/academics/curriculums?take=30&skip=0', options);

  const subjects = extractRows<SubjectRow>(subjectsData);
  const sections = extractRows<SectionRow>(sectionsData);
  const curriculums = extractRows<Curriculum>(curriculumsData);
  const curriculumItemsCount = curriculums.reduce(
    (sum, curriculum) => sum + (curriculum.items?.length || 0),
    0,
  );

  return (
    <div className="space-y-5">
      {error ? (
        <Alert
          type="error"
          title="Academics Load Failed"
          message={error.message}
          autoClose={false}
        />
      ) : null}

      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <MetricCard
          title="Subjects"
          value={
            loading ? '...' : extractTotal<SubjectRow>(subjectsData, subjects)
          }
          subtitle="Academic catalog"
          icon={BookOpen}
          tone="neutral"
        />
        <MetricCard
          title="Sections"
          value={
            loading ? '...' : extractTotal<SectionRow>(sectionsData, sections)
          }
          subtitle="Teaching groups"
          icon={Layers}
          tone="success"
        />
        <MetricCard
          title="Curriculums"
          value={
            loading
              ? '...'
                : extractTotal<Curriculum>(curriculumsData, curriculums)
          }
          subtitle={`Program structures • ${curriculumItemsCount} items`}
          icon={Shapes}
          tone="warning"
        />
      </section>

      <Card>
        <div className="mb-4 flex flex-wrap gap-2">
          <Link
            href="/admin/academics/departments"
            className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-700"
          >
            Manage Departments
          </Link>
          <Link
            href="/admin/academics/sections"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Manage Sections
          </Link>
          <Link
            href="/admin/academics/timetables"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Build Timetables
          </Link>
          <Link
            href="/admin/academics/prerequisites"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Subject Prerequisites
          </Link>
          <Link
            href="/admin/academics/operations"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Academic Ops
          </Link>
        </div>

        <h2 className="text-lg font-semibold text-slate-900">
          Recent Subjects
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Live data from /academics/subjects
        </p>

        <div className="mt-4 grid grid-cols-1 gap-2 md:grid-cols-2">
          {(loading ? [] : subjects.slice(0, 12)).map((subject) => (
            <div
              key={subject.id}
              className="rounded-lg border border-slate-200 bg-white p-3"
            >
              <p className="font-semibold text-slate-900">
                {subject.name || 'Subject'}
              </p>
              <p className="text-xs text-slate-600">
                Code: {subject.code || '-'}
              </p>
            </div>
          ))}
          {!loading && subjects.length === 0 ? (
            <p className="text-sm text-slate-500">No subjects found.</p>
          ) : null}
        </div>
      </Card>
    </div>
  );
}
