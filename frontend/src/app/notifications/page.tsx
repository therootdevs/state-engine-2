'use client';

import React from 'react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useApi } from '@/hooks/useApi';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { Button } from '@/components/Button';
import { Alert } from '@/components/Alert';
import { useAuth } from '@/hooks/useAuth';
import apiClient from '@/lib/api';

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

interface MessageTemplate {
  id: string;
  key: string;
  channel: string;
  subject?: string;
  body: string;
}

export default function NotificationsPage() {
  const { user } = useAuth();
  const userId = user?.id;
  const isAdmin = String(user?.role || '').toUpperCase() === 'ADMIN';

  const {
    data: notifications,
    loading,
    error,
    refetch,
  } = useApi<NotificationItem[]>(
    userId ? `/notifications/user/${userId}?take=100&skip=0` : null,
  );

  const {
    data: templates,
    loading: templatesLoading,
    error: templatesError,
    refetch: refetchTemplates,
  } = useApi<MessageTemplate[]>(isAdmin ? '/notifications/templates' : null, {
    staleTimeMs: 1000,
  });

  const [markingId, setMarkingId] = React.useState<string | null>(null);
  const [creatingTemplate, setCreatingTemplate] = React.useState(false);
  const [templateForm, setTemplateForm] = React.useState({
    key: '',
    channel: 'EMAIL',
    subject: '',
    body: '',
  });

  const handleMarkAsRead = async (id: string) => {
    try {
      setMarkingId(id);
      await apiClient.put(`/notifications/${id}/mark-read`);
      await refetch();
    } finally {
      setMarkingId(null);
    }
  };

  const handleCreateTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !templateForm.key.trim() ||
      !templateForm.channel.trim() ||
      !templateForm.body.trim()
    ) {
      return;
    }

    try {
      setCreatingTemplate(true);
      await apiClient.post('/notifications/templates', {
        key: templateForm.key.trim(),
        channel: templateForm.channel.trim().toUpperCase(),
        subject: templateForm.subject.trim() || undefined,
        body: templateForm.body,
      });

      setTemplateForm({
        key: '',
        channel: 'EMAIL',
        subject: '',
        body: '',
      });
      await refetchTemplates();
    } finally {
      setCreatingTemplate(false);
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-neutral-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-neutral-900">
              Notifications
            </h1>
            <p className="text-neutral-600 mt-1">
              Review and manage your backend notifications.
            </p>
          </div>

          {error && (
            <Alert
              type="error"
              title="Failed to load notifications"
              message={error.message}
            />
          )}

          <Card>
            <CardHeader
              title="Inbox"
              subtitle={`${notifications?.length || 0} records`}
            />
            <CardBody>
              {loading ? (
                <p className="text-neutral-600">Loading...</p>
              ) : (notifications || []).length > 0 ? (
                <div className="space-y-3">
                  {(notifications || []).map((n) => (
                    <div
                      key={n.id}
                      className={`rounded-lg border p-4 ${n.isRead ? 'bg-white border-neutral-200' : 'bg-blue-50 border-blue-200'}`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="font-semibold text-neutral-900">
                            {n.title}
                          </p>
                          <p className="text-sm text-neutral-700 mt-1">
                            {n.message}
                          </p>
                          <p className="text-xs text-neutral-500 mt-2">
                            {new Date(n.createdAt).toLocaleString()}
                          </p>
                        </div>
                        {!n.isRead && (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => handleMarkAsRead(n.id)}
                            isLoading={markingId === n.id}
                          >
                            Mark Read
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-neutral-600">No notifications yet.</p>
              )}
            </CardBody>
          </Card>

          {isAdmin && (
            <Card>
              <CardHeader
                title="Notification Templates"
                subtitle="Create and review reusable message templates"
              />
              <CardBody>
                {templatesError ? (
                  <Alert
                    type="error"
                    title="Failed to load templates"
                    message={templatesError.message}
                  />
                ) : null}

                <form
                  className="grid grid-cols-1 gap-3 md:grid-cols-2"
                  onSubmit={handleCreateTemplate}
                >
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-neutral-600">
                      Key
                    </label>
                    <input
                      value={templateForm.key}
                      onChange={(e) =>
                        setTemplateForm((prev) => ({
                          ...prev,
                          key: e.target.value,
                        }))
                      }
                      className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                      placeholder="admission.offer"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-neutral-600">
                      Channel
                    </label>
                    <select
                      value={templateForm.channel}
                      onChange={(e) =>
                        setTemplateForm((prev) => ({
                          ...prev,
                          channel: e.target.value,
                        }))
                      }
                      className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                    >
                      <option value="EMAIL">EMAIL</option>
                      <option value="SMS">SMS</option>
                      <option value="PUSH">PUSH</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-neutral-600">
                      Subject (optional)
                    </label>
                    <input
                      value={templateForm.subject}
                      onChange={(e) =>
                        setTemplateForm((prev) => ({
                          ...prev,
                          subject: e.target.value,
                        }))
                      }
                      className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                      placeholder="Admission Decision"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-neutral-600">
                      Body
                    </label>
                    <textarea
                      value={templateForm.body}
                      onChange={(e) =>
                        setTemplateForm((prev) => ({
                          ...prev,
                          body: e.target.value,
                        }))
                      }
                      className="min-h-24 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                      placeholder="Hello {{name}}, your application status is ..."
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Button type="submit" isLoading={creatingTemplate}>
                      Create Template
                    </Button>
                  </div>
                </form>

                <div className="mt-6">
                  {templatesLoading ? (
                    <p className="text-neutral-600">Loading templates...</p>
                  ) : (templates || []).length > 0 ? (
                    <div className="space-y-3">
                      {(templates || []).map((template) => (
                        <div
                          key={template.id}
                          className="rounded-lg border border-neutral-200 bg-white p-3"
                        >
                          <p className="text-sm font-semibold text-neutral-900">
                            {template.key}{' '}
                            <span className="text-neutral-500">
                              [{template.channel}]
                            </span>
                          </p>
                          {template.subject ? (
                            <p className="mt-1 text-xs text-neutral-600">
                              Subject: {template.subject}
                            </p>
                          ) : null}
                          <p className="mt-2 text-sm text-neutral-700 whitespace-pre-wrap">
                            {template.body}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-neutral-600">
                      No templates created yet.
                    </p>
                  )}
                </div>
              </CardBody>
            </Card>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
