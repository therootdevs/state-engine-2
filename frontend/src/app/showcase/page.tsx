'use client';

import React, { useState } from 'react';
import {
  Button,
  Card,
  CardHeader,
  CardBody,
  CardFooter,
  Input,
  Select,
  Table,
  Modal,
  ConfirmDialog,
  Badge,
  SkeletonCard,
  Alert,
} from '@/components';
import {
  Mail,
  Lock,
  Users,
  DollarSign,
  TrendingUp,
  Trash2,
} from 'lucide-react';

/**
 * Component Showcase
 *
 * This page demonstrates all available components in the design system.
 * Not for production use - reference only.
 */

interface DemoStudent {
  id: string;
  name: string;
  email: string;
  status: 'active' | 'pending' | 'inactive';
  amount: number;
}

const DEMO_STUDENTS: DemoStudent[] = [
  {
    id: '1',
    name: 'John Doe',
    email: 'john@example.com',
    status: 'active',
    amount: 5000,
  },
  {
    id: '2',
    name: 'Jane Smith',
    email: 'jane@example.com',
    status: 'pending',
    amount: 3000,
  },
  {
    id: '3',
    name: 'Mike Johnson',
    email: 'mike@example.com',
    status: 'inactive',
    amount: 7000,
  },
];

const DEPARTMENTS = [
  { value: 'cs', label: 'Computer Science' },
  { value: 'ec', label: 'Electronics' },
  { value: 'me', label: 'Mechanical' },
];

