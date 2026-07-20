'use client';

import { Button } from '@/components/Button';
import { Modal } from '@/components/Modal';
import { EligibleScholarshipResult } from '../types';

interface ApplyDialogProps {
  scholarship: EligibleScholarshipResult | null;
  isOpen: boolean;
  isLoading: boolean;
  onClose: () => void;
  onApply: () => void;
}

export function ApplyDialog({
  scholarship,
  isOpen,
  isLoading,
  onClose,
  onApply,
}: ApplyDialogProps) {
  const data = scholarship?.scholarship;
  const requirements = data
    ? [
        data.requiresIncomeCertificate ? 'Income Certificate' : null,
        data.requiresCasteCertificate ? 'Caste Certificate' : null,
        data.requiresDomicile ? 'Domicile Certificate' : null,
        data.requiresAadhaar ? 'Aadhaar Card' : null,
      ].filter(Boolean)
    : [];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Apply for Scholarship"
      size="md"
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
          <Button type="button" isLoading={isLoading} onClick={onApply}>
            Apply
          </Button>
        </>
      }
    >
      {data ? (
        <div className="space-y-4 text-sm">
          <div>
            <p className="text-neutral-500">Scholarship Name</p>
            <p className="mt-1 font-semibold text-neutral-950">{data.name}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-neutral-500">Portal</p>
              <p className="mt-1 font-semibold text-neutral-950">
                {data.portal?.name || '-'}
              </p>
            </div>
            <div>
              <p className="text-neutral-500">Category</p>
              <p className="mt-1 font-semibold text-neutral-950">
                {data.eligibleCategory || 'All categories'}
              </p>
            </div>
          </div>
          <div>
            <p className="text-neutral-500">Requirements</p>
            <p className="mt-1 font-semibold text-neutral-950">
              {requirements.length
                ? requirements.join(', ')
                : 'No document requirements listed.'}
            </p>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
