'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { clearStoredToken, isAuthenticated } from '@/lib/auth';

export function ProtectedPlaceholderPage({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
      return;
    }

    setReady(true);
  }, [router]);

  if (!ready) {
    return <div className="status-shell">Checking session...</div>;
  }

  return (
    <main className="dashboard-shell">
      <section className="dashboard-card">
        <div className="dashboard-header">
          <div>
            <h1>{title}</h1>
            <p className="dashboard-copy">{description}</p>
          </div>

          <button
            type="button"
            className="secondary-button dashboard-logout"
            onClick={() => {
              clearStoredToken();
              router.push('/login');
            }}
          >
            Logout
          </button>
        </div>

        <section className="dashboard-panel">
          <div className="dashboard-panel-header">
            <div>
              <h2>Next Up</h2>
              <p>
                This workspace is connected so dashboard quick actions already
                flow here.
              </p>
            </div>
          </div>

          <p className="dashboard-placeholder">
            This page is intentionally minimal for now. The full workflow is the
            next build step.
          </p>
        </section>
      </section>
    </main>
  );
}
