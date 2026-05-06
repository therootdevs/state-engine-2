'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useParams } from 'next/navigation';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useApi, useMutation } from '@/hooks/useApi';
import { useAuthStore } from '@/store/auth';
import { normalizeRole } from '@/lib/rbac';
import { Card, CardBody } from '@/components/Card';
import { Button } from '@/components/Button';
import { Alert } from '@/components/Alert';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import QRCode from 'qrcode';

interface ReceiptViewResponse {
  receiptNo: string;
  financialYear: string;
  generatedAt: string;
  downloadCount: number;
  company: {
    name: string;
    email?: string;
    phone?: string;
    address?: string;
    city?: string;
    state?: string;
    country?: string;
    postalCode?: string;
    logo?: string;
    receiptSealUrl?: string;
    receiptSignUrl?: string;
    receiptAccountantName?: string;
    receiptFooterNote?: string;
  };
  student: {
    name: string;
    email?: string;
    phone?: string;
    registrationNo: string;
    class: string;
  };
  payment: {
    id: string;
    amount: number;
    paymentDate: string;
    paymentMethod: string;
    transactionId?: string;
    remarks?: string;
  };
  feeDetails: {
    description?: string;
    dueDate?: string;
    status?: string;
  };
}

const ReceiptCopy = ({
  title,
  data,
}: {
  title: 'COLLEGE COPY' | 'STUDENT COPY';
  data: ReceiptViewResponse;
}) => {
  const collegeAddress = [
    data.company.address,
    data.company.city,
    data.company.state,
    data.company.postalCode,
    data.company.country,
  ]
    .filter(Boolean)
    .join(', ');

  const watermark = data.downloadCount > 0 ? 'DUPLICATE' : 'PAID';
  const verifyUrl = `http://localhost:3001/finance/receipts/${data.payment.id}`;

  return (
    <div
      id={`receipt-${title.toLowerCase().replace(' ', '-')}`}
      className="receipt-copy receipt-a4 relative border border-neutral-300 rounded-xl p-6 bg-white overflow-hidden"
    >
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
        <span
          className={`text-7xl font-extrabold tracking-widest rotate-[-20deg] opacity-10 ${watermark === 'PAID' ? 'text-green-700' : 'text-red-700'}`}
        >
          {watermark}
        </span>
      </div>

      <div className="flex items-start justify-between border-b border-neutral-200 pb-4 mb-4">
        <div>
          <h2 className="text-2xl font-bold text-neutral-900">
            {data.company.name}
          </h2>
          <p className="text-sm text-neutral-600 mt-1">
            {collegeAddress || 'Address not available'}
          </p>
          <p className="text-sm text-neutral-600">
            {data.company.phone || '-'} | {data.company.email || '-'}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs font-semibold text-neutral-600">{title}</p>
          <p className="text-xs text-neutral-500 mt-1">
            Financial Year: {data.financialYear}
          </p>
          <p className="text-xs text-neutral-500">
            Generated: {new Date(data.generatedAt).toLocaleString()}
          </p>
        </div>
      </div>

      <div className="text-center mb-4">
        <h3 className="text-xl font-bold text-neutral-900 tracking-wide">
          FEE RECEIPT
        </h3>
        <p className="text-sm text-neutral-600 mt-1">
          Receipt No: {data.receiptNo}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div className="rounded-lg border border-neutral-200 p-4">
          <p className="text-xs font-semibold text-neutral-500 mb-2">
            STUDENT DETAILS
          </p>
          <p className="text-sm">
            <span className="font-semibold">Name:</span> {data.student.name}
          </p>
          <p className="text-sm">
            <span className="font-semibold">Reg No:</span>{' '}
            {data.student.registrationNo}
          </p>
          <p className="text-sm">
            <span className="font-semibold">Class:</span> {data.student.class}
          </p>
          <p className="text-sm">
            <span className="font-semibold">Email:</span>{' '}
            {data.student.email || '-'}
          </p>
          <p className="text-sm">
            <span className="font-semibold">Phone:</span>{' '}
            {data.student.phone || '-'}
          </p>
        </div>

        <div className="rounded-lg border border-neutral-200 p-4">
          <p className="text-xs font-semibold text-neutral-500 mb-2">
            PAYMENT DETAILS
          </p>
          <p className="text-sm">
            <span className="font-semibold">Transaction ID:</span>{' '}
            {data.payment.transactionId || '-'}
          </p>
          <p className="text-sm">
            <span className="font-semibold">Payment Date:</span>{' '}
            {new Date(data.payment.paymentDate).toLocaleString()}
          </p>
          <p className="text-sm">
            <span className="font-semibold">Payment Method:</span>{' '}
            {data.payment.paymentMethod}
          </p>
          <p className="text-sm">
            <span className="font-semibold">Fee Description:</span>{' '}
            {data.feeDetails.description || 'Fee Payment'}
          </p>
          <p className="text-sm">
            <span className="font-semibold">Status:</span>{' '}
            {data.feeDetails.status || '-'}
          </p>

          <div className="mt-3 border-t border-neutral-200 pt-3">
            <p className="text-xs font-semibold text-neutral-500 mb-2">
              RECEIPT VERIFICATION
            </p>
            <div className="flex items-center gap-3">
              <Image
                src={`https://api.qrserver.com/v1/create-qr-code/?size=90x90&data=${encodeURIComponent(verifyUrl)}`}
                alt="Receipt QR"
                width={72}
                height={72}
                unoptimized
                className="w-[72px] h-[72px] border border-neutral-200 rounded"
              />
              <p className="text-xs text-neutral-600 break-all">{verifyUrl}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="border border-neutral-200 rounded-lg overflow-hidden mb-6">
        <table className="w-full text-sm">
          <thead className="bg-neutral-100">
            <tr>
              <th className="text-left p-3 font-semibold">Particulars</th>
              <th className="text-right p-3 font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-t border-neutral-200">
              <td className="p-3">
                {data.feeDetails.description || 'Fee Payment'}
              </td>
              <td className="p-3 text-right font-semibold">
                {data.payment.amount.toLocaleString()}
              </td>
            </tr>
            <tr className="border-t border-neutral-200 bg-neutral-50">
              <td className="p-3 font-bold">Total Paid</td>
              <td className="p-3 text-right font-bold text-green-700">
                {data.payment.amount.toLocaleString()}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-2 gap-6 mt-10">
        <div className="text-center">
          {data.company.receiptSealUrl ? (
            <div className="h-16 mb-2 flex items-center justify-center">
              <Image
                src={data.company.receiptSealUrl}
                alt="College Seal"
                width={128}
                height={64}
                unoptimized
                className="max-h-16 object-contain"
              />
            </div>
          ) : (
            <div className="h-16 border border-dashed border-neutral-300 rounded-md mb-2 flex items-center justify-center text-xs text-neutral-500">
              COLLEGE SEAL / STAMP
            </div>
          )}
          <p className="text-xs text-neutral-600">Authorized Seal</p>
        </div>
        <div className="text-center">
          {data.company.receiptSignUrl ? (
            <div className="h-16 mb-2 flex items-center justify-center">
              <Image
                src={data.company.receiptSignUrl}
                alt="Accountant Signature"
                width={128}
                height={64}
                unoptimized
                className="max-h-16 object-contain"
              />
            </div>
          ) : (
            <div className="h-16 border border-dashed border-neutral-300 rounded-md mb-2 flex items-center justify-center text-xs text-neutral-500">
              ACCOUNTANT SIGNATURE
            </div>
          )}
          <p className="text-xs text-neutral-600">
            {data.company.receiptAccountantName || 'Accountant Sign'}
          </p>
        </div>
      </div>

      {data.company.receiptFooterNote && (
        <div className="mt-6 text-center text-xs text-neutral-500 border-t border-neutral-200 pt-3">
          {data.company.receiptFooterNote}
        </div>
      )}
    </div>
  );
};

