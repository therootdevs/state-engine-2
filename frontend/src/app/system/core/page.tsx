'use client';

import { FormEvent, useMemo, useState } from 'react';
import { Alert, ToastManager } from '@/components/Alert';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Input } from '@/components/Input';
import { useApi } from '@/hooks/useApi';
import apiClient from '@/lib/api';

export default function SystemCoreOpsPage() {
  const [loadingKey, setLoadingKey] = useState<string | null>(null);
  const [result, setResult] = useState<any>(null);
  const [permissionsRole, setPermissionsRole] = useState('ADMIN');

  const [upsertPermission, setUpsertPermission] = useState({
    roleName: 'HOD',
    feature: 'students',
    canView: true,
    canCreate: false,
    canUpdate: true,
    canDelete: false,
    dataScope: 'DEPARTMENT',
  });

  const [forceLogoutSessionId, setForceLogoutSessionId] = useState('');

  const meApi = useApi<any>('/auth/me');
  const capabilitiesApi = useApi<any>('/auth/capabilities');
  const sessionsApi = useApi<any>('/admin-control/sessions');
  const permissionsApi = useApi<any>(`/auth/permissions?role=${encodeURIComponent(permissionsRole)}`);

  const run = async (key: string, task: () => Promise<any>, message: string, refresh = false) => {
    setLoadingKey(key);
    try {
      const res = await task();
      setResult(res?.data?.data ?? res?.data ?? null);
      ToastManager.notify({ type: 'success', title: 'Success', message });
      if (refresh) {
        await Promise.all([
          meApi.refetch(),
          capabilitiesApi.refetch(),
          sessionsApi.refetch(),
          permissionsApi.refetch(),
        ]);
      }
    } catch (err: any) {
      ToastManager.notify({ type: 'error', title: 'Failed', message: err?.message || 'Operation failed' });
    } finally {
      setLoadingKey(null);
    }
  };

  const sessions = useMemo(() => (Array.isArray(sessionsApi.data?.data) ? sessionsApi.data.data : Array.isArray(sessionsApi.data) ? sessionsApi.data : []), [sessionsApi.data]);

  return (
    <div className="space-y-5">
      {(meApi.error || capabilitiesApi.error || sessionsApi.error || permissionsApi.error) ? (
        <Alert
          type="error"
          title="System Core Load Failed"
          message={meApi.error?.message || capabilitiesApi.error?.message || sessionsApi.error?.message || permissionsApi.error?.message || 'Unable to load system core data'}
          autoClose={false}
        />
      ) : null}

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card>
          <h2 className="text-lg font-semibold text-slate-900">Auth Lifecycle</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              isLoading={loadingKey === 'refresh'}
              onClick={() => run('refresh', () => apiClient.post('/auth/refresh', {}), 'Refresh token exchange attempted.', true)}
            >
              Test Refresh Token
            </Button>
            <Button
              variant="secondary"
              isLoading={loadingKey === 'me'}
              onClick={() => run('me', () => apiClient.get('/auth/me'), 'Current user loaded.')}
            >
              Fetch /auth/me
            </Button>
            <Button
              variant="secondary"
              isLoading={loadingKey === 'capabilities'}
              onClick={() => run('capabilities', () => apiClient.get('/auth/capabilities'), 'Capabilities loaded.')}
            >
              Fetch Capabilities
            </Button>
            <Button
              variant="danger"
              isLoading={loadingKey === 'logout'}
              onClick={() => run('logout', () => apiClient.post('/auth/logout', {}), 'Logout executed. Cookies cleared by backend.')}
            >
              Logout Session
            </Button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4">
            <div>
              <p className="text-sm font-semibold text-slate-700">Current User</p>
              <pre className="mt-1 max-h-52 overflow-auto rounded-lg bg-slate-50 p-3 text-xs text-slate-700">{JSON.stringify(meApi.data || null, null, 2)}</pre>
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-700">Capabilities</p>
              <pre className="mt-1 max-h-52 overflow-auto rounded-lg bg-slate-50 p-3 text-xs text-slate-700">{JSON.stringify(capabilitiesApi.data || null, null, 2)}</pre>
            </div>
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-slate-900">Role Permission Governance</h2>

          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              isLoading={loadingKey === 'bootstrapPerms'}
              onClick={() => run('bootstrapPerms', () => apiClient.post('/auth/permissions/bootstrap', {}), 'Default permissions bootstrapped.', true)}
            >
              Bootstrap Defaults
            </Button>
            <Input
              label="Role Filter"
              value={permissionsRole}
              onChange={(e) => setPermissionsRole(e.target.value)}
            />
            <Button
              variant="secondary"
              isLoading={loadingKey === 'listPerms'}
              onClick={() => run('listPerms', () => apiClient.get(`/auth/permissions?role=${encodeURIComponent(permissionsRole)}`), 'Permissions listed.')}
            >
              Load Role Permissions
            </Button>
          </div>

          <form
            className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2"
            onSubmit={(e: FormEvent) => {
              e.preventDefault();
              run('upsertPerm', () => apiClient.post('/auth/permissions', upsertPermission), 'Permission rule upserted.', true);
            }}
          >
            <Input label="Role Name" value={upsertPermission.roleName} onChange={(e) => setUpsertPermission((p) => ({ ...p, roleName: e.target.value }))} required />
            <Input label="Feature" value={upsertPermission.feature} onChange={(e) => setUpsertPermission((p) => ({ ...p, feature: e.target.value }))} required />
            <Input label="Data Scope" value={upsertPermission.dataScope} onChange={(e) => setUpsertPermission((p) => ({ ...p, dataScope: e.target.value }))} />
            <div className="flex items-center gap-4 text-sm text-slate-700">
              <label className="flex items-center gap-2"><input type="checkbox" checked={upsertPermission.canView} onChange={(e) => setUpsertPermission((p) => ({ ...p, canView: e.target.checked }))} />View</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={upsertPermission.canCreate} onChange={(e) => setUpsertPermission((p) => ({ ...p, canCreate: e.target.checked }))} />Create</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={upsertPermission.canUpdate} onChange={(e) => setUpsertPermission((p) => ({ ...p, canUpdate: e.target.checked }))} />Update</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={upsertPermission.canDelete} onChange={(e) => setUpsertPermission((p) => ({ ...p, canDelete: e.target.checked }))} />Delete</label>
            </div>
            <div className="md:col-span-2">
              <Button type="submit" isLoading={loadingKey === 'upsertPerm'}>Upsert Permission Rule</Button>
            </div>
          </form>

          <pre className="mt-4 max-h-56 overflow-auto rounded-lg bg-slate-50 p-3 text-xs text-slate-700">{JSON.stringify(permissionsApi.data || null, null, 2)}</pre>
        </Card>
      </section>

      <Card>
        <h2 className="text-lg font-semibold text-slate-900">Active Sessions And Force Logout</h2>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="md:col-span-2">
            <Input label="Session ID" value={forceLogoutSessionId} onChange={(e) => setForceLogoutSessionId(e.target.value)} placeholder="Paste admin session id" />
          </div>
          <div className="flex items-end">
            <Button
              variant="danger"
              isLoading={loadingKey === 'forceLogout'}
              onClick={() => run('forceLogout', () => apiClient.post(`/admin-control/sessions/${forceLogoutSessionId}/force-logout`, {}), 'Session force-logout requested.', true)}
            >
              Force Logout Session
            </Button>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Session ID</th>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">IP</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {sessions.map((s: any) => (
                <tr key={s.id}>
                  <td className="px-4 py-3 text-slate-700">{s.id}</td>
                  <td className="px-4 py-3 text-slate-700">{s.userId || '-'}</td>
                  <td className="px-4 py-3 text-slate-700">{s.ipAddress || '-'}</td>
                  <td className="px-4 py-3 text-slate-700">{s.isActive ? 'ACTIVE' : 'REVOKED'}</td>
                </tr>
              ))}
              {sessions.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-5 text-slate-500">No active session records.</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </Card>

      <Card>
        <h2 className="text-lg font-semibold text-slate-900">Last Operation Result</h2>
        <pre className="mt-3 max-h-80 overflow-auto rounded-lg bg-slate-50 p-3 text-xs text-slate-700">{JSON.stringify(result, null, 2)}</pre>
      </Card>
    </div>
  );
}