export default function ComponentShowcase() {
  // Modal states
  const [showBasicModal, setShowBasicModal] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [showFormModal, setShowFormModal] = useState(false);

  // Form states
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    department: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [deleteMsg, setDeleteMsg] = useState('');

  // Table sort state
  const [sortBy, setSortBy] = useState<keyof DemoStudent | undefined>(
    undefined,
  );
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Loading state
  const [isLoading, setIsLoading] = useState(false);

  const handleSort = (key: keyof DemoStudent) => {
    if (sortBy === key) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(key);
      setSortOrder('asc');
    }
  };

  const handleFormSubmit = async () => {
    setIsSubmitting(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setSuccessMsg('Form submitted successfully!');
    setIsSubmitting(false);
    setTimeout(() => {
      setShowFormModal(false);
      setSuccessMsg('');
      setFormData({ name: '', email: '', department: '' });
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-neutral-50 p-8">
      <div className="max-w-7xl mx-auto space-y-12">
        {deleteMsg && (
          <Alert
            type="success"
            title="Deleted"
            message={deleteMsg}
            autoClose={false}
            onClose={() => setDeleteMsg('')}
          />
        )}

        {/* Header */}
        <div>
          <h1 className="text-4xl font-bold text-neutral-900">
            Component Showcase
          </h1>
          <p className="text-neutral-600 mt-2">
            All reusable components from the Education ERP design system
          </p>
        </div>

        {/* Buttons Section */}
        <section>
          <h2 className="text-2xl font-bold mb-6 text-neutral-900">Buttons</h2>
          <Card>
            <CardBody>
              <div className="space-y-6">
                {/* Primary Buttons */}
                <div>
                  <p className="text-sm font-semibold text-neutral-700 mb-3">
                    Primary
                  </p>
                  <div className="flex gap-3 flex-wrap">
                    <Button>Default</Button>
                    <Button size="sm">Small</Button>
                    <Button size="lg">Large</Button>
                    <Button disabled>Disabled</Button>
                    <Button isLoading>Loading</Button>
                  </div>
                </div>

                {/* Secondary Buttons */}
                <div>
                  <p className="text-sm font-semibold text-neutral-700 mb-3">
                    Secondary
                  </p>
                  <div className="flex gap-3 flex-wrap">
                    <Button variant="secondary">Secondary</Button>
                    <Button variant="secondary" size="sm">
                      Small
                    </Button>
                    <Button variant="secondary" disabled>
                      Disabled
                    </Button>
                  </div>
                </div>

                {/* Danger Buttons */}
                <div>
                  <p className="text-sm font-semibold text-neutral-700 mb-3">
                    Danger
                  </p>
                  <div className="flex gap-3 flex-wrap">
                    <Button variant="danger">Delete</Button>
                    <Button variant="danger" size="sm">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* Ghost Buttons */}
                <div>
                  <p className="text-sm font-semibold text-neutral-700 mb-3">
                    Ghost
                  </p>
                  <div className="flex gap-3 flex-wrap">
                    <Button variant="ghost">Ghost</Button>
                    <Button variant="ghost" size="sm">
                      Small
                    </Button>
                  </div>
                </div>
              </div>
            </CardBody>
          </Card>
        </section>

        {/* Cards Section */}
        <section>
          <h2 className="text-2xl font-bold mb-6 text-neutral-900">Cards</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Basic Card */}
            <Card hoverable>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-neutral-600">Total Students</p>
                  <p className="text-3xl font-bold mt-2">1,248</p>
                  <p className="text-sm text-success mt-2">
                    +12% from last month
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-blue-100">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </Card>

            {/* Revenue Card */}
            <Card hoverable>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-neutral-600">Total Revenue</p>
                  <p className="text-3xl font-bold mt-2">₹45.2L</p>
                  <p className="text-sm text-success mt-2">
                    +5% from last month
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-green-100">
                  <DollarSign className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </Card>

            {/* Growth Card */}
            <Card hoverable>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-neutral-600">Growth Rate</p>
                  <p className="text-3xl font-bold mt-2">23%</p>
                  <p className="text-sm text-warning mt-2">On track for Q2</p>
                </div>
                <div className="p-3 rounded-lg bg-amber-100">
                  <TrendingUp className="w-6 h-6 text-amber-600" />
                </div>
              </div>
            </Card>
          </div>

          {/* Card with Header/Body/Footer */}
          <div className="mt-6">
            <Card>
              <CardHeader
                title="Fee Payment"
                subtitle="January 2026"
                action={
                  <Button variant="ghost" size="sm">
                    Edit
                  </Button>
                }
              />
              <CardBody>
                <p className="text-neutral-700 mb-4">
                  Total pending fees: <strong>₹5,00,000</strong>
                </p>
                <div className="bg-neutral-50 rounded-lg p-4">
                  <p className="text-sm text-neutral-600">
                    Due Date: 31st January 2026
                  </p>
                </div>
              </CardBody>
              <CardFooter align="between">
                <Button variant="secondary">Cancel</Button>
                <Button>Collect Payment</Button>
              </CardFooter>
            </Card>
          </div>
        </section>

        {/* Input & Select Section */}
        <section>
          <h2 className="text-2xl font-bold mb-6 text-neutral-900">
            Inputs & Selects
          </h2>
          <Card>
            <CardBody>
              <div className="space-y-6 max-w-md">
                <Input
                  label="Email Address"
                  type="email"
                  placeholder="john@example.com"
                  icon={<Mail className="w-5 h-5" />}
                />
                <Input
                  label="Password"
                  type="password"
                  placeholder="••••••••"
                  icon={<Lock className="w-5 h-5" />}
                />
                <Input
                  label="Phone Number"
                  placeholder="Enter your phone"
                  helperText="Format: +91-XXXXXXXXXX"
                />
                <Input label="Invalid Input" error="This field is required" />
                <Select
                  label="Department"
                  options={DEPARTMENTS}
                  value={formData.department}
                  onChange={(e) =>
                    setFormData({ ...formData, department: e.target.value })
                  }
                />
              </div>
            </CardBody>
          </Card>
        </section>

        {/* Badges Section */}
        <section>
          <h2 className="text-2xl font-bold mb-6 text-neutral-900">Badges</h2>
          <Card>
            <CardBody>
              <div className="space-y-6">
                <div>
                  <p className="text-sm font-semibold text-neutral-700 mb-3">
                    Status Variants
                  </p>
                  <div className="flex gap-3 flex-wrap">
                    <Badge variant="default">Default</Badge>
                    <Badge variant="success">Active</Badge>
                    <Badge variant="danger">Inactive</Badge>
                    <Badge variant="warning">Pending</Badge>
                    <Badge variant="info">Information</Badge>
                  </div>
                </div>

                <div>
                  <p className="text-sm font-semibold text-neutral-700 mb-3">
                    Real-world Examples
                  </p>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-neutral-700">Enrollment:</span>
                      <Badge variant="success">Accepted</Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-neutral-700">Fee Status:</span>
                      <Badge variant="warning">Pending</Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-neutral-700">Attendance:</span>
                      <Badge variant="success">Present</Badge>
                    </div>
                  </div>
                </div>
              </div>
            </CardBody>
          </Card>
        </section>

        {/* Table Section */}
        <section>
          <h2 className="text-2xl font-bold mb-6 text-neutral-900">Tables</h2>
          <Card>
            <CardBody>
              <Table<DemoStudent>
                columns={[
                  { key: 'name', label: 'Student', sortable: true },
                  { key: 'email', label: 'Email' },
                  {
                    key: 'status',
                    label: 'Status',
                    sortable: true,
                    render: (status) => (
                      <Badge
                        variant={
                          status === 'active'
                            ? 'success'
                            : status === 'pending'
                              ? 'warning'
                              : 'danger'
                        }
                      >
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </Badge>
                    ),
                  },
                  {
                    key: 'amount',
                    label: 'Amount',
                    sortable: true,
                    render: (val) => `₹${val.toLocaleString()}`,
                  },
                ]}
                data={DEMO_STUDENTS}
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={handleSort}
              />
            </CardBody>
          </Card>
        </section>

        {/* Skeleton Section */}
        <section>
          <h2 className="text-2xl font-bold mb-6 text-neutral-900">
            Skeleton Loaders
          </h2>
          <div className="space-y-6">
            <div>
              <p className="text-sm font-semibold text-neutral-700 mb-3">
                Card Loading State
              </p>
              {isLoading ? (
                <SkeletonCard />
              ) : (
                <Card>
                  <CardHeader title="Loaded Content" />
                  <CardBody>Content is now visible</CardBody>
                </Card>
              )}
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setIsLoading(!isLoading);
                }}
                className="mt-3"
              >
                {isLoading ? 'Stop Loading' : 'Start Loading'}
              </Button>
            </div>
          </div>
        </section>

        {/* Modals Section */}
        <section>
          <h2 className="text-2xl font-bold mb-6 text-neutral-900">
            Modals & Dialogs
          </h2>
          <Card>
            <CardBody>
              <div className="flex gap-3 flex-wrap">
                <Button onClick={() => setShowBasicModal(true)}>
                  Open Basic Modal
                </Button>
                <Button onClick={() => setShowFormModal(true)}>
                  Open Form Modal
                </Button>
                <Button
                  variant="danger"
                  onClick={() => setShowConfirmDialog(true)}
                >
                  Open Confirm Dialog
                </Button>
              </div>
            </CardBody>
          </Card>
        </section>

        {/* Alerts Section */}
        <section>
          <h2 className="text-2xl font-bold mb-6 text-neutral-900">Alerts</h2>
          <div className="space-y-4">
            <Alert
              type="success"
              title="Success"
              message="Operation completed successfully"
            />
            <Alert
              type="warning"
              title="Warning"
              message="This action requires confirmation"
            />
            <Alert
              type="error"
              title="Error"
              message="Something went wrong. Please try again."
            />
            <Alert
              type="info"
              title="Information"
              message="This is an informational message"
            />
          </div>
        </section>
      </div>

      {/* Modals */}
      <Modal
        isOpen={showBasicModal}
        onClose={() => setShowBasicModal(false)}
        title="Basic Modal Example"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setShowBasicModal(false)}
            >
              Close
            </Button>
            <Button>Confirm</Button>
          </>
        }
      >
        <p className="text-neutral-700">
          This is a basic modal dialog with header, body, and footer sections.
        </p>
      </Modal>

      <Modal
        isOpen={showFormModal}
        onClose={() => setShowFormModal(false)}
        title="Create Student"
        size="md"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setShowFormModal(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button onClick={handleFormSubmit} isLoading={isSubmitting}>
              Create
            </Button>
          </>
        }
      >
        {successMsg ? (
          <Alert type="success" title="Success" message={successMsg} />
        ) : (
          <div className="space-y-6">
            <Input
              label="Full Name"
              placeholder="John Doe"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
            />
            <Input
              label="Email"
              type="email"
              placeholder="john@example.com"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
            />
            <Select
              label="Department"
              options={DEPARTMENTS}
              value={formData.department}
              onChange={(e) =>
                setFormData({ ...formData, department: e.target.value })
              }
            />
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={showConfirmDialog}
        onCancel={() => setShowConfirmDialog(false)}
        title="Delete Student"
        message="Are you sure you want to delete this student? This action is permanent and cannot be undone."
        onConfirm={() => {
          setShowConfirmDialog(false);
          setDeleteMsg('Student deleted!');
        }}
        variant="danger"
      />
    </div>
  );
}
