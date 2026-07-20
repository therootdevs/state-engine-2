'use client';

import { useMemo, useState } from 'react';
import { ShieldCheck, UserCheck, UserX, Users } from 'lucide-react';
import { Alert, ToastManager } from '@/components/Alert';
import { Card, MetricCard } from '@/components/Card';
import { useApi } from '@/hooks/useApi';
import apiClient from '@/lib/api';

interface UserRoleAssignment {
  id: string;
  role?: {
    id: string;
    name?: string;
  };
}

interface UserRow {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  isActive: boolean;
  createdAt: string;
  userRoles?: UserRoleAssignment[];
}

export default function AdminUsersPage() {
  const {
    data: users,
    loading,
    error,
    refetch,
  } = useApi<UserRow[]>('/users?take=50&skip=0', {
    staleTimeMs: 10000,
    refetchIntervalMs: 15000,
  });

  const [mutatingUserId, setMutatingUserId] = useState<string | null>(null);

  const rows = users || [];
  const total = rows.length;
  const active = useMemo(
    () => rows.filter((user) => user.isActive).length,
    [rows],
  );

  const handleToggleStatus = async (user: UserRow) => {
    setMutatingUserId(user.id);
    try {
      const endpoint = user.isActive
        ? `/users/${user.id}/deactivate`
        : `/users/${user.id}/activate`;

      await apiClient.post(endpoint);
      await refetch();

      ToastManager.notify({
        type: 'success',
        title: 'User Updated',
        message: `${user.firstName} ${user.lastName} is now ${user.isActive ? 'INACTIVE' : 'ACTIVE'}.`,
      });
    } catch (err: any) {
      ToastManager.notify({
        type: 'error',
        title: 'Update Failed',
        message: err?.message || 'Could not update user status',
      });
    } finally {
      setMutatingUserId(null);
    }
  };

  return (
    <div className="space-y-5">
      {error ? (
        <Alert
          type="error"
          title="Users Load Failed"
          message={error.message}
          autoClose={false}
        />
      ) : null}

      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <MetricCard
          title="Total Users"
          value={loading ? '...' : total}
          subtitle="From /users"
          icon={Users}
          tone="neutral"
        />
        <MetricCard
          title="Active"
          value={loading ? '...' : active}
          subtitle="Can access system"
          icon={UserCheck}
          tone="success"
        />
        <MetricCard
          title="Inactive"
          value={loading ? '...' : Math.max(total - active, 0)}
          subtitle="Disabled accounts"
          icon={UserX}
          tone="warning"
        />
      </section>

      <Card>
        <h2 className="text-lg font-semibold text-slate-900">User Directory</h2>
        <p className="mt-1 text-sm text-slate-600">
          Account inventory from users module.
        </p>

        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Role(s)</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {(loading ? [] : rows).map((user) => {
                const roles = (user.userRoles || [])
                  .map((entry) => entry.role?.name)
                  .filter(Boolean) as string[];

                return (
                  <tr key={user.id}>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">
                        {user.firstName} {user.lastName}
                      </p>
                      <p className="text-xs text-slate-500">{user.email}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {roles.length > 0 ? roles.join(', ') : 'No role assigned'}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {user.phone || '-'}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${
                          user.isActive
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {user.isActive ? 'ACTIVE' : 'INACTIVE'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(user)}
                        disabled={mutatingUserId === user.id}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <ShieldCheck className="h-3.5 w-3.5" />
                        {mutatingUserId === user.id
                          ? 'Updating...'
                          : user.isActive
                            ? 'Deactivate'
                            : 'Activate'}
                      </button>
                    </td>
                  </tr>
                );
              })}
              {!loading && rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-5 text-slate-500">
                    No users found.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
