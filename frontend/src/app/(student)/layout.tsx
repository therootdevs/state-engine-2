'use client';

import React from 'react';
import { RoleRouteGuard } from '@/components/rbac/RoleRouteGuard';
import { MobileRoleNav, RoleSidebar } from '@/components/rbac/RoleSidebar';

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleRouteGuard requiredExperience="STUDENT">
      <div className="min-h-screen bg-gradient-to-b from-sky-50 to-white md:flex">
        <RoleSidebar experience="STUDENT" />
        <div className="flex-1 pb-20 md:pb-0">
          <header className="border-b border-sky-100 bg-white/90 px-4 py-4 backdrop-blur md:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-sky-700">
              Student Experience
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">
              My Academic Space
            </h1>
          </header>
          <main className="p-4 md:p-6">{children}</main>
        </div>
      </div>
      <MobileRoleNav experience="STUDENT" />
    </RoleRouteGuard>
  );
}
