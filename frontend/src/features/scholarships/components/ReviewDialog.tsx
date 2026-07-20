'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/Button';
import { Modal } from '@/components/Modal';
import { ScholarshipApplication, ScholarshipApplicationStatus } from '../types';
import {
  formatCurrency,
  formatDate,
  getOcrVerificationLabel,
  getStudentName,
} from '../utils';
import { StatusBadge } from './StatusBadge';

interface ReviewDialogProps {
  application: ScholarshipApplication | null;
  isOpen: boolean;
  isLoading: boolean;
  onClose: () => void;
  onReview: (
    status: Exclude<ScholarshipApplicationStatus, 'PENDING'>,
    remarks: string,
  ) => void;
}

export function ReviewDialog({
  application,
  isOpen,
  isLoading,
  onClose,
  onReview,
}: ReviewDialogProps) {
  const [remarks, setRemarks] = useState('');

  useEffect(() => {
    setRemarks(application?.remarks || '');
  }, [application?.id, application?.remarks]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Review Scholarship Application"
      size="lg"
      footer={
        <>
          <Button
            type="button"
            variant="secondary"
            disabled={isLoading}
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="danger"
            isLoading={isLoading}
            onClick={() => onReview('REJECTED', remarks)}
          >
            Reject
          </Button>
          <Button
            type="button"
            isLoading={isLoading}
            onClick={() => onReview('APPROVED', remarks)}
          >
            Approve
          </Button>
        </>
      }
    >
      {application ? (
        <div className="space-y-5">
          <div className="grid gap-4 text-sm sm:grid-cols-2">
            <Info label="Student" value={getStudentName(application)} />
            <Info
              label="Registration Number"
              value={application.student?.registrationNo || '-'}
            />
            <Info
              label="Scholarship"
              value={application.scholarship?.name || '-'}
            />
            <Info
              label="Category"
              value={
                application.student?.category ||
                application.scholarship?.eligibleCategory ||
                '-'
              }
            />
            <Info
              label="Income"
              value={formatCurrency(application.student?.annualFamilyIncome)}
            />
            <Info
              label="Portal"
              value={application.scholarship?.portal?.name || '-'}
            />
            <Info
              label="Application Date"
              value={formatDate(application.appliedAt)}
            />
            <div>
              <p className="text-neutral-500">Current Status</p>
              <div className="mt-1">
                <StatusBadge status={application.status} />
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4 text-sm">
            <p className="text-neutral-500">OCR Verification Status</p>
            <p className="mt-1 font-semibold text-neutral-950">
              {getOcrVerificationLabel(application)}
            </p>
          </div>

          <label className="block text-sm font-medium text-neutral-700">
            Remarks
            <textarea
              value={remarks}
              onChange={(event) => setRemarks(event.target.value)}
              rows={4}
              className="mt-2 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              placeholder="Add review remarks"
            />
          </label>
        </div>
      ) : null}
    </Modal>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-neutral-500">{label}</p>
      <p className="mt-1 font-semibold text-neutral-950">{value}</p>
    </div>
  );
}
