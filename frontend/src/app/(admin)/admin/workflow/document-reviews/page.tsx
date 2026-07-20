'use client';

import { useMemo, useState } from 'react';
import { Alert, ToastManager } from '@/components/Alert';
import { Button } from '@/components/Button';
import { Card, CardBody, CardHeader, MetricCard } from '@/components/Card';
import { useApi } from '@/hooks/useApi';
import apiClient from '@/lib/api';
import {
  Eye,
  FileCheck2,
  FileText,
  Filter,
  RefreshCw,
  Search,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';

type DocumentType = 'CASTE' | 'DOMICILE' | 'INCOME' | 'AADHAAR';

interface PendingDocument {
  type: DocumentType;
  url: string;
}

interface StudentDocumentReview {
  studentId: string;
  registrationNo?: string | null;
  studentName: string;
  pendingDocuments: PendingDocument[];
}

const DOCUMENT_LABELS: Record<DocumentType, string> = {
  CASTE: 'Caste certificate',
  DOMICILE: 'Domicile certificate',
  INCOME: 'Income certificate',
  AADHAAR: 'Aadhaar card',
};

const DOCUMENT_FILTERS: Array<DocumentType | 'ALL'> = [
  'ALL',
  'CASTE',
  'DOMICILE',
  'INCOME',
  'AADHAAR',
];

function getDocumentUrl(url: string) {
  if (!url) return '#';

  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

  return `${API_URL}${url.startsWith('/') ? url : `/${url}`}`;
}

export default function DocumentReviewsPage() {
  const [query, setQuery] = useState('');
  const [documentType, setDocumentType] = useState<DocumentType | 'ALL'>('ALL');
  const [verifyingKey, setVerifyingKey] = useState<string | null>(null);

  const { data, loading, error, refetch } = useApi<StudentDocumentReview[]>(
    '/students/documents/pending',
    {
      staleTimeMs: 5000,
      refetchIntervalMs: 15000,
    },
  );

  const reviews = useMemo(() => data || [], [data]);

  const documents = useMemo(
    () =>
      reviews.flatMap((review) =>
        review.pendingDocuments.map((document) => ({
          ...document,
          studentId: review.studentId,
          studentName: review.studentName || 'Unnamed student',
          registrationNo: review.registrationNo || '-',
        })),
      ),
    [reviews],
  );

  const filteredDocuments = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return documents.filter((document) => {
      const matchesType =
        documentType === 'ALL' || document.type === documentType;
      const matchesQuery =
        !normalizedQuery ||
        document.studentName.toLowerCase().includes(normalizedQuery) ||
        document.registrationNo.toLowerCase().includes(normalizedQuery) ||
        document.studentId.toLowerCase().includes(normalizedQuery) ||
        DOCUMENT_LABELS[document.type].toLowerCase().includes(normalizedQuery);

      return matchesType && matchesQuery;
    });
  }, [documentType, documents, query]);

  const typeCounts = useMemo(
    () =>
      documents.reduce<Record<DocumentType, number>>(
        (counts, document) => ({
          ...counts,
          [document.type]: counts[document.type] + 1,
        }),
        { CASTE: 0, DOMICILE: 0, INCOME: 0, AADHAAR: 0 },
      ),
    [documents],
  );

  const verifyDocument = async (studentId: string, type: DocumentType) => {
    const key = `${studentId}:${type}`;
    setVerifyingKey(key);

    try {
      await apiClient.patch(`/students/${studentId}/documents/verify`, {
        documentType: type,
      });
      await refetch();
      ToastManager.notify({
        type: 'success',
        title: 'Document verified',
        message: `${DOCUMENT_LABELS[type]} has been marked as verified.`,
      });
    } catch (err: any) {
      ToastManager.notify({
        type: 'error',
        title: 'Verification failed',
        message: err?.message || 'Unable to verify this document.',
      });
    } finally {
      setVerifyingKey(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-medium text-neutral-500">
            Workflow / Document Reviews
          </p>
          <h2 className="mt-1 text-2xl font-bold text-neutral-950">
            Student Document Review Queue
          </h2>
          <p className="mt-2 max-w-3xl text-sm text-neutral-600">
            Review uploaded student certificates and mark validated records as
            complete.
          </p>
        </div>
        <Button
          type="button"
          variant="secondary"
          onClick={() => refetch()}
          isLoading={loading}
          className="gap-2"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </Button>
      </div>

      {error ? (
        <Alert
          type="error"
          title="Unable to load review queue"
          message={error.message || 'Please try refreshing the page.'}
          autoClose={false}
        />
      ) : null}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Students Waiting"
          value={reviews.length}
          subtitle="With at least one pending upload"
          icon={UserCheck}
          tone="neutral"
        />
        <MetricCard
          title="Pending Documents"
          value={documents.length}
          subtitle="Total certificates to review"
          icon={FileText}
          tone="warning"
        />
        <MetricCard
          title="Caste Certificates"
          value={typeCounts.CASTE}
          subtitle="Awaiting verification"
          icon={ShieldCheck}
          tone="success"
        />
        <MetricCard
          title="Identity Documents"
          value={typeCounts.AADHAAR}
          subtitle={`${typeCounts.INCOME} income and ${typeCounts.DOMICILE} domicile pending`}
          icon={FileCheck2}
          tone="neutral"
        />
      </div>

      <Card>
        <CardHeader
          title="Review Queue"
          subtitle={`${filteredDocuments.length} of ${documents.length} pending documents`}
        />
        <CardBody>
          <div className="mb-5 grid gap-3 lg:grid-cols-[1fr_220px]">
            <label
              className="relative block text-sm font-medium text-neutral-700"
              htmlFor="document-search"
            >
              <span className="sr-only">Search documents</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                id="document-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by student, registration number, or document"
                className="w-full rounded-lg border border-neutral-300 bg-white py-2.5 pl-10 pr-3 text-sm text-neutral-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </label>

            <label
              className="relative block text-sm font-medium text-neutral-700"
              htmlFor="document-type-filter"
            >
              <span className="sr-only">Filter by document type</span>
              <Filter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <select
                id="document-type-filter"
                value={documentType}
                onChange={(event) =>
                  setDocumentType(event.target.value as DocumentType | 'ALL')
                }
                className="w-full appearance-none rounded-lg border border-neutral-300 bg-white py-2.5 pl-10 pr-8 text-sm text-neutral-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                {DOCUMENT_FILTERS.map((filter) => (
                  <option key={filter} value={filter}>
                    {filter === 'ALL'
                      ? 'All documents'
                      : DOCUMENT_LABELS[filter]}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {loading && documents.length === 0 ? (
            <div className="rounded-lg border border-dashed border-neutral-300 p-8 text-center text-sm text-neutral-500">
              Loading pending documents...
            </div>
          ) : null}

          {!loading && filteredDocuments.length === 0 ? (
            <div className="rounded-lg border border-dashed border-neutral-300 p-8 text-center">
              <FileCheck2 className="mx-auto h-10 w-10 text-emerald-600" />
              <p className="mt-3 text-sm font-semibold text-neutral-900">
                No pending documents found
              </p>
              <p className="mt-1 text-sm text-neutral-600">
                The current filters do not have any certificates waiting for
                review.
              </p>
            </div>
          ) : null}

          {filteredDocuments.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-sm">
                <thead className="border-b border-neutral-200 bg-neutral-50">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-neutral-700">
                      Student
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-neutral-700">
                      Registration
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-neutral-700">
                      Document
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-neutral-700">
                      File
                    </th>
                    <th className="px-4 py-3 text-right font-semibold text-neutral-700">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDocuments.map((document) => {
                    const key = `${document.studentId}:${document.type}`;
                    const isVerifying = verifyingKey === key;

                    return (
                      <tr
                        key={key}
                        className="border-b border-neutral-200 last:border-0"
                      >
                        <td className="px-4 py-3 align-middle">
                          <p className="font-medium text-neutral-950">
                            {document.studentName}
                          </p>
                          <p className="mt-1 text-xs text-neutral-500">
                            {document.studentId}
                          </p>
                        </td>
                        <td className="px-4 py-3 align-middle text-neutral-700">
                          {document.registrationNo}
                        </td>
                        <td className="px-4 py-3 align-middle">
                          <span className="inline-flex rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
                            {DOCUMENT_LABELS[document.type]}
                          </span>
                        </td>
                        <td className="px-4 py-3 align-middle">
                          <a
                            href={getDocumentUrl(document.url)}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 text-sm font-medium text-blue-700 hover:text-blue-800 hover:underline"
                          >
                            <Eye className="h-4 w-4" />
                            View file
                          </a>
                        </td>
                        <td className="px-4 py-3 align-middle">
                          <div className="flex justify-end">
                            <Button
                              type="button"
                              size="sm"
                              className="gap-2"
                              isLoading={isVerifying}
                              onClick={() =>
                                verifyDocument(
                                  document.studentId,
                                  document.type,
                                )
                              }
                            >
                              <FileCheck2 className="h-4 w-4" />
                              Verify
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : null}
        </CardBody>
      </Card>
    </div>
  );
}
