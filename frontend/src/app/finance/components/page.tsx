'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useApi, useMutation } from '@/hooks/useApi';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { Alert } from '@/components/Alert';

interface FeeComponent {
  id: string;
  code: string;
  name: string;
  description?: string;
  isMandatory: boolean;
  isActive: boolean;
}

export default function FeeComponentsPage() {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith('/admin');
  const financeHomePath = isAdminRoute ? '/admin/finance' : '/finance';
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [notice, setNotice] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const { data, loading, error, refetch } = useApi<FeeComponent[]>(
    '/finance/fee-components',
  );
  const { mutate: createComponent, loading: creating } = useMutation<any, any>(
    'post',
    '/finance/fee-components',
  );

  const components = useMemo(() => data || [], [data]);

  const onCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);

    if (!code.trim() || !name.trim()) {
      setNotice({ type: 'error', message: 'Code and name are required' });
      return;
    }

    try {
      await createComponent({
        code,
        name,
        description: description || undefined,
      });
      setCode('');
      setName('');
      setDescription('');
      setNotice({ type: 'success', message: 'Fee component created' });
      await refetch();
    } catch (err: any) {
      const message = Array.isArray(err?.message)
        ? err.message.join(', ')
        : err?.message || 'Failed to create component';
      setNotice({ type: 'error', message });
    }
  };

  return (
    <ProtectedRoute>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-neutral-900">
              Fee Components
            </h1>
            <p className="text-neutral-600 mt-1">
              Configure tuition, lab, transport and other charge heads
            </p>
          </div>
          <Link href={financeHomePath}>
            <Button variant="secondary">Back To Finance</Button>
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
          <CardHeader title="Add Component" />
          <CardBody>
            <form
              className="grid grid-cols-1 md:grid-cols-4 gap-3"
              onSubmit={onCreate}
            >
              <Input
                label="Code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="TUITION"
                required
              />
              <Input
                label="Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Tuition Fee"
                required
              />
              <Input
                label="Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional"
              />
              <div className="flex items-end">
                <Button
                  type="submit"
                  isLoading={creating}
                  disabled={creating}
                  className="w-full"
                >
                  Create Component
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Configured Components"
            subtitle={`${components.length} records`}
          />
          <CardBody>
            {error && (
              <Alert type="error" message={error.message} autoClose={false} />
            )}
            {loading ? (
              <p className="text-neutral-600">Loading...</p>
            ) : components.length === 0 ? (
              <p className="text-neutral-600">No fee components found.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-neutral-200">
                      <th className="text-left px-2 py-2">Code</th>
                      <th className="text-left px-2 py-2">Name</th>
                      <th className="text-left px-2 py-2">Description</th>
                      <th className="text-left px-2 py-2">Mandatory</th>
                      <th className="text-left px-2 py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {components.map((component) => (
                      <tr
                        key={component.id}
                        className="border-b border-neutral-100"
                      >
                        <td className="px-2 py-2 font-semibold">
                          {component.code}
                        </td>
                        <td className="px-2 py-2">{component.name}</td>
                        <td className="px-2 py-2">
                          {component.description || '-'}
                        </td>
                        <td className="px-2 py-2">
                          {component.isMandatory ? 'Yes' : 'No'}
                        </td>
                        <td className="px-2 py-2">
                          {component.isActive ? 'Active' : 'Inactive'}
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
