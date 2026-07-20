'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { useApi } from '@/hooks/useApi';
import { useAuthStore } from '@/store/auth';
import { hasCapabilityAction } from '@/lib/rbac';

interface EnhancedStudentRow {
  id: string;
  registrationNo?: string;
  rollNumber?: number;
  name?: string;
  email?: string;
  section?: { id?: string; name?: string; sectionCode?: string };
}

interface Section {
  id: string;
  name: string;
  sectionCode?: string;
}

export default function FacultyStudentsPage() {
  const capabilities = useAuthStore((state) => state.capabilities || []);
  const canStudentsView = hasCapabilityAction(capabilities, 'students', 'view');
  const [sectionId, setSectionId] = useState('');
  const [search, setSearch] = useState('');

  const { data: sections } = useApi<Section[]>(
    '/academics/sections?take=300&skip=0',
    {
      staleTimeMs: 10000,
      refetchIntervalMs: 15000,
    },
  );

  const endpoint = useMemo(() => {
    const query = new URLSearchParams({ take: '200', skip: '0' });
    if (search.trim()) query.set('search', search.trim());
    if (sectionId) query.set('section', sectionId);
    return `/students/enhanced/list?${query.toString()}`;
  }, [search, sectionId]);

  const { data: payload, loading } = useApi<
    EnhancedStudentRow[] | { data?: EnhancedStudentRow[] }
  >(canStudentsView ? endpoint : null, {
    staleTimeMs: 10000,
    refetchIntervalMs: 15000,
  });

  const students = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.data)
      ? payload.data
      : [];

  const total = students.length;
  const withEmail = students.filter((item) => Boolean(item.email)).length;

  return (
    <div className="space-y-4">
      <Card>
        <h2 className="text-xl font-bold text-slate-900">Assigned Students</h2>
        <p className="mt-1 text-sm text-slate-600">
          Roster, lookup, and quick student profile access.
        </p>
        {!canStudentsView ? (
          <p className="mt-2 text-sm text-rose-700">
            Your role does not have permission to view student data.
          </p>
        ) : null}

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name/registration"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <select
            value={sectionId}
            onChange={(e) => setSectionId(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">All Sections</option>
            {(sections || []).map((section) => (
              <option key={section.id} value={section.id}>
                {section.name}
                {section.sectionCode ? ` (${section.sectionCode})` : ''}
              </option>
            ))}
          </select>
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <span>Total: {total}</span>
            <span>With Email: {withEmail}</span>
          </div>
        </div>
      </Card>

      <Card>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {(loading ? [] : students).slice(0, 80).map((student) => (
            <div
              key={student.id}
              className="rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-700"
            >
              <p className="font-semibold text-slate-900">
                {(student.name || '').trim() || 'Student'}
              </p>
              <p className="text-xs text-slate-600">
                {student.registrationNo || '-'}
              </p>
              <p className="text-xs text-slate-600">
                {student.email || 'No email'}
              </p>
              <div className="mt-2">
                {canStudentsView ? (
                  <Link href={`/student-profile/${student.id}`}>
                    <Button size="sm" variant="secondary">
                      Open Profile
                    </Button>
                  </Link>
                ) : (
                  <Button size="sm" variant="secondary" disabled>
                    Profile Restricted
                  </Button>
                )}
              </div>
            </div>
          ))}
          {!loading && students.length === 0 ? (
            <p className="text-sm text-slate-500">No students found.</p>
          ) : null}
        </div>
      </Card>
    </div>
  );
}
