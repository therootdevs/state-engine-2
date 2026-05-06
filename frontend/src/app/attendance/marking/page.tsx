'use client';

import React, { Suspense } from 'react';
import AttendanceMarking from '../marking';

export default function AttendanceMarkingPage() {
  return (
    <Suspense fallback={<div className="p-8 text-gray-600">Loading...</div>}>
      <AttendanceMarking />
    </Suspense>
  );
}
