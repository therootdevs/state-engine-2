'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useApi, useMutation } from '@/hooks/useApi';
import apiClient from '@/lib/api';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { Button } from '@/components/Button';
import { Input, Select } from '@/components/Input';
import { Alert } from '@/components/Alert';

interface LmsMaterial {
  id: string;
  title?: string;
  subjectCode?: string;
  fileUrl?: string;
  fileName?: string;
}

interface InventoryItem {
  id: string;
  name?: string;
  sku?: string;
  category?: string;
  unit?: string;
  quantityOnHand?: number;
}

interface InventoryLog {
  id: string;
  action: string;
  quantityChange: number;
  note?: string;
}

interface MentorAssignment {
  id: string;
  studentId?: string;
  mentorEmployeeId?: string;
  notes?: string;
}

interface TnpJobPosting {
  id: string;
  title?: string;
  companyName?: string;
  location?: string;
  packageLpa?: number;
}

interface TnpApplication {
  id: string;
  jobPostingId?: string;
  studentId?: string;
  status?: string;
}

interface HostelRoom {
  id: string;
  roomNumber?: string;
  capacity?: number;
  occupiedCount?: number;
}

interface HostelBlock {
  id: string;
  name?: string;
  rooms?: HostelRoom[];
}

interface HostelAllocation {
  id: string;
  studentId?: string;
  roomId?: string;
}

interface CertificateRequest {
  id: string;
  studentId?: string;
  purpose?: string;
  status?: string;
}

interface IdCardRecord {
  id?: string;
  barcodeValue?: string;
  cardData?: {
    header?: string;
    photoUrl?: string;
    studentName?: string;
    registrationNo?: string;
    address?: string;
    colors?: {
      primary?: string;
      secondary?: string;
    };
    academic?: {
      studyYear?: string;
      class?: string;
      department?: string;
      branch?: string;
    };
    contact?: {
      email?: string;
      phone?: string;
    };
  };
}

interface IdCardTemplate {
  id?: string;
  name: string;
  headerTitle: string;
}

