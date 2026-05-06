'use client';

import React from 'react';
import { RoleRouteGuard } from '@/components/rbac/RoleRouteGuard';
import { MobileRoleNav, RoleSidebar } from '@/components/rbac/RoleSidebar';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleRouteGuard requiredExperience="ADMIN">
      <div className="min-h-screen bg-slate-100 md:flex">
        <RoleSidebar experience="ADMIN" />
        <div className="flex-1 pb-20 md:pb-0">
          <header className="border-b border-slate-200 bg-white px-4 py-4 md:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-slate-500">
              Admin Experience
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">
              Institution Control Center
            </h1>
          </header>
          <main className="p-4 md:p-8">{children}</main>
        </div>
      </div>
      <MobileRoleNav experience="ADMIN" />
    </RoleRouteGuard>
  );
}
