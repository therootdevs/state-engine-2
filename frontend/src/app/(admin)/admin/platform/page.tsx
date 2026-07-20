'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { Input, Select } from '@/components/Input';
import apiClient from '@/lib/api';
import { AuthService } from '@/lib/auth';
import { useAuthStore } from '@/store/auth';

type OrgRow = {
  id: string;
  companyCode: string;
  name: string;
  email: string;
  city?: string;
  country?: string;
  isActive: boolean;
  createdAt: string;
};

type TenantModule = {
  id: string;
  moduleKey: string;
  isEnabled: boolean;
};

const moduleOptions = [
  'admissions',
  'attendance',
  'finance',
  'exams',
  'notifications',
  'academics',
  'students',
  'employees',
];

export default function PlatformAdminPage() {
  const user = useAuthStore((s) => s.user);
  const isSuperAdmin = (user?.roles || []).some(
    (r) => String(r).toUpperCase() === 'SUPER_ADMIN',
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [organizations, setOrganizations] = useState<OrgRow[]>([]);
  const [selectedOrgId, setSelectedOrgId] = useState<string>('');
  const [tenantModules, setTenantModules] = useState<TenantModule[]>([]);

  const [newOrg, setNewOrg] = useState({
    name: '',
    email: '',
    phone: '',
    city: '',
    country: '',
    organizationCode: '',
    adminFirstName: 'Tenant',
    adminLastName: 'Admin',
    adminEmail: '',
    adminPassword: '',
  });
  const [moduleForm, setModuleForm] = useState({
    moduleKey: 'attendance',
    isEnabled: 'true',
    reason: '',
  });
  const [domainForm, setDomainForm] = useState({
    domain: '',
    isPrimary: 'true',
  });

  async function loadOrganizations() {
    setLoading(true);
    setError(null);
    try {
      const response = await apiClient.get('/platform/organizations');
      const rows = response?.data?.data?.data || response?.data?.data || [];
      setOrganizations(rows);
      if (!selectedOrgId && rows.length > 0) {
        setSelectedOrgId(rows[0].id);
        AuthService.setActiveCompanyId(rows[0].id);
      }
    } catch (e: any) {
      setError(e?.message || 'Failed to load organizations');
    } finally {
      setLoading(false);
    }
  }

  async function loadTenantModules(companyId: string) {
    if (!companyId) return;
    try {
      const response = await apiClient.get(
        `/platform/tenants/${companyId}/modules`,
      );
      setTenantModules(
        response?.data?.data?.modules || response?.data?.modules || [],
      );
    } catch {
      setTenantModules([]);
    }
  }

  useEffect(() => {
    if (!isSuperAdmin) return;
    void loadOrganizations();
  }, [isSuperAdmin]);

  useEffect(() => {
    if (!selectedOrgId) return;
    void loadTenantModules(selectedOrgId);
  }, [selectedOrgId]);

  const selectedOrg = useMemo(
    () => organizations.find((o) => o.id === selectedOrgId) || null,
    [organizations, selectedOrgId],
  );

  if (!isSuperAdmin) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-700">
        SUPER_ADMIN access required for Platform Governance.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <h2 className="text-xl font-bold text-slate-900">
          Platform Governance
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Super Admin controls for tenant/company lifecycle, code mapping, and
          module governance.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/admin/academics/departments">
            <Button variant="secondary">Create Departments</Button>
          </Link>
          <Link href="/admin/academics">
            <Button variant="secondary">Define Learning Plans</Button>
          </Link>
        </div>
      </Card>

      {error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      ) : null}

      <Card>
        <h3 className="text-lg font-semibold text-slate-900">
          Create Tenant Company
        </h3>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          <Input
            label="Company Name"
            value={newOrg.name}
            onChange={(e) => setNewOrg((p) => ({ ...p, name: e.target.value }))}
          />
          <Input
            label="Company Email"
            value={newOrg.email}
            onChange={(e) =>
              setNewOrg((p) => ({ ...p, email: e.target.value }))
            }
          />
          <Input
            label="Company Code"
            value={newOrg.organizationCode}
            onChange={(e) =>
              setNewOrg((p) => ({ ...p, organizationCode: e.target.value }))
            }
            helperText="Used in Admin/Faculty/Student ID formats."
          />
          <Input
            label="Admin First Name"
            value={newOrg.adminFirstName}
            onChange={(e) =>
              setNewOrg((p) => ({ ...p, adminFirstName: e.target.value }))
            }
          />
          <Input
            label="Admin Last Name"
            value={newOrg.adminLastName}
            onChange={(e) =>
              setNewOrg((p) => ({ ...p, adminLastName: e.target.value }))
            }
          />
          <Input
            label="Admin Email"
            value={newOrg.adminEmail}
            onChange={(e) =>
              setNewOrg((p) => ({ ...p, adminEmail: e.target.value }))
            }
          />
          <Input
            label="Admin Password"
            type="password"
            value={newOrg.adminPassword}
            onChange={(e) =>
              setNewOrg((p) => ({ ...p, adminPassword: e.target.value }))
            }
          />
          <Input
            label="City"
            value={newOrg.city}
            onChange={(e) => setNewOrg((p) => ({ ...p, city: e.target.value }))}
          />
          <Input
            label="Country"
            value={newOrg.country}
            onChange={(e) =>
              setNewOrg((p) => ({ ...p, country: e.target.value }))
            }
          />
        </div>
        <div className="mt-4">
          <Button
            isLoading={loading}
            onClick={async () => {
              setError(null);
              try {
                await apiClient.post('/platform/organizations', newOrg);
                await loadOrganizations();
                const fresh = await apiClient.get('/platform/organizations');
                const rows = fresh?.data?.data?.data || fresh?.data?.data || [];
                if (rows.length > 0) {
                  setSelectedOrgId(rows[0].id);
                  AuthService.setActiveCompanyId(rows[0].id);
                }
              } catch (e: any) {
                setError(e?.message || 'Failed to create organization');
              }
            }}
          >
            Create Company/Tenant
          </Button>
        </div>
      </Card>

      <Card>
        <h3 className="text-lg font-semibold text-slate-900">
          Tenant Company Management
        </h3>
        <p className="mt-1 text-sm text-slate-600">
          View, edit code, activate/suspend, and soft-delete tenants.
        </p>
        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-3 py-2 text-left">Name</th>
                <th className="px-3 py-2 text-left">Code</th>
                <th className="px-3 py-2 text-left">Status</th>
                <th className="px-3 py-2 text-left">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {organizations.map((org) => (
                <tr key={org.id}>
                  <td className="px-3 py-2">{org.name}</td>
                  <td className="px-3 py-2">{org.companyCode}</td>
                  <td className="px-3 py-2">
                    {org.isActive ? 'ACTIVE' : 'INACTIVE'}
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setSelectedOrgId(org.id);
                          AuthService.setActiveCompanyId(org.id);
                        }}
                      >
                        Select
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={async () => {
                          const code = window.prompt(
                            `New code for ${org.name}`,
                            org.companyCode,
                          );
                          if (!code) return;
                          try {
                            await apiClient.patch(
                              `/platform/organizations/${org.id}/code`,
                              { organizationCode: code },
                            );
                            await loadOrganizations();
                          } catch (e: any) {
                            setError(e?.message || 'Code update failed');
                          }
                        }}
                      >
                        Edit Code
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={async () => {
                          try {
                            await apiClient.patch(
                              `/platform/organizations/${org.id}/status`,
                              { isActive: !org.isActive },
                            );
                            await loadOrganizations();
                          } catch (e: any) {
                            setError(e?.message || 'Status update failed');
                          }
                        }}
                      >
                        {org.isActive ? 'Suspend' : 'Activate'}
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={async () => {
                          const ok = window.confirm(
                            `Soft-delete ${org.name}? This marks tenant inactive.`,
                          );
                          if (!ok) return;
                          try {
                            await apiClient.delete(
                              `/platform/organizations/${org.id}`,
                            );
                            await loadOrganizations();
                          } catch (e: any) {
                            setError(e?.message || 'Delete failed');
                          }
                        }}
                      >
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {organizations.length === 0 && !loading ? (
                <tr>
                  <td className="px-3 py-3 text-slate-500" colSpan={4}>
                    No organizations found.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </Card>

      <Card>
        <h3 className="text-lg font-semibold text-slate-900">
          Selected Tenant Controls
        </h3>
        <p className="mt-1 text-sm text-slate-600">
          {selectedOrg
            ? `${selectedOrg.name} (${selectedOrg.companyCode})`
            : 'Select a tenant above.'}
        </p>

        <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 p-4">
            <h4 className="font-semibold text-slate-900">Module Access</h4>
            <div className="mt-3 grid grid-cols-1 gap-2">
              {tenantModules.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2"
                >
                  <span className="font-medium">{m.moduleKey}</span>
                  <span
                    className={
                      m.isEnabled ? 'text-emerald-700' : 'text-rose-700'
                    }
                  >
                    {m.isEnabled ? 'Enabled' : 'Disabled'}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2">
              <Select
                label="Module Key"
                options={moduleOptions.map((m) => ({ value: m, label: m }))}
                value={moduleForm.moduleKey}
                onChange={(e) =>
                  setModuleForm((p) => ({ ...p, moduleKey: e.target.value }))
                }
              />
              <Select
                label="State"
                options={[
                  { value: 'true', label: 'Enable' },
                  { value: 'false', label: 'Disable' },
                ]}
                value={moduleForm.isEnabled}
                onChange={(e) =>
                  setModuleForm((p) => ({ ...p, isEnabled: e.target.value }))
                }
              />
              <Input
                label="Reason"
                value={moduleForm.reason}
                onChange={(e) =>
                  setModuleForm((p) => ({ ...p, reason: e.target.value }))
                }
              />
              <Button
                onClick={async () => {
                  if (!selectedOrgId) return;
                  try {
                    await apiClient.patch(
                      `/platform/tenants/${selectedOrgId}/modules/${moduleForm.moduleKey}`,
                      {
                        isEnabled: moduleForm.isEnabled === 'true',
                        reason: moduleForm.reason || undefined,
                      },
                    );
                    await loadTenantModules(selectedOrgId);
                  } catch (e: any) {
                    setError(e?.message || 'Module update failed');
                  }
                }}
              >
                Apply Module Rule
              </Button>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 p-4">
            <h4 className="font-semibold text-slate-900">
              Domain + Tenant Lifecycle
            </h4>
            <div className="mt-3 grid grid-cols-1 gap-2">
              <Input
                label="Tenant Domain"
                placeholder="erp.example.edu"
                value={domainForm.domain}
                onChange={(e) =>
                  setDomainForm((p) => ({ ...p, domain: e.target.value }))
                }
              />
              <Select
                label="Primary Domain"
                options={[
                  { value: 'true', label: 'Yes' },
                  { value: 'false', label: 'No' },
                ]}
                value={domainForm.isPrimary}
                onChange={(e) =>
                  setDomainForm((p) => ({ ...p, isPrimary: e.target.value }))
                }
              />
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="secondary"
                  onClick={async () => {
                    if (!selectedOrgId) return;
                    try {
                      await apiClient.post(
                        `/platform/tenants/${selectedOrgId}/domains`,
                        {
                          domain: domainForm.domain,
                          isPrimary: domainForm.isPrimary === 'true',
                        },
                      );
                    } catch (e: any) {
                      setError(e?.message || 'Domain mapping failed');
                    }
                  }}
                >
                  Map Domain
                </Button>
                <Button
                  variant="secondary"
                  onClick={async () => {
                    if (!selectedOrgId) return;
                    try {
                      await apiClient.patch(
                        `/platform/tenants/${selectedOrgId}/activate`,
                      );
                      await loadOrganizations();
                    } catch (e: any) {
                      setError(e?.message || 'Activate failed');
                    }
                  }}
                >
                  Activate Tenant
                </Button>
                <Button
                  variant="danger"
                  onClick={async () => {
                    if (!selectedOrgId) return;
                    try {
                      await apiClient.patch(
                        `/platform/tenants/${selectedOrgId}/suspend`,
                      );
                      await loadOrganizations();
                    } catch (e: any) {
                      setError(e?.message || 'Suspend failed');
                    }
                  }}
                >
                  Suspend Tenant
                </Button>
              </div>
              <p className="text-xs text-slate-500">
                ID formats are tenant-scoped and use the company code plus
                department code.
              </p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