export default function FinanceReceiptViewPage() {
  const params = useParams();
  const paymentId = params.paymentId as string;
  const userRole = normalizeRole(useAuthStore((state) => state.user?.role));
  const isStudentLike = userRole === 'STUDENT' || userRole === 'PARENT';
  const canGenerate =
    userRole === 'ADMIN' || userRole === 'HOD' || userRole === 'FINANCE';
  const canCollegeCopy = canGenerate;
  const canStudentCopy = isStudentLike || canGenerate;
  const canBothCopies = canGenerate;
  const [notice, setNotice] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [verificationQr, setVerificationQr] = useState('');

  const { data, loading, error, refetch } = useApi<ReceiptViewResponse>(
    `/finance/receipts/payment/${paymentId}`,
  );

  const { mutate: generateReceipt, loading: generating } = useMutation<
    any,
    any
  >('post', `/finance/receipts/payment/${paymentId}/generate`);

  const { mutate: logDownload, loading: loggingDownload } = useMutation<
    any,
    any
  >('post', `/finance/receipts/payment/${paymentId}/download`);

  const canRender = useMemo(() => !!data, [data]);

  useEffect(() => {
    const generateVerificationQr = async () => {
      if (!data) return;
      const verifyUrl = `${window.location.origin}/finance/receipts/${paymentId}`;
      const qr = await QRCode.toDataURL(verifyUrl, {
        width: 180,
        margin: 1,
      });
      setVerificationQr(qr);
    };

    generateVerificationQr().catch(() => setVerificationQr(''));
  }, [data, paymentId]);

  const handleGenerate = async () => {
    setNotice(null);
    try {
      await generateReceipt({});
      await refetch();
      setNotice({ type: 'success', message: 'Receipt generated successfully' });
    } catch (err: any) {
      const message = Array.isArray(err?.message)
        ? err.message.join(', ')
        : err?.message || 'Failed to generate receipt';
      setNotice({ type: 'error', message });
    }
  };

  const handleDownload = async (copyType: 'COLLEGE' | 'STUDENT' | 'BOTH') => {
    if (!data) return;
    setNotice(null);

    try {
      window.print();
      await logDownload({
        receiptNo: data.receiptNo,
        copyType,
        metadata: JSON.stringify({ source: 'frontend-print' }),
      });
      await refetch();
      setNotice({
        type: 'success',
        message: `${copyType} copy printed and logged`,
      });
    } catch (err: any) {
      const message = Array.isArray(err?.message)
        ? err.message.join(', ')
        : err?.message || 'Failed to log receipt download';
      setNotice({ type: 'error', message });
    }
  };

  const saveElementAsPdf = async (elementId: string, fileName: string) => {
    const element = document.getElementById(elementId);
    if (!element) throw new Error('Receipt element not found');

    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const imgWidth = pageWidth - 10;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    const renderHeight = Math.min(imgHeight, pageHeight - 10);
    pdf.addImage(imgData, 'PNG', 5, 5, imgWidth, renderHeight);
    pdf.save(fileName);
  };

  const handleExportPdf = async (copyType: 'COLLEGE' | 'STUDENT' | 'BOTH') => {
    if (!data) return;
    setNotice(null);

    try {
      if (copyType === 'COLLEGE') {
        await saveElementAsPdf(
          'receipt-college-copy',
          `${data.receiptNo}-college-copy.pdf`,
        );
      } else if (copyType === 'STUDENT') {
        await saveElementAsPdf(
          'receipt-student-copy',
          `${data.receiptNo}-student-copy.pdf`,
        );
      } else {
        await saveElementAsPdf(
          'receipt-college-copy',
          `${data.receiptNo}-college-copy.pdf`,
        );
        await saveElementAsPdf(
          'receipt-student-copy',
          `${data.receiptNo}-student-copy.pdf`,
        );
      }

      await logDownload({
        receiptNo: data.receiptNo,
        copyType,
        metadata: JSON.stringify({ source: 'pdf-export' }),
      });

      await refetch();
      setNotice({
        type: 'success',
        message: `${copyType} PDF export completed and logged`,
      });
    } catch (err: any) {
      const message = Array.isArray(err?.message)
        ? err.message.join(', ')
        : err?.message || 'Failed to export PDF';
      setNotice({ type: 'error', message });
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-neutral-100 print:bg-white px-4 py-6">
        <style jsx global>{`
          @media print {
            @page {
              size: A4 portrait;
              margin: 0;
            }

            html,
            body {
              width: 210mm;
              height: auto;
              margin: 0 !important;
              padding: 0 !important;
              background: #fff !important;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }

            body * {
              visibility: hidden !important;
            }

            .receipt-print-root,
            .receipt-print-root * {
              visibility: visible !important;
            }

            .receipt-print-root {
              position: absolute;
              left: 0;
              top: 0;
              width: 210mm;
              margin: 0 !important;
              padding: 0 !important;
              background: #fff !important;
            }

            .no-print {
              display: none !important;
            }

            .receipt-a4 {
              width: 210mm !important;
              min-height: 297mm !important;
              margin: 0 !important;
              padding: 10mm !important;
              border: none !important;
              border-radius: 0 !important;
              box-shadow: none !important;
              break-after: page;
              page-break-after: always;
              page-break-inside: avoid;
            }

            .receipt-a4:last-child {
              break-after: auto;
              page-break-after: auto;
            }

            .receipt-copy {
              page-break-inside: avoid;
            }

            .erp-main,
            .erp-page-shell {
              margin: 0 !important;
              padding: 0 !important;
              min-height: auto !important;
            }
          }
        `}</style>

        <div className="max-w-5xl mx-auto">
          <div className="no-print mb-4 flex items-center justify-between gap-3 flex-wrap">
            <div>
              <h1 className="text-3xl font-bold text-neutral-900">
                Professional Fee Receipt
              </h1>
              <p className="text-neutral-600 mt-1">
                College Copy and Student Copy in single printable invoice layout
              </p>
            </div>
            <div className="flex gap-2 flex-wrap">
              {canGenerate ? (
                <Link href="/finance">
                  <Button variant="secondary">Back To Finance</Button>
                </Link>
              ) : (
                <Link href="/student/fees">
                  <Button variant="secondary">Back To My Fees</Button>
                </Link>
              )}
              {canGenerate ? (
                <Link href="/finance/receipts/settings">
                  <Button variant="secondary">Receipt Branding</Button>
                </Link>
              ) : null}
              {canGenerate ? (
                <Button onClick={handleGenerate} isLoading={generating}>
                  Generate Receipt
                </Button>
              ) : null}
              {canCollegeCopy ? (
                <Button
                  variant="secondary"
                  onClick={() => handleDownload('COLLEGE')}
                  isLoading={loggingDownload}
                >
                  Print College Copy
                </Button>
              ) : null}
              {canStudentCopy ? (
                <Button
                  variant="secondary"
                  onClick={() => handleDownload('STUDENT')}
                  isLoading={loggingDownload}
                >
                  Print Student Copy
                </Button>
              ) : null}
              {canBothCopies ? (
                <Button
                  onClick={() => handleDownload('BOTH')}
                  isLoading={loggingDownload}
                >
                  Print Both Copies
                </Button>
              ) : null}
              {canCollegeCopy ? (
                <Button
                  variant="secondary"
                  onClick={() => handleExportPdf('COLLEGE')}
                  isLoading={loggingDownload}
                >
                  PDF College Copy
                </Button>
              ) : null}
              {canStudentCopy ? (
                <Button
                  variant="secondary"
                  onClick={() => handleExportPdf('STUDENT')}
                  isLoading={loggingDownload}
                >
                  PDF Student Copy
                </Button>
              ) : null}
              {canBothCopies ? (
                <Button
                  onClick={() => handleExportPdf('BOTH')}
                  isLoading={loggingDownload}
                >
                  PDF Both Copies
                </Button>
              ) : null}
            </div>
          </div>

          {notice && (
            <div className="no-print mb-4">
              <Alert
                type={notice.type}
                message={notice.message}
                autoClose={false}
                onClose={() => setNotice(null)}
              />
            </div>
          )}

          {error && (
            <div className="no-print mb-4">
              <Alert type="error" message={error.message} autoClose={false} />
            </div>
          )}

          {loading || !canRender ? (
            <Card>
              <CardBody>
                <p className="text-neutral-600">Loading receipt...</p>
              </CardBody>
            </Card>
          ) : (
            <div className="space-y-6 receipt-print-root">
              {verificationQr && (
                <div className="no-print bg-white border border-neutral-200 rounded-lg p-4 flex items-center gap-4">
                  <Image
                    src={verificationQr}
                    alt="Verification QR"
                    width={80}
                    height={80}
                    unoptimized
                    className="w-20 h-20"
                  />
                  <div>
                    <p className="text-sm font-semibold text-neutral-900">
                      Verify Receipt
                    </p>
                    <p className="text-xs text-neutral-600">
                      Scan to open the online receipt verification view.
                    </p>
                  </div>
                </div>
              )}
              {canCollegeCopy ? (
                <ReceiptCopy title="COLLEGE COPY" data={data!} />
              ) : null}
              {canStudentCopy ? (
                <ReceiptCopy title="STUDENT COPY" data={data!} />
              ) : null}
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
