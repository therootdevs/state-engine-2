'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Card, CardHeader, CardBody } from '@/components/Card';
import { Button } from '@/components/Button';
import { Plus } from 'lucide-react';

export default function StudentsPage() {
  const router = useRouter();

  return (
    <ProtectedRoute>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-neutral-900">Students</h1>
            <p className="text-neutral-600 mt-2">
              Manage student records and academic information
            </p>
          </div>
          <Button
            variant="primary"
            onClick={() => router.push('/students/new')}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Student
          </Button>
        </div>

        {/* Placeholder for students list */}
        <Card>
          <CardHeader title="Students List" />
          <CardBody>
            <div className="text-center py-12">
              <p className="text-neutral-600">
                No students found. Create your first student to get started.
              </p>
            </div>
          </CardBody>
        </Card>
      </div>
    </ProtectedRoute>
  );
}
