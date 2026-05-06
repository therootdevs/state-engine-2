'use client';

import React, { useEffect, useMemo, useState } from 'react';
import apiClient from '@/lib/api';
import { Card } from '@/components/Card';
import { Alert } from '@/components/Alert';
import { useAuthStore } from '@/store/auth';
import { hasCapabilityAction } from '@/lib/rbac';

interface Envelope<T> {
  statusCode: number;
  message: string;
  data: T;
}

interface SectionSubject {
  subject?: { id?: string; name?: string; code?: string };
  id?: string;
}

interface StudentMeResponse {
  enrollments?: Array<{
    section?: {
      sectionSubjects?: SectionSubject[];
    };
  }>;
}

export default function StudentSubjectsPage() {
  const capabilities = useAuthStore((state) => state.capabilities || []);
  const canStudentsView = hasCapabilityAction(capabilities, 'students', 'view');
  const [me, setMe] = useState<StudentMeResponse | null>(null);

  useEffect(() => {
    let active = true;

    if (!canStudentsView) {
      setMe(null);
      return () => {
        active = false;
      };
    }

    apiClient
      .get<Envelope<StudentMeResponse>>('/students/me')
      .then((response) => {
        if (active) setMe(response.data.data);
      })
      .catch(() => {
        if (active) setMe(null);
      });

    return () => {
      active = false;
    };
  }, [canStudentsView]);

  const subjects = useMemo(() => {
    const map = new Map<string, { name: string; code: string }>();

    (me?.enrollments || []).forEach((enrollment) => {
      (enrollment.section?.sectionSubjects || []).forEach((row) => {
        const id = row.subject?.id || row.id;
        if (!id) return;
        map.set(id, {
          name: row.subject?.name || 'Subject',
          code: row.subject?.code || '-',
        });
      });
    });

    return Array.from(map.entries()).map(([id, data]) => ({ id, ...data }));
  }, [me]);

  return (
    <div className="space-y-4">
      {!canStudentsView ? (
        <Alert
          type="error"
          message="Subject access is restricted by your role permissions."
          autoClose={false}
        />
      ) : null}

      <Card>
        <h2 className="text-xl font-bold text-slate-900">My Subjects</h2>
        <p className="mt-1 text-sm text-slate-600">
          Role-scoped API: /students/me
        </p>
      </Card>

      <Card>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {subjects.map((subject) => (
            <div
              key={subject.id}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2"
            >
              <p className="text-sm font-semibold text-slate-900">
                {subject.name}
              </p>
              <p className="text-xs text-slate-600">{subject.code}</p>
            </div>
          ))}
          {subjects.length === 0 ? (
            <p className="text-sm text-slate-500">
              No subject enrollment data yet.
            </p>
          ) : null}
        </div>
      </Card>
    </div>
  );
}
