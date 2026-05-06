'use client';

import React, { useEffect } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from '@/store/auth';
import { useNotificationStore } from '@/hooks/useNotificationStore';
import { NotificationCenter } from '@/components/NotificationCenter';
import { AuthService } from '@/lib/auth';
import { createQueryClient } from '@/lib/queryClient';

export default function ClientWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const [queryClient] = React.useState(() => createQueryClient());
  const initialize = useAuthStore((state) => state.initialize);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const capabilitiesLoaded = useAuthStore((state) => state.capabilitiesLoaded);
  const loadCapabilities = useAuthStore((state) => state.loadCapabilities);
  const initializeSocket = useNotificationStore(
    (state) => state.initializeSocket,
  );
  const disconnectSocket = useNotificationStore(
    (state) => state.disconnectSocket,
  );

  useEffect(() => {
    void initialize();
  }, [initialize]);

  // Initialize notification socket when user is authenticated
  useEffect(() => {
    const token = AuthService.getToken();
    if (isAuthenticated && token) {
      initializeSocket(token);

      return () => {
        disconnectSocket();
      };
    }
    return undefined;
  }, [isAuthenticated, initializeSocket, disconnectSocket]);

  useEffect(() => {
    if (!isAuthenticated || capabilitiesLoaded) return;
    loadCapabilities();
  }, [isAuthenticated, capabilitiesLoaded, loadCapabilities]);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <NotificationCenter />
    </QueryClientProvider>
  );
}
