'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function LegacyStudentDashboardRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/student/dashboard');
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-slate-900" />
    </div>
  );
}
