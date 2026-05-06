'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useApi } from '@/hooks/useApi';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { Button } from '@/components/Button';
import { Alert } from '@/components/Alert';

interface Capability {
  feature: string;
  canView: boolean;
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  dataScopes: string[];
}

interface CapabilityResponse {
  userId: string;
  roles: string[];
  capabilities: Capability[];
}

export default function CapabilityPage() {
  const { data, loading, error } =
    useApi<CapabilityResponse>('/auth/capabilities');

  const capabilities = useMemo(() => data?.capabilities || [], [data]);

  return (
    <ProtectedRoute>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-neutral-900">
              My Capabilities
            </h1>
            <p className="text-neutral-600 mt-1">
              Feature-wise permissions resolved from your roles
            </p>
          </div>
          <Link href="/profile">
            <Button variant="secondary">Back To Profile</Button>
          </Link>
        </div>

        <Card>
          <CardHeader
            title="Effective Permissions"
            subtitle={data?.roles?.join(', ') || 'No role data'}
          />
          <CardBody>
            {error && (
              <Alert type="error" message={error.message} autoClose={false} />
            )}
            {loading ? (
              <p className="text-neutral-600">Loading capabilities...</p>
            ) : capabilities.length === 0 ? (
              <p className="text-neutral-600">
                No capabilities configured yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-neutral-200">
                      <th className="text-left px-2 py-2">Feature</th>
                      <th className="text-center px-2 py-2">View</th>
                      <th className="text-center px-2 py-2">Create</th>
                      <th className="text-center px-2 py-2">Update</th>
                      <th className="text-center px-2 py-2">Delete</th>
                      <th className="text-left px-2 py-2">Scope</th>
                    </tr>
                  </thead>
                  <tbody>
                    {capabilities.map((cap) => (
                      <tr
                        key={cap.feature}
                        className="border-b border-neutral-100"
                      >
                        <td className="px-2 py-2 font-medium">{cap.feature}</td>
                        <td className="px-2 py-2 text-center">
                          {cap.canView ? 'Yes' : 'No'}
                        </td>
                        <td className="px-2 py-2 text-center">
                          {cap.canCreate ? 'Yes' : 'No'}
                        </td>
                        <td className="px-2 py-2 text-center">
                          {cap.canUpdate ? 'Yes' : 'No'}
                        </td>
                        <td className="px-2 py-2 text-center">
                          {cap.canDelete ? 'Yes' : 'No'}
                        </td>
                        <td className="px-2 py-2">
                          {cap.dataScopes.join(', ') || '-'}
                        </td>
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
