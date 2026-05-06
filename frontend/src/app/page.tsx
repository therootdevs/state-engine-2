'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuthStore } from '@/store/auth';
import { getRoleHomePath, normalizeRole } from '@/lib/rbac';

export default function Home() {
  const router = useRouter();
  const { isAuthenticated, isLoading, user } = useAuthStore();

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        router.push('/login');
        return;
      }

      router.push(getRoleHomePath(normalizeRole(user?.role)));
    }
  }, [isAuthenticated, isLoading, router, user?.role]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin">
        <div className="w-12 h-12 border-4 border-neutral-200 border-t-blue-600 rounded-full" />
      </div>
    </div>
  );
}
