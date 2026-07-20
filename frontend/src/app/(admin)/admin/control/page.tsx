'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Alert, ToastManager } from '@/components/Alert';
import { Card, MetricCard } from '@/components/Card';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { useApi } from '@/hooks/useApi';
import apiClient from '@/lib/api';
import { Activity, ShieldCheck, Users, WifiOff } from 'lucide-react';

interface InstituteSettings {
  instituteName?: string;
  accreditationBody?: string;
  naacGrade?: string;
  affiliationDetails?: string;
  academicCalendarType?: string;
}

interface SystemConfig {
  smtpHost?: string;
  smtpPort?: number;
  smtpUser?: string;
  smtpPassword?: string;
  smsGatewayApiKey?: string;
  storagePath?: string;
  timezone?: string;
}

interface AdminSessionRow {
  id: string;
  userId: string;
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
  expiresAt: string;
}

interface TriggerRow {
  id?: string;
  eventKey: string;
  isEnabled: boolean;
}

interface IpAllowRow {
  id: string;
  cidrOrIp: string;
  notes?: string;
}

interface DelegationRow {
  id: string;
  delegatorUserId: string;
  delegateUserId: string;
  startDate: string;
  endDate: string;
  reason?: string;
}

export default function AdminControlPage() {
  const [saving, setSaving] = useState(false);
  const [creatingIp, setCreatingIp] = useState(false);
  const [creatingDelegation, setCreatingDelegation] = useState(false);
  const [forcingSessionId, setForcingSessionId] = useState<string | null>(null);

  const [newIp, setNewIp] = useState('');
  const [newIpNotes, setNewIpNotes] = useState('');
  const [delegationForm, setDelegationForm] = useState({
    delegatorUserId: '',
    delegateUserId: '',
    startDate: '',
    endDate: '',
    reason: '',
  });

  const instituteApi = useApi<InstituteSettings>(
    '/admin-control/institute-settings',
  );
  const systemApi = useApi<SystemConfig>('/admin-control/system-config');
  const triggersApi = useApi<TriggerRow[]>(
    '/admin-control/notification-triggers',
  );
  const sessionsApi = useApi<AdminSessionRow[]>('/admin-control/sessions');
  const ipApi = useApi<IpAllowRow[]>('/admin-control/ip-allowlist');
  const delegationsApi = useApi<DelegationRow[]>(
    '/admin-control/approval-delegations',
  );

  const loading =
    instituteApi.loading ||
    systemApi.loading ||
    triggersApi.loading ||
    sessionsApi.loading ||
    ipApi.loading ||
    delegationsApi.loading;

  const error =
    instituteApi.error ||
    systemApi.error ||
    triggersApi.error ||
    sessionsApi.error ||
    ipApi.error ||
    delegationsApi.error;

  const [instituteForm, setInstituteForm] = useState<InstituteSettings>({});
  const [systemForm, setSystemForm] = useState<SystemConfig>({});
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);

  const triggerRows = useMemo(() => triggersApi.data || [], [triggersApi.data]);
  const ipRows = useMemo(() => ipApi.data || [], [ipApi.data]);
  const sessionRows = useMemo(() => sessionsApi.data || [], [sessionsApi.data]);
  const delegationRows = useMemo(
    () => delegationsApi.data || [],
    [delegationsApi.data],
  );

  useEffect(() => {
    if (instituteApi.data) {
      setInstituteForm(instituteApi.data);
    }
  }, [instituteApi.data]);

  useEffect(() => {
    if (systemApi.data) {
      setSystemForm(systemApi.data);
    }
  }, [systemApi.data]);

  const saveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await Promise.all([
        apiClient.put('/admin-control/institute-settings', instituteForm),
        apiClient.put('/admin-control/system-config', {
          ...systemForm,
          smtpPort: systemForm.smtpPort
            ? Number(systemForm.smtpPort)
            : undefined,
        }),
      ]);
      await Promise.all([instituteApi.refetch(), systemApi.refetch()]);
      ToastManager.notify({
        type: 'success',
        title: 'Settings Saved',
        message: 'Institute and system configuration updated.',
      });
    } catch (err: any) {
      ToastManager.notify({
        type: 'error',
        title: 'Save Failed',
        message: err?.message || 'Unable to save settings.',
      });
    } finally {
      setSaving(false);
    }
  };

  const toggleTrigger = async (eventKey: string, enabled: boolean) => {
    const next = triggerRows.map((row) =>
      row.eventKey === eventKey ? { ...row, isEnabled: enabled } : row,
    );
    try {
      await apiClient.put('/admin-control/notification-triggers', {
        triggers: next.map((t) => ({
          eventKey: t.eventKey,
          isEnabled: t.isEnabled,
        })),
      });
      await triggersApi.refetch();
    } catch (err: any) {
      ToastManager.notify({
        type: 'error',
        title: 'Trigger Update Failed',
        message: err?.message || 'Could not update trigger settings.',
      });
    }
  };

  const setTwoFactor = async (enabled: boolean) => {
    setTwoFactorEnabled(enabled);
    try {
      await apiClient.put('/admin-control/2fa/enabled', { enabled });
      ToastManager.notify({
        type: 'success',
        title: '2FA Updated',
        message: enabled ? 'Two-factor enabled.' : 'Two-factor disabled.',
      });
    } catch (err: any) {
      setTwoFactorEnabled(!enabled);
      ToastManager.notify({
        type: 'error',
        title: '2FA Update Failed',
        message: err?.message || 'Unable to update 2FA status.',
      });
    }
  };

  const forceLogout = async (sessionId: string) => {
    setForcingSessionId(sessionId);
    try {
      await apiClient.post(`/admin-control/sessions/${sessionId}/force-logout`);
      await sessionsApi.refetch();
      ToastManager.notify({
        type: 'success',
        title: 'Session Revoked',
        message: 'Selected session was force logged out.',
      });
    } catch (err: any) {
      ToastManager.notify({
        type: 'error',
        title: 'Force Logout Failed',
        message: err?.message || 'Unable to revoke session.',
      });
    } finally {
      setForcingSessionId(null);
    }
  };

  const addIpAllow = async (e: FormEvent) => {
    e.preventDefault();
    if (!newIp.trim()) return;
    setCreatingIp(true);
    try {
      await apiClient.post('/admin-control/ip-allowlist', {
        cidrOrIp: newIp.trim(),
        notes: newIpNotes.trim() || undefined,
      });
      setNewIp('');
      setNewIpNotes('');
      await ipApi.refetch();
    } finally {
      setCreatingIp(false);
    }
  };

  const removeIpAllow = async (id: string) => {
    await apiClient.delete(`/admin-control/ip-allowlist/${id}`);
    await ipApi.refetch();
  };

  const createDelegation = async (e: FormEvent) => {
    e.preventDefault();
    setCreatingDelegation(true);
    try {
      await apiClient.post(
        '/admin-control/approval-delegations',
        delegationForm,
      );
      setDelegationForm({
        delegatorUserId: '',
        delegateUserId: '',
        startDate: '',
        endDate: '',
        reason: '',
      });
      await delegationsApi.refetch();
    } finally {
      setCreatingDelegation(false);
    }
  };

  return (
    <div className="space-y-5">
      {loading ? (
        <Alert
          type="info"
          title="Loading"
          message="Fetching admin control data..."
        />
      ) : null}
      {error ? (
        <Alert
          type="error"
          title="Load Failed"
          message={error.message}
          autoClose={false}
        />
      ) : null}

      <section className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <MetricCard
          title="Active Sessions"
          value={sessionRows.length}
          subtitle="Logged-in admin sessions"
          icon={Users}
          tone="neutral"
        />
        <MetricCard
          title="Notification Triggers"
          value={triggerRows.length}
          subtitle="Configurable events"
          icon={Activity}
          tone="success"
        />
        <MetricCard
          title="IP Allowlist"
          value={ipRows.length}
          subtitle="Allowed entries"
          icon={ShieldCheck}
          tone="warning"
        />
        <MetricCard
          title="Delegations"
          value={delegationRows.length}
          subtitle="Approval fallback rules"
          icon={WifiOff}
          tone="danger"
        />
      </section>

      <Card>
        <h2 className="text-lg font-semibold text-slate-900">
          Institute And System Settings
        </h2>
        <form
          className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2"
          onSubmit={saveSettings}
        >
          <Input
            label="Institute Name"
            value={instituteForm.instituteName || ''}
            onChange={(e) =>
              setInstituteForm((p) => ({ ...p, instituteName: e.target.value }))
            }
          />
          <Input
            label="Accreditation Body"
            value={instituteForm.accreditationBody || ''}
            onChange={(e) =>
              setInstituteForm((p) => ({
                ...p,
                accreditationBody: e.target.value,
              }))
            }
          />
          <Input
            label="NAAC Grade"
            value={instituteForm.naacGrade || ''}
            onChange={(e) =>
              setInstituteForm((p) => ({ ...p, naacGrade: e.target.value }))
            }
          />
          <Input
            label="Affiliation Details"
            value={instituteForm.affiliationDetails || ''}
            onChange={(e) =>
              setInstituteForm((p) => ({
                ...p,
                affiliationDetails: e.target.value,
              }))
            }
          />
          <Input
            label="Academic Calendar Type"
            value={instituteForm.academicCalendarType || ''}
            onChange={(e) =>
              setInstituteForm((p) => ({
                ...p,
                academicCalendarType: e.target.value,
              }))
            }
          />
          <Input
            label="Timezone"
            value={systemForm.timezone || ''}
            onChange={(e) =>
              setSystemForm((p) => ({ ...p, timezone: e.target.value }))
            }
          />
          <Input
            label="SMTP Host"
            value={systemForm.smtpHost || ''}
            onChange={(e) =>
              setSystemForm((p) => ({ ...p, smtpHost: e.target.value }))
            }
          />
          <Input
            label="SMTP Port"
            type="number"
            value={String(systemForm.smtpPort || '')}
            onChange={(e) =>
              setSystemForm((p) => ({
                ...p,
                smtpPort: Number(e.target.value) || undefined,
              }))
            }
          />
          <Input
            label="SMTP User"
            value={systemForm.smtpUser || ''}
            onChange={(e) =>
              setSystemForm((p) => ({ ...p, smtpUser: e.target.value }))
            }
          />
          <Input
            label="SMTP Password"
            type="password"
            value={systemForm.smtpPassword || ''}
            onChange={(e) =>
              setSystemForm((p) => ({ ...p, smtpPassword: e.target.value }))
            }
          />
          <Input
            label="SMS Gateway API Key"
            value={systemForm.smsGatewayApiKey || ''}
            onChange={(e) =>
              setSystemForm((p) => ({ ...p, smsGatewayApiKey: e.target.value }))
            }
          />
          <Input
            label="Storage Path"
            value={systemForm.storagePath || ''}
            onChange={(e) =>
              setSystemForm((p) => ({ ...p, storagePath: e.target.value }))
            }
          />
          <div className="md:col-span-2">
            <Button type="submit" isLoading={saving} disabled={saving}>
              Save Settings
            </Button>
          </div>
        </form>
      </Card>

      <Card>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">
            Admin Security
          </h2>
          <Button
            variant={twoFactorEnabled ? 'danger' : 'secondary'}
            onClick={() => setTwoFactor(!twoFactorEnabled)}
          >
            {twoFactorEnabled ? 'Disable 2FA' : 'Enable 2FA'}
          </Button>
        </div>
        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Session ID</th>
                <th className="px-4 py-3">IP</th>
                <th className="px-4 py-3">Created</th>
                <th className="px-4 py-3">Expires</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {sessionRows.map((row) => (
                <tr key={row.id}>
                  <td className="px-4 py-3 font-mono text-xs text-slate-700">
                    {row.id}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {row.ipAddress || '-'}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {new Date(row.createdAt).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {new Date(row.expiresAt).toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <Button
                      size="sm"
                      variant="danger"
                      isLoading={forcingSessionId === row.id}
                      onClick={() => forceLogout(row.id)}
                    >
                      Force Logout
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card>
          <h2 className="text-lg font-semibold text-slate-900">
            Notification Triggers
          </h2>
          <div className="mt-4 space-y-3">
            {triggerRows.map((row) => (
              <label
                key={row.eventKey}
                className="flex items-center justify-between rounded-lg border border-slate-200 p-3"
              >
                <span className="text-sm font-medium text-slate-700">
                  {row.eventKey}
                </span>
                <input
                  type="checkbox"
                  checked={row.isEnabled}
                  onChange={(e) =>
                    toggleTrigger(row.eventKey, e.target.checked)
                  }
                />
              </label>
            ))}
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-slate-900">IP Allowlist</h2>
          <form className="mt-4 space-y-3" onSubmit={addIpAllow}>
            <Input
              label="CIDR Or IP"
              value={newIp}
              onChange={(e) => setNewIp(e.target.value)}
              required
            />
            <Input
              label="Notes"
              value={newIpNotes}
              onChange={(e) => setNewIpNotes(e.target.value)}
            />
            <Button type="submit" isLoading={creatingIp}>
              Add Entry
            </Button>
          </form>
          <div className="mt-4 space-y-2">
            {ipRows.map((row) => (
              <div
                key={row.id}
                className="flex items-center justify-between rounded-lg border border-slate-200 p-3"
              >
                <div>
                  <p className="font-medium text-slate-900">{row.cidrOrIp}</p>
                  <p className="text-xs text-slate-500">{row.notes || '-'}</p>
                </div>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => removeIpAllow(row.id)}
                >
                  Remove
                </Button>
              </div>
            ))}
          </div>
        </Card>
      </section>

      <Card>
        <h2 className="text-lg font-semibold text-slate-900">
          Approval Delegation
        </h2>
        <form
          className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2"
          onSubmit={createDelegation}
        >
          <Input
            label="Delegator User ID"
            value={delegationForm.delegatorUserId}
            onChange={(e) =>
              setDelegationForm((p) => ({
                ...p,
                delegatorUserId: e.target.value,
              }))
            }
            required
          />
          <Input
            label="Delegate User ID"
            value={delegationForm.delegateUserId}
            onChange={(e) =>
              setDelegationForm((p) => ({
                ...p,
                delegateUserId: e.target.value,
              }))
            }
            required
          />
          <Input
            label="Start Date"
            type="date"
            value={delegationForm.startDate}
            onChange={(e) =>
              setDelegationForm((p) => ({ ...p, startDate: e.target.value }))
            }
            required
          />
          <Input
            label="End Date"
            type="date"
            value={delegationForm.endDate}
            onChange={(e) =>
              setDelegationForm((p) => ({ ...p, endDate: e.target.value }))
            }
            required
          />
          <div className="md:col-span-2">
            <Input
              label="Reason"
              value={delegationForm.reason}
              onChange={(e) =>
                setDelegationForm((p) => ({ ...p, reason: e.target.value }))
              }
            />
          </div>
          <div className="md:col-span-2">
            <Button type="submit" isLoading={creatingDelegation}>
              Create Delegation
            </Button>
          </div>
        </form>
        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Delegator</th>
                <th className="px-4 py-3">Delegate</th>
                <th className="px-4 py-3">Range</th>
                <th className="px-4 py-3">Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {delegationRows.map((row) => (
                <tr key={row.id}>
                  <td className="px-4 py-3 text-slate-700">
                    {row.delegatorUserId}
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {row.delegateUserId}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {new Date(row.startDate).toLocaleDateString()} -{' '}
                    {new Date(row.endDate).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {row.reason || '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
