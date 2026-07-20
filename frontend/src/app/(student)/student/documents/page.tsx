'use client';

import { ChangeEvent, useMemo, useRef, useState } from 'react';
import { Alert, ToastManager } from '@/components/Alert';
import { Button } from '@/components/Button';
import { Card, CardBody, CardHeader, MetricCard } from '@/components/Card';
import { useApi } from '@/hooks/useApi';
import apiClient from '@/lib/api';
import {
  CheckCircle2,
  Eye,
  FileClock,
  FileText,
  RefreshCw,
  UploadCloud,
} from 'lucide-react';

type DocumentType = 'CASTE' | 'DOMICILE' | 'INCOME' | 'AADHAAR';
type DocumentStatus = 'missing' | 'pending' | 'verified';

interface StudentProfile {
  id: string;
  registrationNo?: string | null;
  casteCertificateUrl?: string | null;
  domicileCertificateUrl?: string | null;
  incomeCertificateUrl?: string | null;
  aadhaarCardUrl?: string | null;
  hasCasteCertificate?: boolean;
  hasDomicileCertificate?: boolean;
  hasIncomeCertificate?: boolean;
  hasAadhaarCard?: boolean;
  user?: {
    firstName?: string | null;
    lastName?: string | null;
    email?: string | null;
  };
}

interface DocumentDefinition {
  type: DocumentType;
  title: string;
  description: string;
  urlKey:
    | 'casteCertificateUrl'
    | 'domicileCertificateUrl'
    | 'incomeCertificateUrl'
    | 'aadhaarCardUrl';
  verifiedKey:
    | 'hasCasteCertificate'
    | 'hasDomicileCertificate'
    | 'hasIncomeCertificate'
    | 'hasAadhaarCard';
}

const DOCUMENTS: DocumentDefinition[] = [
  {
    type: 'CASTE',
    title: 'Caste Certificate',
    description: 'Required for category-based scholarship verification.',
    urlKey: 'casteCertificateUrl',
    verifiedKey: 'hasCasteCertificate',
  },
  {
    type: 'DOMICILE',
    title: 'Domicile Certificate',
    description: 'Confirms state residency for eligibility checks.',
    urlKey: 'domicileCertificateUrl',
    verifiedKey: 'hasDomicileCertificate',
  },
  {
    type: 'INCOME',
    title: 'Income Certificate',
    description: 'Used to validate family income criteria.',
    urlKey: 'incomeCertificateUrl',
    verifiedKey: 'hasIncomeCertificate',
  },
  {
    type: 'AADHAAR',
    title: 'Aadhaar Card',
    description: 'Identity verification document.',
    urlKey: 'aadhaarCardUrl',
    verifiedKey: 'hasAadhaarCard',
  },
];

const ACCEPTED_DOCUMENT_TYPES =
  '.pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,application/pdf,image/jpeg,image/png,image/webp,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document';

function getDocumentUrl(url: string) {
  if (!url) return '#';

  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

  return `${API_URL}${url.startsWith('/') ? url : `/${url}`}`;
}
function getStatus(
  profile: StudentProfile | null,
  document: DocumentDefinition,
) {
  if (!profile) return 'missing' satisfies DocumentStatus;
  if (profile[document.verifiedKey]) return 'verified' satisfies DocumentStatus;
  if (profile[document.urlKey]) return 'pending' satisfies DocumentStatus;
  return 'missing' satisfies DocumentStatus;
}

function getStatusLabel(status: DocumentStatus) {
  if (status === 'verified') return 'Verified';
  if (status === 'pending') return 'Submitted';
  return 'Not uploaded';
}

function getStatusClasses(status: DocumentStatus) {
  if (status === 'verified') {
    return 'border-emerald-200 bg-emerald-50 text-emerald-800';
  }
  if (status === 'pending') {
    return 'border-amber-200 bg-amber-50 text-amber-800';
  }
  return 'border-slate-200 bg-slate-50 text-slate-700';
}

