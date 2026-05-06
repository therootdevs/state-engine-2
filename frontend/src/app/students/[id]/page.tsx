'use client';

import React from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useApi } from '@/hooks/useApi';
import { Card, CardHeader, CardBody, CardFooter } from '@/components/Card';
import { Button } from '@/components/Button';
import { Alert } from '@/components/Alert';
import { SkeletonCard } from '@/components/Skeleton';
import { Student } from '@/types';
import { ArrowLeft, Mail, Phone, MapPin, Calendar } from 'lucide-react';

export default function StudentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const studentId = params.id as string;

  const {
    data: student,
    loading,
    error,
  } = useApi<Student>(`/students/${studentId}`);

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <SkeletonCard />
        </div>
      </ProtectedRoute>
    );
  }

  if (error) {
    return (
      <ProtectedRoute>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Alert
            type="error"
            title="Error Loading Student"
            message={error.message}
          />
          <Button
            variant="secondary"
            className="mt-4"
            onClick={() => router.back()}
          >
            Go Back
          </Button>
        </div>
      </ProtectedRoute>
    );
  }

  if (!student) {
    return (
      <ProtectedRoute>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Alert
            type="error"
            title="Student Not Found"
            message="The student you're looking for doesn't exist."
          />
          <Link href="/students">
            <Button variant="secondary" className="mt-4">
              Back to Students
            </Button>
          </Link>
        </div>
      </ProtectedRoute>
    );
  }

  const fullName =
    `${student.firstName || student.user?.firstName || 'Student'} ${student.lastName || student.user?.lastName || ''}`.trim();
  const registerNo = student.registerNumber || student.registrationNo || '-';
  const email = student.email || student.user?.email || '-';
  const phone = student.phone || student.user?.phone || '-';
  const address = student.address || student.user?.address || '-';
  const departmentName =
    student.department?.name ||
    student.section?.department?.name ||
    student.enrollments?.[0]?.section?.department?.name ||
    'Not Assigned';
  const sectionName =
    student.section?.name ||
    student.enrollments?.[0]?.section?.name ||
    'Not Assigned';

  return (
    <ProtectedRoute>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        {/* Student Info Card */}
        <Card className="mb-6">
          <CardHeader title={fullName} subtitle={registerNo} />
          <CardBody>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
              {/* Contact Information */}
              <div>
                <h3 className="text-sm font-semibold text-neutral-900 mb-4">
                  Contact Information
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Mail className="w-5 h-5 text-neutral-400" />
                    <div>
                      <p className="text-xs text-neutral-600">Email</p>
                      <p className="text-sm font-medium text-neutral-900">
                        {email}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="w-5 h-5 text-neutral-400" />
                    <div>
                      <p className="text-xs text-neutral-600">Phone</p>
                      <p className="text-sm font-medium text-neutral-900">
                        {phone}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <MapPin className="w-5 h-5 text-neutral-400" />
                    <div>
                      <p className="text-xs text-neutral-600">Address</p>
                      <p className="text-sm font-medium text-neutral-900">
                        {address}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Academic Information */}
              <div>
                <h3 className="text-sm font-semibold text-neutral-900 mb-4">
                  Academic Information
                </h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-neutral-600">Department</p>
                    <p className="text-sm font-medium text-neutral-900">
                      {departmentName}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-neutral-600">Section</p>
                    <p className="text-sm font-medium text-neutral-900">
                      {sectionName}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-neutral-600">Gender</p>
                    <p className="text-sm font-medium text-neutral-900">
                      {student.gender}
                    </p>
                  </div>
                </div>
              </div>

              {/* Additional Information */}
              <div className="md:col-span-2">
                <h3 className="text-sm font-semibold text-neutral-900 mb-4">
                  Additional Information
                </h3>
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-neutral-400" />
                  <div>
                    <p className="text-xs text-neutral-600">Date of Birth</p>
                    <p className="text-sm font-medium text-neutral-900">
                      {new Date(student.dateOfBirth).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </CardBody>

          <CardFooter align="right">
            <Link href={`/students/${student.id}/edit`}>
              <Button variant="secondary">Edit Student</Button>
            </Link>
            <Button variant="danger">Remove Student</Button>
          </CardFooter>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader title="Quick Actions" />
          <CardBody>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Button variant="secondary" className="w-full">
                View Attendance
              </Button>
              <Button variant="secondary" className="w-full">
                View Fees
              </Button>
              <Button variant="secondary" className="w-full">
                View Grades
              </Button>
            </div>
          </CardBody>
        </Card>
      </div>
    </ProtectedRoute>
  );
}
