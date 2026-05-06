'use client';

import React, { useEffect, useState } from 'react';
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

interface StudentProfile {
  registrationNo?: string;
  user?: {
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
  };
}

export default function StudentProfilePage() {
  const capabilities = useAuthStore((state) => state.capabilities || []);
  const canStudentsView = hasCapabilityAction(capabilities, 'students', 'view');
  const [profile, setProfile] = useState<StudentProfile | null>(null);

  useEffect(() => {
    let active = true;

    if (!canStudentsView) {
      setProfile(null);
      return () => {
        active = false;
      };
    }

    apiClient
      .get<Envelope<StudentProfile>>('/students/me')
      .then((response) => {
        if (active) setProfile(response.data.data);
      })
      .catch(() => {
        if (active) setProfile(null);
      });

    return () => {
      active = false;
    };
  }, [canStudentsView]);

  return (
    <div className="space-y-4">
      {!canStudentsView ? (
        <Alert
          type="error"
          message="Profile access is restricted by your role permissions."
          autoClose={false}
        />
      ) : null}

      <Card>
        <h2 className="text-xl font-bold text-slate-900">My Profile</h2>
        <p className="mt-1 text-sm text-slate-600">
          Read-only profile view for student experience.
        </p>
      </Card>

      <Card>
        <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-slate-500">Name</dt>
            <dd className="font-semibold text-slate-900">
              {(profile?.user?.firstName || '').trim()}{' '}
              {(profile?.user?.lastName || '').trim()}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Email</dt>
            <dd className="font-semibold text-slate-900">
              {profile?.user?.email || '-'}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Phone</dt>
            <dd className="font-semibold text-slate-900">
              {profile?.user?.phone || '-'}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Registration No.</dt>
            <dd className="font-semibold text-slate-900">
              {profile?.registrationNo || '-'}
            </dd>
          </div>
        </dl>
      </Card>
    </div>
  );
}