export default function StudentDocumentsPage() {
  const inputRefs = useRef<Record<DocumentType, HTMLInputElement | null>>({
    CASTE: null,
    DOMICILE: null,
    INCOME: null,
    AADHAAR: null,
  });
  const [selectedFiles, setSelectedFiles] = useState<
    Partial<Record<DocumentType, File>>
  >({});
  const [uploadingType, setUploadingType] = useState<DocumentType | null>(null);

  const {
    data: profile,
    loading,
    error,
    refetch,
  } = useApi<StudentProfile>('/students/me', {
    staleTimeMs: 5000,
  });

  const studentName = useMemo(() => {
    const firstName = profile?.user?.firstName || '';
    const lastName = profile?.user?.lastName || '';
    return `${firstName} ${lastName}`.trim() || 'Student';
  }, [profile?.user?.firstName, profile?.user?.lastName]);

  const statusCounts = useMemo(() => {
    return DOCUMENTS.reduce(
      (counts, document) => {
        const status = getStatus(profile, document);
        return {
          ...counts,
          [status]: counts[status] + 1,
        };
      },
      { missing: 0, pending: 0, verified: 0 },
    );
  }, [profile]);

  const handleFileChange = (
    type: DocumentType,
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    setSelectedFiles((prev) => ({
      ...prev,
      [type]: file,
    }));
  };

  const uploadDocument = async (document: DocumentDefinition) => {
    const file = selectedFiles[document.type];
    if (!profile?.id || !file) return;

    setUploadingType(document.type);
    try {
      const payload = new FormData();
      payload.append('documentType', document.type);
      payload.append('file', file);

      await apiClient.post(`/students/${profile.id}/documents`, payload, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (inputRefs.current[document.type]) {
        inputRefs.current[document.type]!.value = '';
      }
      setSelectedFiles((prev) => ({
        ...prev,
        [document.type]: undefined,
      }));
      await refetch();

      ToastManager.notify({
        type: 'success',
        title: 'Document uploaded',
        message: `${document.title} has been submitted for verification.`,
      });
    } catch (err: any) {
      ToastManager.notify({
        type: 'error',
        title: 'Upload failed',
        message: err?.message || 'Unable to upload this document.',
      });
    } finally {
      setUploadingType(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-medium text-sky-700">
            Scholarship Verification
          </p>
          <h2 className="mt-1 text-2xl font-bold text-slate-950">
            Document Center
          </h2>
          <p className="mt-2 max-w-3xl text-sm text-slate-600">
            Upload your required certificates and track their review status from
            one place.
          </p>
        </div>
        <Button
          type="button"
          variant="secondary"
          className="gap-2"
          isLoading={loading}
          onClick={() => refetch()}
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </Button>
      </div>

      {error ? (
        <Alert
          type="error"
          title="Unable to load documents"
          message={error.message || 'Please try refreshing the page.'}
          autoClose={false}
        />
      ) : null}

      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard
          title="Verified"
          value={loading ? '...' : statusCounts.verified}
          subtitle="Approved by the office"
          icon={CheckCircle2}
          tone="success"
        />
        <MetricCard
          title="Submitted"
          value={loading ? '...' : statusCounts.pending}
          subtitle="Waiting for review"
          icon={FileClock}
          tone="warning"
        />
        <MetricCard
          title="Missing"
          value={loading ? '...' : statusCounts.missing}
          subtitle="Still required"
          icon={FileText}
          tone={statusCounts.missing ? 'danger' : 'neutral'}
        />
      </div>

      <Card>
        <CardHeader
          title="Student Details"
          subtitle="These documents are linked to your student profile."
        />
        <CardBody>
          <dl className="grid gap-4 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-slate-500">Name</dt>
              <dd className="mt-1 font-semibold text-slate-950">
                {loading ? 'Loading...' : studentName}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Registration No.</dt>
              <dd className="mt-1 font-semibold text-slate-950">
                {profile?.registrationNo || '-'}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Email</dt>
              <dd className="mt-1 font-semibold text-slate-950">
                {profile?.user?.email || '-'}
              </dd>
            </div>
          </dl>
        </CardBody>
      </Card>

      <div className="grid gap-4 xl:grid-cols-3">
        {DOCUMENTS.map((document) => {
          const status = getStatus(profile, document);
          const fileUrl = profile?.[document.urlKey];
          const selectedFile = selectedFiles[document.type];
          const isUploading = uploadingType === document.type;
          const isVerified = status === 'verified';

          return (
            <Card key={document.type} className="flex h-full flex-col">
              <div className="flex flex-1 flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-950">
                      {document.title}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">
                      {document.description}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-md border px-2.5 py-1 text-xs font-semibold ${getStatusClasses(status)}`}
                  >
                    {getStatusLabel(status)}
                  </span>
                </div>

                {fileUrl ? (
                  <a
                    href={getDocumentUrl(fileUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-5 inline-flex w-fit items-center gap-2 text-sm font-medium text-sky-700 hover:text-sky-800 hover:underline"
                  >
                    <Eye className="h-4 w-4" />
                    View submitted file
                  </a>
                ) : (
                  <p className="mt-5 text-sm text-slate-500">
                    No file has been submitted yet.
                  </p>
                )}

                <div className="mt-5 border-t border-slate-200 pt-5">
                  <label className="block text-sm font-medium text-slate-700">
                    {isVerified ? 'Upload locked' : 'Choose file'}
                  </label>
                  <input
                    ref={(element) => {
                      inputRefs.current[document.type] = element;
                    }}
                    type="file"
                    accept={ACCEPTED_DOCUMENT_TYPES}
                    disabled={isVerified || isUploading || !profile?.id}
                    onChange={(event) => handleFileChange(document.type, event)}
                    className="mt-2 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 file:mr-3 file:rounded-md file:border-0 file:bg-sky-50 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
                  />
                  <p className="mt-2 text-xs text-slate-500">
                    PDF, image, DOC, or DOCX up to 10 MB.
                  </p>

                  {selectedFile ? (
                    <p className="mt-2 truncate text-xs font-medium text-slate-700">
                      Selected: {selectedFile.name}
                    </p>
                  ) : null}

                  <Button
                    type="button"
                    className="mt-4 w-full gap-2"
                    disabled={!selectedFile || isVerified || !profile?.id}
                    isLoading={isUploading}
                    onClick={() => uploadDocument(document)}
                  >
                    <UploadCloud className="h-4 w-4" />
                    {status === 'pending' ? 'Replace File' : 'Upload File'}
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