export default function CampusServicesPage() {
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [generatedCard, setGeneratedCard] = useState<IdCardRecord | null>(null);

  const [feedbackForm, setFeedbackForm] = useState({
    title: '',
    description: '',
    feedbackType: 'INSTITUTION',
  });
  const [materialForm, setMaterialForm] = useState({
    title: '',
    subjectCode: '',
    fileUrl: '',
    fileName: '',
  });
  const [inventoryForm, setInventoryForm] = useState({
    name: '',
    sku: '',
    category: '',
    unit: 'PCS',
    quantityOnHand: '0',
  });
  const [inventoryLogForm, setInventoryLogForm] = useState({
    itemId: '',
    action: 'ADJUSTMENT',
    quantityChange: '0',
    note: '',
  });
  const [mentorForm, setMentorForm] = useState({
    studentId: '',
    mentorEmployeeId: '',
    notes: '',
  });
  const [jobForm, setJobForm] = useState({
    title: '',
    companyName: '',
    location: '',
    packageLpa: '',
  });
  const [hostelBlockForm, setHostelBlockForm] = useState({
    name: '',
    genderType: 'MIXED',
    totalRooms: '0',
  });
  const [hostelRoomForm, setHostelRoomForm] = useState({
    blockId: '',
    roomNumber: '',
    capacity: '1',
  });
  const [hostelAllocationForm, setHostelAllocationForm] = useState({
    studentId: '',
    roomId: '',
  });
  const [certForm, setCertForm] = useState({ studentId: '', purpose: '' });
  const [otpForm, setOtpForm] = useState({ requestId: '', otpCode: '' });
  const [idCardForm, setIdCardForm] = useState({
    studentId: '',
    templateName: 'Default',
    headerTitle: 'College ID Card',
  });

  const { data: feedbackForms, refetch: refetchFeedbackForms } = useApi<any[]>(
    '/campus/feedback/forms',
  );
  const { data: lmsMaterials, refetch: refetchMaterials } = useApi<
    LmsMaterial[]
  >('/campus/lms/materials');
  const { data: inventoryItems, refetch: refetchInventory } = useApi<
    InventoryItem[]
  >('/campus/inventory/items');
  const { data: mentorAssignments, refetch: refetchMentors } = useApi<
    MentorAssignment[]
  >('/campus/mentoring/assignments');
  const { data: tnpJobs, refetch: refetchJobs } =
    useApi<TnpJobPosting[]>('/campus/tnp/jobs');
  const { data: tnpApps } = useApi<TnpApplication[]>(
    '/campus/tnp/applications',
  );
  const { data: hostelBlocks, refetch: refetchHostelBlocks } = useApi<
    HostelBlock[]
  >('/campus/hostel/blocks');
  const { data: hostelAllocations, refetch: refetchHostelAllocations } = useApi<
    HostelAllocation[]
  >('/campus/hostel/allocations');
  const { data: certRequests, refetch: refetchCerts } = useApi<
    CertificateRequest[]
  >('/campus/certificates/requests');

  const { mutate: createFeedbackForm, loading: creatingFeedback } = useMutation<
    any,
    any
  >('post', '/campus/feedback/forms');
  const { mutate: createMaterial, loading: creatingMaterial } = useMutation<
    any,
    any
  >('post', '/campus/lms/materials');
  const { mutate: createInventoryItem, loading: creatingInventory } =
    useMutation<any, any>('post', '/campus/inventory/items');
  const { mutate: assignMentor, loading: creatingMentor } = useMutation<
    any,
    any
  >('post', '/campus/mentoring/assignments');
  const { mutate: createJob, loading: creatingJob } = useMutation<any, any>(
    'post',
    '/campus/tnp/jobs',
  );
  const { mutate: createHostelBlock, loading: creatingBlock } = useMutation<
    any,
    any
  >('post', '/campus/hostel/blocks');
  const { mutate: createHostelRoom, loading: creatingRoom } = useMutation<
    any,
    any
  >('post', '/campus/hostel/rooms');
  const { mutate: allocateHostel, loading: allocatingHostel } = useMutation<
    any,
    any
  >('post', '/campus/hostel/allocations');
  const { mutate: createCertReq, loading: creatingCert } = useMutation<
    any,
    any
  >('post', '/campus/certificates/requests');
  const { mutate: createTemplate, loading: creatingTemplate } = useMutation<
    IdCardTemplate,
    IdCardTemplate
  >('post', '/campus/id-cards/templates');
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [generatingIdCard, setGeneratingIdCard] = useState(false);
  const [loggingInventory, setLoggingInventory] = useState(false);

  const safeArray = <T,>(
    value: T[] | { data?: T[] } | null | undefined,
  ): T[] => (Array.isArray(value) ? value : value?.data || []);

  const hostels = safeArray<HostelBlock>(hostelBlocks);
  const rooms = useMemo(() => hostels.flatMap((b) => b.rooms || []), [hostels]);

  const showSuccess = (message: string) =>
    setFeedback({ type: 'success', message });
  const showError = (message: string) =>
    setFeedback({ type: 'error', message });

  const createFeedback = async () => {
    try {
      await createFeedbackForm({ ...feedbackForm });
      setFeedbackForm({
        title: '',
        description: '',
        feedbackType: 'INSTITUTION',
      });
      await refetchFeedbackForms();
      showSuccess('Feedback form created');
    } catch (e: any) {
      showError(e?.message || 'Failed to create feedback form');
    }
  };

  const uploadMaterial = async () => {
    try {
      await createMaterial({
        title: materialForm.title,
        subjectCode: materialForm.subjectCode || undefined,
        fileUrl: materialForm.fileUrl,
        fileName: materialForm.fileName,
        materialType: 'NOTE',
      });
      setMaterialForm({
        title: '',
        subjectCode: '',
        fileUrl: '',
        fileName: '',
      });
      await refetchMaterials();
      showSuccess('LMS material uploaded');
    } catch (e: any) {
      showError(e?.message || 'Failed to upload material');
    }
  };

  const createInventory = async () => {
    try {
      await createInventoryItem({
        ...inventoryForm,
        quantityOnHand: Number(inventoryForm.quantityOnHand || 0),
      });
      setInventoryForm({
        name: '',
        sku: '',
        category: '',
        unit: 'PCS',
        quantityOnHand: '0',
      });
      await refetchInventory();
      showSuccess('Inventory item added');
    } catch (e: any) {
      showError(e?.message || 'Failed to add inventory item');
    }
  };

  const addInventoryLog = async () => {
    if (!inventoryLogForm.itemId) {
      showError('Select an inventory item to log movement');
      return;
    }

    try {
      setLoggingInventory(true);
      const payload: Omit<InventoryLog, 'id'> = {
        action: inventoryLogForm.action,
        quantityChange: Number(inventoryLogForm.quantityChange || 0),
        note: inventoryLogForm.note || undefined,
      };
      await apiClient.post(
        `/campus/inventory/items/${inventoryLogForm.itemId}/logs`,
        payload,
      );
      setInventoryLogForm({
        itemId: '',
        action: 'ADJUSTMENT',
        quantityChange: '0',
        note: '',
      });
      showSuccess('Inventory log entry created');
    } catch (e: any) {
      showError(e?.message || 'Failed to add inventory log');
    } finally {
      setLoggingInventory(false);
    }
  };

  const createMentorAssignment = async () => {
    try {
      await assignMentor({ ...mentorForm });
      setMentorForm({ studentId: '', mentorEmployeeId: '', notes: '' });
      await refetchMentors();
      showSuccess('Mentor assigned');
    } catch (e: any) {
      showError(e?.message || 'Failed to assign mentor');
    }
  };

  const postJob = async () => {
    try {
      await createJob({
        ...jobForm,
        packageLpa: jobForm.packageLpa ? Number(jobForm.packageLpa) : undefined,
      });
      setJobForm({ title: '', companyName: '', location: '', packageLpa: '' });
      await refetchJobs();
      showSuccess('TNP job posted');
    } catch (e: any) {
      showError(e?.message || 'Failed to post job');
    }
  };

  const createBlock = async () => {
    try {
      await createHostelBlock({
        ...hostelBlockForm,
        totalRooms: Number(hostelBlockForm.totalRooms || 0),
      });
      setHostelBlockForm({ name: '', genderType: 'MIXED', totalRooms: '0' });
      await refetchHostelBlocks();
      showSuccess('Hostel block created');
    } catch (e: any) {
      showError(e?.message || 'Failed to create hostel block');
    }
  };

  const createRoom = async () => {
    try {
      await createHostelRoom({
        blockId: hostelRoomForm.blockId,
        roomNumber: hostelRoomForm.roomNumber,
        capacity: Number(hostelRoomForm.capacity || 1),
      });
      setHostelRoomForm({ blockId: '', roomNumber: '', capacity: '1' });
      await refetchHostelBlocks();
      showSuccess('Hostel room created');
    } catch (e: any) {
      showError(e?.message || 'Failed to create hostel room');
    }
  };

  const allocateRoom = async () => {
    try {
      await allocateHostel({ ...hostelAllocationForm });
      setHostelAllocationForm({ studentId: '', roomId: '' });
      await refetchHostelAllocations();
      showSuccess('Hostel room allocated');
    } catch (e: any) {
      showError(e?.message || 'Failed to allocate room');
    }
  };

  const createCertificate = async () => {
    try {
      await createCertReq({
        studentId: certForm.studentId,
        purpose: certForm.purpose,
        certificateType: 'BONAFIDE',
      });
      setCertForm({ studentId: '', purpose: '' });
      await refetchCerts();
      showSuccess('Certificate request created. Send OTP next.');
    } catch (e: any) {
      showError(e?.message || 'Failed to create certificate request');
    }
  };

  const sendRequestOtp = async () => {
    try {
      setSendingOtp(true);
      await apiClient.post(
        `/campus/certificates/requests/${otpForm.requestId}/send-otp`,
      );
      showSuccess('OTP generated and sent');
    } catch (e: any) {
      showError(e?.message || 'Failed to send OTP');
    } finally {
      setSendingOtp(false);
    }
  };

  const verifyRequestOtp = async () => {
    try {
      setVerifyingOtp(true);
      await apiClient.post(
        `/campus/certificates/requests/${otpForm.requestId}/verify-otp`,
        {
          otpCode: otpForm.otpCode,
        },
      );
      await refetchCerts();
      showSuccess('OTP verified and request submitted');
    } catch (e: any) {
      showError(e?.message || 'Failed to verify OTP');
    } finally {
      setVerifyingOtp(false);
    }
  };

  const createIdTemplateAndCard = async () => {
    try {
      await createTemplate({
        name: idCardForm.templateName,
        headerTitle: idCardForm.headerTitle,
      });
      setGeneratingIdCard(true);
      await apiClient.post(`/campus/id-cards/generate/${idCardForm.studentId}`);
      const cardResponse = await apiClient.get(
        `/campus/id-cards/${idCardForm.studentId}`,
      );
      setGeneratedCard(cardResponse.data?.data || cardResponse.data || null);
      showSuccess('ID card generated successfully');
    } catch (e: any) {
      showError(e?.message || 'Failed to generate ID card');
    } finally {
      setGeneratingIdCard(false);
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-neutral-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          <div>
            <h1 className="text-4xl font-bold text-neutral-900">
              Campus Extended ERP
            </h1>
            <p className="text-neutral-600 mt-2">
              Feedback, LMS, Inventory, Mentoring, TNP, Hostel, Certificate, and
              ID card operations.
            </p>
          </div>

          {feedback && (
            <Alert
              type={feedback.type}
              message={feedback.message}
              autoClose={false}
              onClose={() => setFeedback(null)}
            />
          )}

          <Card>
            <CardHeader
              title="Online Feedback"
              subtitle="Student feedback collection for appraisal and accreditation"
            />
            <CardBody>
              <div className="grid md:grid-cols-4 gap-3">
                <Input
                  placeholder="Form Title"
                  value={feedbackForm.title}
                  onChange={(e) =>
                    setFeedbackForm((f) => ({ ...f, title: e.target.value }))
                  }
                />
                <Input
                  placeholder="Description"
                  value={feedbackForm.description}
                  onChange={(e) =>
                    setFeedbackForm((f) => ({
                      ...f,
                      description: e.target.value,
                    }))
                  }
                />
                <Select
                  value={feedbackForm.feedbackType}
                  onChange={(e) =>
                    setFeedbackForm((f) => ({
                      ...f,
                      feedbackType: e.target.value,
                    }))
                  }
                  options={[
                    { value: 'INSTITUTION', label: 'INSTITUTION' },
                    { value: 'COURSE', label: 'COURSE' },
                    { value: 'FACULTY', label: 'FACULTY' },
                  ]}
                />
                <Button isLoading={creatingFeedback} onClick={createFeedback}>
                  Create Form
                </Button>
              </div>
              <div className="mt-3 text-sm text-neutral-700">
                Total forms: {safeArray(feedbackForms).length}
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="LMS Material Upload"
              subtitle="Upload notes, handbook, and subject files"
            />
            <CardBody>
              <div className="grid md:grid-cols-5 gap-3">
                <Input
                  placeholder="Title"
                  value={materialForm.title}
                  onChange={(e) =>
                    setMaterialForm((f) => ({ ...f, title: e.target.value }))
                  }
                />
                <Input
                  placeholder="Subject Code"
                  value={materialForm.subjectCode}
                  onChange={(e) =>
                    setMaterialForm((f) => ({
                      ...f,
                      subjectCode: e.target.value,
                    }))
                  }
                />
                <Input
                  placeholder="File URL"
                  value={materialForm.fileUrl}
                  onChange={(e) =>
                    setMaterialForm((f) => ({ ...f, fileUrl: e.target.value }))
                  }
                />
                <Input
                  placeholder="File Name"
                  value={materialForm.fileName}
                  onChange={(e) =>
                    setMaterialForm((f) => ({ ...f, fileName: e.target.value }))
                  }
                />
                <Button isLoading={creatingMaterial} onClick={uploadMaterial}>
                  Upload
                </Button>
              </div>
              <div className="mt-3 text-sm text-neutral-700">
                Materials: {safeArray(lmsMaterials).length}
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Inventory"
              subtitle="Track campus inventory and stock state"
            />
            <CardBody>
              <div className="grid md:grid-cols-6 gap-3">
                <Input
                  placeholder="Name"
                  value={inventoryForm.name}
                  onChange={(e) =>
                    setInventoryForm((f) => ({ ...f, name: e.target.value }))
                  }
                />
                <Input
                  placeholder="SKU"
                  value={inventoryForm.sku}
                  onChange={(e) =>
                    setInventoryForm((f) => ({ ...f, sku: e.target.value }))
                  }
                />
                <Input
                  placeholder="Category"
                  value={inventoryForm.category}
                  onChange={(e) =>
                    setInventoryForm((f) => ({
                      ...f,
                      category: e.target.value,
                    }))
                  }
                />
                <Input
                  placeholder="Unit"
                  value={inventoryForm.unit}
                  onChange={(e) =>
                    setInventoryForm((f) => ({ ...f, unit: e.target.value }))
                  }
                />
                <Input
                  placeholder="Qty"
                  value={inventoryForm.quantityOnHand}
                  onChange={(e) =>
                    setInventoryForm((f) => ({
                      ...f,
                      quantityOnHand: e.target.value,
                    }))
                  }
                />
                <Button isLoading={creatingInventory} onClick={createInventory}>
                  Add Item
                </Button>
              </div>
              <div className="mt-3 text-sm text-neutral-700">
                Items: {safeArray(inventoryItems).length}
              </div>

              <div className="mt-4 grid md:grid-cols-5 gap-3">
                <Select
                  value={inventoryLogForm.itemId}
                  onChange={(e) =>
                    setInventoryLogForm((f) => ({
                      ...f,
                      itemId: e.target.value,
                    }))
                  }
                  options={[
                    { value: '', label: 'Select Item' },
                    ...safeArray(inventoryItems).map((item) => ({
                      value: item.id,
                      label: `${item.name || item.sku || item.id}`,
                    })),
                  ]}
                />
                <Input
                  placeholder="Action"
                  value={inventoryLogForm.action}
                  onChange={(e) =>
                    setInventoryLogForm((f) => ({
                      ...f,
                      action: e.target.value,
                    }))
                  }
                />
                <Input
                  placeholder="Qty Change"
                  value={inventoryLogForm.quantityChange}
                  onChange={(e) =>
                    setInventoryLogForm((f) => ({
                      ...f,
                      quantityChange: e.target.value,
                    }))
                  }
                />
                <Input
                  placeholder="Note"
                  value={inventoryLogForm.note}
                  onChange={(e) =>
                    setInventoryLogForm((f) => ({ ...f, note: e.target.value }))
                  }
                />
                <Button isLoading={loggingInventory} onClick={addInventoryLog}>
                  Add Inventory Log
                </Button>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Mentoring"
              subtitle="Assign mentors to students"
            />
            <CardBody>
              <div className="grid md:grid-cols-4 gap-3">
                <Input
                  placeholder="Student ID"
                  value={mentorForm.studentId}
                  onChange={(e) =>
                    setMentorForm((f) => ({ ...f, studentId: e.target.value }))
                  }
                />
                <Input
                  placeholder="Mentor Employee ID"
                  value={mentorForm.mentorEmployeeId}
                  onChange={(e) =>
                    setMentorForm((f) => ({
                      ...f,
                      mentorEmployeeId: e.target.value,
                    }))
                  }
                />
                <Input
                  placeholder="Notes"
                  value={mentorForm.notes}
                  onChange={(e) =>
                    setMentorForm((f) => ({ ...f, notes: e.target.value }))
                  }
                />
                <Button
                  isLoading={creatingMentor}
                  onClick={createMentorAssignment}
                >
                  Assign
                </Button>
              </div>
              <div className="mt-3 text-sm text-neutral-700">
                Active assignments: {safeArray(mentorAssignments).length}
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Training & Placement Cell"
              subtitle="Post opportunities and process student applications"
            />
            <CardBody>
              <div className="grid md:grid-cols-5 gap-3">
                <Input
                  placeholder="Job Title"
                  value={jobForm.title}
                  onChange={(e) =>
                    setJobForm((f) => ({ ...f, title: e.target.value }))
                  }
                />
                <Input
                  placeholder="Company"
                  value={jobForm.companyName}
                  onChange={(e) =>
                    setJobForm((f) => ({ ...f, companyName: e.target.value }))
                  }
                />
                <Input
                  placeholder="Location"
                  value={jobForm.location}
                  onChange={(e) =>
                    setJobForm((f) => ({ ...f, location: e.target.value }))
                  }
                />
                <Input
                  placeholder="Package LPA"
                  value={jobForm.packageLpa}
                  onChange={(e) =>
                    setJobForm((f) => ({ ...f, packageLpa: e.target.value }))
                  }
                />
                <Button isLoading={creatingJob} onClick={postJob}>
                  Post Job
                </Button>
              </div>
              <div className="mt-3 text-sm text-neutral-700">
                Jobs: {safeArray(tnpJobs).length} | Applications:{' '}
                {safeArray(tnpApps).length}
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Hostel Management"
              subtitle="Blocks, rooms, and allocations"
            />
            <CardBody>
              <div className="grid md:grid-cols-4 gap-3">
                <Input
                  placeholder="Block Name"
                  value={hostelBlockForm.name}
                  onChange={(e) =>
                    setHostelBlockForm((f) => ({ ...f, name: e.target.value }))
                  }
                />
                <Input
                  placeholder="Gender Type"
                  value={hostelBlockForm.genderType}
                  onChange={(e) =>
                    setHostelBlockForm((f) => ({
                      ...f,
                      genderType: e.target.value,
                    }))
                  }
                />
                <Input
                  placeholder="Total Rooms"
                  value={hostelBlockForm.totalRooms}
                  onChange={(e) =>
                    setHostelBlockForm((f) => ({
                      ...f,
                      totalRooms: e.target.value,
                    }))
                  }
                />
                <Button isLoading={creatingBlock} onClick={createBlock}>
                  Create Block
                </Button>
              </div>
              <div className="grid md:grid-cols-4 gap-3 mt-3">
                <Select
                  value={hostelRoomForm.blockId}
                  onChange={(e) =>
                    setHostelRoomForm((f) => ({
                      ...f,
                      blockId: e.target.value,
                    }))
                  }
                  options={[
                    { value: '', label: 'Select Block' },
                    ...hostels.map((b) => ({
                      value: b.id,
                      label: b.name || b.id,
                    })),
                  ]}
                />
                <Input
                  placeholder="Room Number"
                  value={hostelRoomForm.roomNumber}
                  onChange={(e) =>
                    setHostelRoomForm((f) => ({
                      ...f,
                      roomNumber: e.target.value,
                    }))
                  }
                />
                <Input
                  placeholder="Capacity"
                  value={hostelRoomForm.capacity}
                  onChange={(e) =>
                    setHostelRoomForm((f) => ({
                      ...f,
                      capacity: e.target.value,
                    }))
                  }
                />
                <Button isLoading={creatingRoom} onClick={createRoom}>
                  Create Room
                </Button>
              </div>
              <div className="grid md:grid-cols-3 gap-3 mt-3">
                <Input
                  placeholder="Student ID"
                  value={hostelAllocationForm.studentId}
                  onChange={(e) =>
                    setHostelAllocationForm((f) => ({
                      ...f,
                      studentId: e.target.value,
                    }))
                  }
                />
                <Select
                  value={hostelAllocationForm.roomId}
                  onChange={(e) =>
                    setHostelAllocationForm((f) => ({
                      ...f,
                      roomId: e.target.value,
                    }))
                  }
                  options={[
                    { value: '', label: 'Select Room' },
                    ...rooms.map((r) => ({
                      value: r.id,
                      label: `${r.roomNumber || r.id} (${r.occupiedCount ?? 0}/${r.capacity ?? 0})`,
                    })),
                  ]}
                />
                <Button isLoading={allocatingHostel} onClick={allocateRoom}>
                  Allocate Room
                </Button>
              </div>
              <div className="mt-3 text-sm text-neutral-700">
                Active allocations: {safeArray(hostelAllocations).length}
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Certificate Requests"
              subtitle="Bonafide request with OTP and admin flow"
            />
            <CardBody>
              <div className="grid md:grid-cols-3 gap-3">
                <Input
                  placeholder="Student ID"
                  value={certForm.studentId}
                  onChange={(e) =>
                    setCertForm((f) => ({ ...f, studentId: e.target.value }))
                  }
                />
                <Input
                  placeholder="Purpose"
                  value={certForm.purpose}
                  onChange={(e) =>
                    setCertForm((f) => ({ ...f, purpose: e.target.value }))
                  }
                />
                <Button isLoading={creatingCert} onClick={createCertificate}>
                  Create Request
                </Button>
              </div>
              <div className="grid md:grid-cols-3 gap-3 mt-3">
                <Input
                  placeholder="Request ID"
                  value={otpForm.requestId}
                  onChange={(e) =>
                    setOtpForm((f) => ({ ...f, requestId: e.target.value }))
                  }
                />
                <Input
                  placeholder="OTP"
                  value={otpForm.otpCode}
                  onChange={(e) =>
                    setOtpForm((f) => ({ ...f, otpCode: e.target.value }))
                  }
                />
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    isLoading={sendingOtp}
                    onClick={sendRequestOtp}
                  >
                    Send OTP
                  </Button>
                  <Button isLoading={verifyingOtp} onClick={verifyRequestOtp}>
                    Verify OTP
                  </Button>
                </div>
              </div>
              <div className="mt-3 text-sm text-neutral-700">
                Requests: {safeArray(certRequests).length}
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="ID Card Generator"
              subtitle="Generate student cards from profile data with barcode payload"
            />
            <CardBody>
              <div className="grid md:grid-cols-4 gap-3">
                <Input
                  placeholder="Student ID"
                  value={idCardForm.studentId}
                  onChange={(e) =>
                    setIdCardForm((f) => ({ ...f, studentId: e.target.value }))
                  }
                />
                <Input
                  placeholder="Template Name"
                  value={idCardForm.templateName}
                  onChange={(e) =>
                    setIdCardForm((f) => ({
                      ...f,
                      templateName: e.target.value,
                    }))
                  }
                />
                <Input
                  placeholder="Header Title"
                  value={idCardForm.headerTitle}
                  onChange={(e) =>
                    setIdCardForm((f) => ({
                      ...f,
                      headerTitle: e.target.value,
                    }))
                  }
                />
                <Button
                  isLoading={creatingTemplate || generatingIdCard}
                  onClick={createIdTemplateAndCard}
                >
                  Generate ID Card
                </Button>
              </div>
              <div className="mt-3 text-sm text-neutral-700">
                Includes barcode value, photo, contact, and academic details
                from profile.
              </div>

              {generatedCard?.cardData && (
                <div className="mt-6">
                  <p className="text-sm font-semibold text-neutral-800 mb-3">
                    Generated ID Card Preview
                  </p>
                  <div
                    className="w-full max-w-xl rounded-2xl overflow-hidden shadow-soft-lg border"
                    style={{
                      borderColor:
                        generatedCard.cardData?.colors?.secondary || '#0F172A',
                    }}
                  >
                    <div
                      className="px-5 py-4 text-white"
                      style={{
                        background: `linear-gradient(135deg, ${generatedCard.cardData?.colors?.primary || '#1D4ED8'} 0%, ${generatedCard.cardData?.colors?.secondary || '#0F172A'} 100%)`,
                      }}
                    >
                      <p className="text-sm tracking-wide">
                        {generatedCard.cardData.header}
                      </p>
                      <p className="text-xs opacity-90">
                        Official Student Identity Card
                      </p>
                    </div>
                    <div className="p-5 bg-white grid grid-cols-3 gap-4">
                      <div className="col-span-1">
                        <div className="w-24 h-28 rounded-xl bg-neutral-100 border border-neutral-200 flex items-center justify-center text-xs text-neutral-500">
                          {generatedCard.cardData.photoUrl ? (
                            <Image
                              src={generatedCard.cardData.photoUrl}
                              alt="Student"
                              width={96}
                              height={112}
                              unoptimized
                              className="w-full h-full object-cover rounded-xl"
                            />
                          ) : (
                            'PHOTO'
                          )}
                        </div>
                      </div>
                      <div className="col-span-2 space-y-1 text-sm text-neutral-800">
                        <p className="font-bold text-base">
                          {generatedCard.cardData.studentName}
                        </p>
                        <p>Reg No: {generatedCard.cardData.registrationNo}</p>
                        <p>
                          Year: {generatedCard.cardData.academic?.studyYear}
                        </p>
                        <p>Class: {generatedCard.cardData.academic?.class}</p>
                        <p>
                          Department:{' '}
                          {generatedCard.cardData.academic?.department || '-'}
                        </p>
                        <p>
                          Branch:{' '}
                          {generatedCard.cardData.academic?.branch || '-'}
                        </p>
                        <p>
                          Email: {generatedCard.cardData.contact?.email || '-'}
                        </p>
                        <p>
                          Phone: {generatedCard.cardData.contact?.phone || '-'}
                        </p>
                      </div>
                    </div>
                    <div className="px-5 py-3 bg-neutral-100 border-t border-neutral-200">
                      <p className="text-[11px] text-neutral-500">
                        Address: {generatedCard.cardData.address || 'N/A'}
                      </p>
                      <p className="text-[11px] mt-1 font-mono tracking-widest">
                        |||| {generatedCard.barcodeValue} ||||
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    </ProtectedRoute>
  );
}
