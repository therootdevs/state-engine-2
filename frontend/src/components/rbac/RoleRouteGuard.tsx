'use client';

import React, { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth';
import {
  AppRole,
  canAccessRouteByCapability,
  ExperienceRole,
  canAccessExperience,
  getRoleHomePath,
  isAllowedPathForExperience,
  normalizeRole,
} from '@/lib/rbac';

interface RoleRouteGuardProps {
  requiredExperience: ExperienceRole;
  children: React.ReactNode;
}

function FullscreenLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100">
      <div className="h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-slate-900" />
    </div>
  );
}

export function RoleRouteGuard({
  requiredExperience,
  children,
}: RoleRouteGuardProps) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    isAuthenticated,
    isLoading,
    user,
    capabilities,
    capabilitiesLoaded,
    capabilitiesLoading,
    loadCapabilities,
  } = useAuthStore();

  const normalizedRole: AppRole = normalizeRole(user?.role);

  useEffect(() => {
    if (!isAuthenticated || capabilitiesLoaded || capabilitiesLoading) return;
    loadCapabilities();
  }, [
    isAuthenticated,
    capabilitiesLoaded,
    capabilitiesLoading,
    loadCapabilities,
  ]);

  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated) {
      router.replace('/login');
      return;
    }

    if (!canAccessExperience(normalizedRole, requiredExperience)) {
      router.replace(getRoleHomePath(normalizedRole));
      return;
    }

    if (!isAllowedPathForExperience(pathname, requiredExperience)) {
      router.replace(getRoleHomePath(normalizedRole));
      return;
    }

    if (
      capabilitiesLoaded &&
      !canAccessRouteByCapability(pathname, normalizedRole, capabilities)
    ) {
      const redirectTarget = `/access-restricted?from=${encodeURIComponent(pathname)}`;
      router.replace(redirectTarget);
    }
  }, [
    capabilities,
    capabilitiesLoaded,
    isAuthenticated,
    isLoading,
    normalizedRole,
    pathname,
    requiredExperience,
    router,
  ]);

  if (isLoading || (isAuthenticated && !capabilitiesLoaded)) {
    return <FullscreenLoader />;
  }

  if (!isAuthenticated) return null;

  if (!canAccessExperience(normalizedRole, requiredExperience)) return null;

  if (
    capabilitiesLoaded &&
    !canAccessRouteByCapability(pathname, normalizedRole, capabilities)
  ) {
    return null;
  }

  return <>{children}</>;
}
