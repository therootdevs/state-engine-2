'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth';
import { getRoleHomePath, normalizeRole } from '@/lib/rbac';

export default function AccessRestrictedRedirectPage() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace('/login');
      return;
    }
    router.replace(getRoleHomePath(normalizeRole(user?.role)));
  }, [isAuthenticated, router, user?.role]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100">
      <div className="h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-slate-900" />
    </div>
  );
}
