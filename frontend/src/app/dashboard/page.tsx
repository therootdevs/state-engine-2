'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth';
import { getRoleHomePath, normalizeRole } from '@/lib/rbac';

export default function DashboardRedirectPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading, user } = useAuthStore();

  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated) {
      router.replace('/login');
      return;
    }

    router.replace(getRoleHomePath(normalizeRole(user?.role)));
  }, [isAuthenticated, isLoading, router, user?.role]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-slate-900" />
    </div>
  );
}
