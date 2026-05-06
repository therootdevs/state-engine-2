'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Card, CardBody, CardHeader, CardFooter } from '@/components/Card';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { Alert } from '@/components/Alert';
import { useApi } from '@/hooks/useApi';
import apiClient from '@/lib/api';

interface ReceiptBranding {
  id: string;
  name: string;
  receiptSealUrl?: string;
  receiptSignUrl?: string;
  receiptAccountantName?: string;
  receiptFooterNote?: string;
}

export default function ReceiptBrandingSettingsPage() {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith('/admin');
  const receiptsHomePath = isAdminRoute
    ? '/admin/finance/receipts'
    : '/finance/receipts';
  const { data, loading, error, refetch } = useApi<ReceiptBranding>(
    '/finance/receipts/branding',
  );
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const [sealUrl, setSealUrl] = useState('');
  const [signUrl, setSignUrl] = useState('');
  const [accountantName, setAccountantName] = useState('');
  const [footerNote, setFooterNote] = useState('');

  useEffect(() => {
    if (!data) return;
    setSealUrl(data.receiptSealUrl || '');
    setSignUrl(data.receiptSignUrl || '');
    setAccountantName(data.receiptAccountantName || '');
    setFooterNote(data.receiptFooterNote || '');
  }, [data]);

  const handleSave = async () => {
    setNotice(null);
    setSaving(true);
    try {
      await apiClient.put('/finance/receipts/branding', {
        receiptSealUrl: sealUrl || undefined,
        receiptSignUrl: signUrl || undefined,
        receiptAccountantName: accountantName || undefined,
        receiptFooterNote: footerNote || undefined,
      });
      await refetch();
      setNotice({
        type: 'success',
        message: 'Receipt branding settings updated',
      });
    } catch (err: any) {
      const message = Array.isArray(err?.message)
        ? err.message.join(', ')
        : err?.message || 'Failed to update branding settings';
      setNotice({ type: 'error', message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-neutral-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-neutral-900">
                Receipt Branding
              </h1>
              <p className="text-neutral-600 mt-2">
                Configure seal, signature, and accountant details for official
                receipts
              </p>
            </div>
            <Link href={receiptsHomePath}>
              <Button variant="secondary">Back To Receipts</Button>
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
          {error && (
            <div className="mb-4">
              <Alert type="error" message={error.message} autoClose={false} />
            </div>
          )}

          <Card>
            <CardHeader
              title="Branding Fields"
              subtitle="These values are printed on both college and student copies"
            />
            <CardBody>
              {loading ? (
                <p className="text-neutral-600">Loading settings...</p>
              ) : (
                <div className="space-y-4">
                  <Input
                    label="College Seal Image URL"
                    value={sealUrl}
                    onChange={(e) => setSealUrl(e.target.value)}
                    placeholder="https://.../seal.png"
                  />

                  <Input
                    label="Accountant Signature Image URL"
                    value={signUrl}
                    onChange={(e) => setSignUrl(e.target.value)}
                    placeholder="https://.../accountant-sign.png"
                  />

                  <Input
                    label="Accountant Name"
                    value={accountantName}
                    onChange={(e) => setAccountantName(e.target.value)}
                    placeholder="Name to print below signature"
                  />

                  <Input
                    label="Footer Note"
                    value={footerNote}
                    onChange={(e) => setFooterNote(e.target.value)}
                    placeholder="Optional footer note for receipt"
                  />
                </div>
              )}
            </CardBody>
            <CardFooter align="right">
              <Button variant="secondary" onClick={() => refetch()}>
                Reload
              </Button>
              <Button onClick={handleSave} isLoading={saving}>
                Save Settings
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </ProtectedRoute>
  );
}
