'use client';

import { FormEvent, useMemo, useState } from 'react';
import { Alert, ToastManager } from '@/components/Alert';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Input, TextArea } from '@/components/Input';
import { useApi } from '@/hooks/useApi';
import { useAuth } from '@/hooks/useAuth';
import apiClient from '@/lib/api';
import { safeJsonParse } from '@/utils/json';

export default function NotificationOperationsPage() {
  const { user } = useAuth();
  const [loadingKey, setLoadingKey] = useState<string | null>(null);
  const [result, setResult] = useState<any>(null);

  const templatesApi = useApi<any>('/notifications/templates');
  const announcementsApi = useApi<any>('/notifications/announcements');

  const [broadcast, setBroadcast] = useState({
    audienceType: 'ROLE',
    role: 'STUDENT',
    departmentId: '',
    sectionId: '',
    userIdsCsv: '',
    type: 'GENERAL',
    title: '',
    message: '',
  });

  const [schedule, setSchedule] = useState({
    channel: 'EMAIL',
    targetUserId: '',
    templateKey: '',
    payloadJson: '{"name":"Student"}',
    scheduledAt: '',
  });

  const [announcement, setAnnouncement] = useState({
    title: '',
    body: '',
    category: '',
    isPinned: false,
    expiresAt: '',
    targetRole: '',
    targetDepartmentId: '',
    targetSectionId: '',
  });

  const [ack, setAck] = useState({ announcementId: '' });

  const [dm, setDm] = useState({ recipientUserId: '', message: '', attachmentUrl: '' });
  const [dmThread, setDmThread] = useState({ withUserId: '' });

  const [campaign, setCampaign] = useState({
    name: '',
    channel: 'EMAIL',
    templateKey: '',
    payloadJson: '{"subject":"Schedule Update"}',
    audienceType: 'ROLE',
    role: 'STUDENT',
    departmentId: '',
    sectionId: '',
    userIdsCsv: '',
    scheduledAt: '',
  });

  const [executeCampaignId, setExecuteCampaignId] = useState('');

  const run = async (key: string, task: () => Promise<any>, message: string, refresh = false) => {
    setLoadingKey(key);
    try {
      const res = await task();
      setResult(res?.data?.data ?? res?.data ?? null);
      ToastManager.notify({ type: 'success', title: 'Success', message });
      if (refresh) {
        await Promise.all([templatesApi.refetch(), announcementsApi.refetch()]);
      }
    } catch (err: any) {
      ToastManager.notify({ type: 'error', title: 'Failed', message: err?.message || 'Operation failed' });
    } finally {
      setLoadingKey(null);
    }
  };

  const templates = useMemo(() => (Array.isArray(templatesApi.data?.data) ? templatesApi.data.data : Array.isArray(templatesApi.data) ? templatesApi.data : []), [templatesApi.data]);
  const announcements = useMemo(() => (Array.isArray(announcementsApi.data?.data) ? announcementsApi.data.data : Array.isArray(announcementsApi.data) ? announcementsApi.data : []), [announcementsApi.data]);

  return (
    <div className="space-y-5">
      {(templatesApi.error || announcementsApi.error) ? (
        <Alert type="error" title="Communication Ops Load Failed" message={templatesApi.error?.message || announcementsApi.error?.message || 'Unable to load data'} autoClose={false} />
      ) : null}

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card>
          <h2 className="text-lg font-semibold text-slate-900">Broadcast and Schedule</h2>
          <form className="mt-4 space-y-2" onSubmit={(e: FormEvent) => {
            e.preventDefault();
            run('broadcast', () => apiClient.post('/notifications/broadcast', {
              audienceType: broadcast.audienceType,
              role: broadcast.role || undefined,
              departmentId: broadcast.departmentId || undefined,
              sectionId: broadcast.sectionId || undefined,
              userIds: broadcast.userIdsCsv ? broadcast.userIdsCsv.split(',').map((x) => x.trim()).filter(Boolean) : undefined,
              type: broadcast.type,
              title: broadcast.title,
              message: broadcast.message,
            }), 'Broadcast queued.', true);
          }}>
            <label className="block text-sm font-medium text-slate-700">Audience Type
              <select className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" value={broadcast.audienceType} onChange={(e) => setBroadcast((p) => ({ ...p, audienceType: e.target.value }))}>
                <option value="ROLE">ROLE</option><option value="DEPARTMENT">DEPARTMENT</option><option value="SECTION">SECTION</option><option value="USER_IDS">USER_IDS</option>
              </select>
            </label>
            <Input label="Role" value={broadcast.role} onChange={(e) => setBroadcast((p) => ({ ...p, role: e.target.value }))} />
            <Input label="Department ID" value={broadcast.departmentId} onChange={(e) => setBroadcast((p) => ({ ...p, departmentId: e.target.value }))} />
            <Input label="Section ID" value={broadcast.sectionId} onChange={(e) => setBroadcast((p) => ({ ...p, sectionId: e.target.value }))} />
            <Input label="User IDs (comma-separated)" value={broadcast.userIdsCsv} onChange={(e) => setBroadcast((p) => ({ ...p, userIdsCsv: e.target.value }))} />
            <Input label="Type" value={broadcast.type} onChange={(e) => setBroadcast((p) => ({ ...p, type: e.target.value }))} required />
            <Input label="Title" value={broadcast.title} onChange={(e) => setBroadcast((p) => ({ ...p, title: e.target.value }))} required />
            <TextArea label="Message" rows={3} value={broadcast.message} onChange={(e) => setBroadcast((p) => ({ ...p, message: e.target.value }))} required />
            <Button type="submit" isLoading={loadingKey === 'broadcast'}>Broadcast</Button>
          </form>

          <form className="mt-4 border-t border-slate-200 pt-4 space-y-2" onSubmit={(e) => {
            e.preventDefault();
            const parsed = schedule.payloadJson ? safeJsonParse(schedule.payloadJson) : { ok: true as const, value: undefined };
            if (!parsed.ok) {
              ToastManager.notify({ type: 'error', title: 'Invalid JSON', message: `Schedule payload JSON is invalid: ${parsed.error}` });
              return;
            }
            run('schedule', () => apiClient.post('/notifications/schedule', {
              channel: schedule.channel,
              targetUserId: schedule.targetUserId,
              templateKey: schedule.templateKey || undefined,
              payload: parsed.value,
              scheduledAt: schedule.scheduledAt,
            }), 'Scheduled dispatch created.');
          }}>
            <label className="block text-sm font-medium text-slate-700">Channel
              <select className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" value={schedule.channel} onChange={(e) => setSchedule((p) => ({ ...p, channel: e.target.value }))}>
                <option value="EMAIL">EMAIL</option><option value="SMS">SMS</option><option value="PUSH">PUSH</option><option value="WHATSAPP">WHATSAPP</option>
              </select>
            </label>
            <Input label="Target User ID" value={schedule.targetUserId} onChange={(e) => setSchedule((p) => ({ ...p, targetUserId: e.target.value }))} required />
            <Input label="Template Key" value={schedule.templateKey} onChange={(e) => setSchedule((p) => ({ ...p, templateKey: e.target.value }))} />
            <TextArea label="Payload JSON" rows={3} value={schedule.payloadJson} onChange={(e) => setSchedule((p) => ({ ...p, payloadJson: e.target.value }))} />
            <Input label="Scheduled At" type="datetime-local" value={schedule.scheduledAt} onChange={(e) => setSchedule((p) => ({ ...p, scheduledAt: e.target.value }))} required />
            <Button type="submit" isLoading={loadingKey === 'schedule'}>Schedule Dispatch</Button>
          </form>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-slate-900">Announcements and Direct Messages</h2>
          <form className="mt-4 space-y-2" onSubmit={(e) => {
            e.preventDefault();
            run('announcement', () => apiClient.post('/notifications/announcements', {
              ...announcement,
              category: announcement.category || undefined,
              expiresAt: announcement.expiresAt || undefined,
              targetRole: announcement.targetRole || undefined,
              targetDepartmentId: announcement.targetDepartmentId || undefined,
              targetSectionId: announcement.targetSectionId || undefined,
            }), 'Announcement posted.', true);
          }}>
            <Input label="Title" value={announcement.title} onChange={(e) => setAnnouncement((p) => ({ ...p, title: e.target.value }))} required />
            <TextArea label="Body" rows={3} value={announcement.body} onChange={(e) => setAnnouncement((p) => ({ ...p, body: e.target.value }))} required />
            <Input label="Category" value={announcement.category} onChange={(e) => setAnnouncement((p) => ({ ...p, category: e.target.value }))} />
            <Input label="Expiry" type="datetime-local" value={announcement.expiresAt} onChange={(e) => setAnnouncement((p) => ({ ...p, expiresAt: e.target.value }))} />
            <Input label="Target Role" value={announcement.targetRole} onChange={(e) => setAnnouncement((p) => ({ ...p, targetRole: e.target.value }))} />
            <Input label="Target Department ID" value={announcement.targetDepartmentId} onChange={(e) => setAnnouncement((p) => ({ ...p, targetDepartmentId: e.target.value }))} />
            <Input label="Target Section ID" value={announcement.targetSectionId} onChange={(e) => setAnnouncement((p) => ({ ...p, targetSectionId: e.target.value }))} />
            <label className="flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={announcement.isPinned} onChange={(e) => setAnnouncement((p) => ({ ...p, isPinned: e.target.checked }))} />Pinned</label>
            <Button type="submit" isLoading={loadingKey === 'announcement'}>Create Announcement</Button>
          </form>

          <form className="mt-4 border-t border-slate-200 pt-4 space-y-2" onSubmit={(e) => {
            e.preventDefault();
            run('ack', () => apiClient.post(`/notifications/announcements/${ack.announcementId}/ack`, {}), 'Announcement acknowledged.', true);
          }}>
            <Input label="Announcement ID" value={ack.announcementId} onChange={(e) => setAck({ announcementId: e.target.value })} required />
            <Button type="submit" isLoading={loadingKey === 'ack'}>Acknowledge</Button>
          </form>

          <form className="mt-4 border-t border-slate-200 pt-4 space-y-2" onSubmit={(e) => {
            e.preventDefault();
            run('dm', () => apiClient.post('/notifications/direct-messages', {
              recipientUserId: dm.recipientUserId,
              message: dm.message,
              attachmentUrl: dm.attachmentUrl || undefined,
            }), 'Direct message sent.');
          }}>
            <Input label="Recipient User ID" value={dm.recipientUserId} onChange={(e) => setDm((p) => ({ ...p, recipientUserId: e.target.value }))} required />
            <TextArea label="Message" rows={3} value={dm.message} onChange={(e) => setDm((p) => ({ ...p, message: e.target.value }))} required />
            <Input label="Attachment URL" value={dm.attachmentUrl} onChange={(e) => setDm((p) => ({ ...p, attachmentUrl: e.target.value }))} />
            <Button type="submit" isLoading={loadingKey === 'dm'}>Send DM</Button>
          </form>

          <form className="mt-4 border-t border-slate-200 pt-4 space-y-2" onSubmit={(e) => {
            e.preventDefault();
            run('dmThread', () => apiClient.get(`/notifications/direct-messages/${dmThread.withUserId}`), 'Conversation loaded.');
          }}>
            <Input label="Conversation With User ID" value={dmThread.withUserId} onChange={(e) => setDmThread({ withUserId: e.target.value })} required />
            <Button type="submit" isLoading={loadingKey === 'dmThread'}>Load Conversation</Button>
          </form>
        </Card>
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card>
          <h2 className="text-lg font-semibold text-slate-900">Campaigns</h2>
          <form className="mt-4 space-y-2" onSubmit={(e) => {
            e.preventDefault();
            const parsed = campaign.payloadJson ? safeJsonParse(campaign.payloadJson) : { ok: true as const, value: undefined };
            if (!parsed.ok) {
              ToastManager.notify({ type: 'error', title: 'Invalid JSON', message: `Campaign payload JSON is invalid: ${parsed.error}` });
              return;
            }
            run('campaign', () => apiClient.post('/notifications/campaigns', {
              name: campaign.name,
              channel: campaign.channel,
              templateKey: campaign.templateKey || undefined,
              payload: parsed.value,
              audienceType: campaign.audienceType,
              role: campaign.role || undefined,
              departmentId: campaign.departmentId || undefined,
              sectionId: campaign.sectionId || undefined,
              userIds: campaign.userIdsCsv ? campaign.userIdsCsv.split(',').map((x) => x.trim()).filter(Boolean) : undefined,
              scheduledAt: campaign.scheduledAt || undefined,
            }), 'Campaign created.');
          }}>
            <Input label="Campaign Name" value={campaign.name} onChange={(e) => setCampaign((p) => ({ ...p, name: e.target.value }))} required />
            <label className="block text-sm font-medium text-slate-700">Channel
              <select className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" value={campaign.channel} onChange={(e) => setCampaign((p) => ({ ...p, channel: e.target.value }))}>
                <option value="EMAIL">EMAIL</option><option value="SMS">SMS</option><option value="PUSH">PUSH</option><option value="WHATSAPP">WHATSAPP</option>
              </select>
            </label>
            <Input label="Template Key" value={campaign.templateKey} onChange={(e) => setCampaign((p) => ({ ...p, templateKey: e.target.value }))} />
            <TextArea label="Payload JSON" rows={3} value={campaign.payloadJson} onChange={(e) => setCampaign((p) => ({ ...p, payloadJson: e.target.value }))} />
            <label className="block text-sm font-medium text-slate-700">Audience Type
              <select className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" value={campaign.audienceType} onChange={(e) => setCampaign((p) => ({ ...p, audienceType: e.target.value }))}>
                <option value="ROLE">ROLE</option><option value="DEPARTMENT">DEPARTMENT</option><option value="SECTION">SECTION</option><option value="USER_IDS">USER_IDS</option>
              </select>
            </label>
            <Input label="Role" value={campaign.role} onChange={(e) => setCampaign((p) => ({ ...p, role: e.target.value }))} />
            <Input label="Department ID" value={campaign.departmentId} onChange={(e) => setCampaign((p) => ({ ...p, departmentId: e.target.value }))} />
            <Input label="Section ID" value={campaign.sectionId} onChange={(e) => setCampaign((p) => ({ ...p, sectionId: e.target.value }))} />
            <Input label="User IDs (comma-separated)" value={campaign.userIdsCsv} onChange={(e) => setCampaign((p) => ({ ...p, userIdsCsv: e.target.value }))} />
            <Input label="Scheduled At" type="datetime-local" value={campaign.scheduledAt} onChange={(e) => setCampaign((p) => ({ ...p, scheduledAt: e.target.value }))} />
            <Button type="submit" isLoading={loadingKey === 'campaign'}>Create Campaign</Button>
          </form>

          <form className="mt-4 border-t border-slate-200 pt-4 space-y-2" onSubmit={(e) => {
            e.preventDefault();
            run('campaignExecute', () => apiClient.post(`/notifications/campaigns/${executeCampaignId}/execute`, {}), 'Campaign executed.');
          }}>
            <Input label="Campaign ID" value={executeCampaignId} onChange={(e) => setExecuteCampaignId(e.target.value)} required />
            <Button type="submit" isLoading={loadingKey === 'campaignExecute'}>Execute Campaign</Button>
          </form>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-slate-900">Snapshots</h2>
          <p className="text-xs text-slate-500">User: {user?.id || 'Unknown'}</p>
          <div className="mt-3 space-y-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-700">Templates</h3>
              <pre className="mt-1 max-h-40 overflow-auto rounded-lg bg-slate-50 p-2 text-xs text-slate-700">{JSON.stringify(templates, null, 2)}</pre>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-700">Announcements</h3>
              <pre className="mt-1 max-h-40 overflow-auto rounded-lg bg-slate-50 p-2 text-xs text-slate-700">{JSON.stringify(announcements, null, 2)}</pre>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-700">Last Operation Result</h3>
              <pre className="mt-1 max-h-56 overflow-auto rounded-lg bg-slate-50 p-2 text-xs text-slate-700">{JSON.stringify(result, null, 2)}</pre>
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
}
