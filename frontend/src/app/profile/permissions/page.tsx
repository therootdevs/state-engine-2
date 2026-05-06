'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useApi, useMutation } from '@/hooks/useApi';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { Button } from '@/components/Button';
import { Input, Select } from '@/components/Input';
import { Alert } from '@/components/Alert';

interface RolePermission {
  id: string;
  role?: { name: string };
  feature: string;
  canView: boolean;
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  dataScope: string;
}

export default function PermissionMatrixPage() {
  const [roleName, setRoleName] = useState('ADMIN');
  const [feature, setFeature] = useState('finance.invoices');
  const [notice, setNotice] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const { data, refetch } = useApi<RolePermission[]>('/auth/permissions');
  const { mutate: savePermission, loading: saving } = useMutation<any, any>(
    'post',
    '/auth/permissions',
  );

  const rows = useMemo(() => data || [], [data]);

  const createPermission = async () => {
    setNotice(null);
    try {
      await savePermission({
        roleName,
        feature,
        canView: true,
        canCreate: true,
        canUpdate: true,
        canDelete: false,
        dataScope: 'ALL',
      });
      setNotice({ type: 'success', message: 'Permission saved' });
      await refetch();
    } catch (err: any) {
      setNotice({
        type: 'error',
        message: err?.message || 'Failed to save permission',
      });
    }
  };

  return (
    <ProtectedRoute>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-neutral-900">
              Permission Matrix
            </h1>
            <p className="text-neutral-600 mt-1">
              Role-feature access control administration
            </p>
          </div>
          <Link href="/profile">
            <Button variant="secondary">Back To Profile</Button>
          </Link>
        </div>

        {notice && (
          <div className="mb-4">
            <Alert
              type={notice.type}
              message={notice.message}
              autoClose={false}
              onClose={() => setNotice(null)}
            />
          </div>
        )}

        <Card className="mb-6">
          <CardHeader title="Add / Update Role Permission" />
          <CardBody>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <Select
                label="Role"
                value={roleName}
                onChange={(e) => setRoleName(e.target.value)}
                options={[
                  { value: 'ADMIN', label: 'ADMIN' },
                  { value: 'HOD', label: 'HOD' },
                  { value: 'FACULTY', label: 'FACULTY' },
                  { value: 'STUDENT', label: 'STUDENT' },
                ]}
              />
              <Input
                label="Feature"
                value={feature}
                onChange={(e) => setFeature(e.target.value)}
              />
              <div className="md:col-span-2 flex items-end">
                <Button
                  onClick={createPermission}
                  isLoading={saving}
                  disabled={saving}
                >
                  Save Full Access
                </Button>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Configured Permissions"
            subtitle={`${rows.length} records`}
          />
          <CardBody>
            {rows.length === 0 ? (
              <p className="text-neutral-600">No permissions configured yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-neutral-200">
                      <th className="text-left px-2 py-2">Role</th>
                      <th className="text-left px-2 py-2">Feature</th>
                      <th className="text-center px-2 py-2">V</th>
                      <th className="text-center px-2 py-2">C</th>
                      <th className="text-center px-2 py-2">U</th>
                      <th className="text-center px-2 py-2">D</th>
                      <th className="text-left px-2 py-2">Scope</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr key={row.id} className="border-b border-neutral-100">
                        <td className="px-2 py-2">{row.role?.name || '-'}</td>
                        <td className="px-2 py-2">{row.feature}</td>
                        <td className="px-2 py-2 text-center">
                          {row.canView ? 'Y' : 'N'}
                        </td>
                        <td className="px-2 py-2 text-center">
                          {row.canCreate ? 'Y' : 'N'}
                        </td>
                        <td className="px-2 py-2 text-center">
                          {row.canUpdate ? 'Y' : 'N'}
                        </td>
                        <td className="px-2 py-2 text-center">
                          {row.canDelete ? 'Y' : 'N'}
                        </td>
                        <td className="px-2 py-2">{row.dataScope}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </ProtectedRoute>
  );
}
