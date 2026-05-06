'use client';

import React from 'react';
import { RoleRouteGuard } from '@/components/rbac/RoleRouteGuard';
import { MobileRoleNav, RoleSidebar } from '@/components/rbac/RoleSidebar';

export default function FacultyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleRouteGuard requiredExperience="FACULTY">
      <div className="min-h-screen bg-emerald-50 md:flex">
        <RoleSidebar experience="FACULTY" />
        <div className="flex-1 pb-20 md:pb-0">
          <header className="border-b border-emerald-100 bg-white px-4 py-4 md:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-emerald-700">
              Faculty Experience
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">
              Daily Operations Console
            </h1>
          </header>
          <main className="p-4 md:p-6">{children}</main>
        </div>
      </div>
      <MobileRoleNav experience="FACULTY" />
    </RoleRouteGuard>
  );
}
