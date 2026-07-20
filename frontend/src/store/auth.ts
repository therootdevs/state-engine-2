import { create } from 'zustand';
import { User } from '@/types';
import { AuthService } from '@/lib/auth';
import apiClient from '@/lib/api';
import { Capability } from '@/lib/rbac';

interface CapabilityResponse {
  userId: string;
  roles: string[];
  capabilities: Capability[];
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  capabilities: Capability[];
  capabilitiesLoading: boolean;
  capabilitiesLoaded: boolean;
  error: string | null;

  // Actions
  initialize: () => Promise<void>;
  setUser: (user: User) => void;
  setAuthenticated: (isAuthenticated: boolean) => void;
  setError: (error: string | null) => void;
  loadCapabilities: () => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  capabilities: [],
  capabilitiesLoading: false,
  capabilitiesLoaded: false,
  error: null,

  initialize: async () => {
    const fallbackUser = AuthService.getUser();

    try {
      const response = await apiClient.get<{ data?: any; user?: any }>(
        '/auth/me',
      );
      const payload = response.data?.data || response.data;

      if (payload) {
        set({
          user: payload,
          isAuthenticated: true,
          isLoading: false,
          capabilities: [],
          capabilitiesLoaded: false,
        });
        AuthService.setUser(payload);
        return;
      }
    } catch (error: any) {
      // If backend explicitly says unauthenticated, clear stale local cache.
      if (error?.statusCode === 401) {
        AuthService.clearAuth();
        set({
          user: null,
          isAuthenticated: false,
          capabilities: [],
          capabilitiesLoaded: false,
          isLoading: false,
        });
        return;
      }
      // Fall back to local cache only for transient/network failures.
    }

    if (fallbackUser) {
      set({ user: fallbackUser, isAuthenticated: true, isLoading: false });
    } else {
      set({
        user: null,
        isAuthenticated: false,
        capabilities: [],
        capabilitiesLoaded: false,
        isLoading: false,
      });
    }
  },

  setUser: (user: User) => {
    AuthService.setUser(user);
    set({
      user,
      isAuthenticated: true,
      capabilities: [],
      capabilitiesLoaded: false,
    });
  },

  setAuthenticated: (isAuthenticated: boolean) => {
    set({ isAuthenticated });
  },

  setError: (error: string | null) => {
    set({ error });
  },

  loadCapabilities: async () => {
    set({ capabilitiesLoading: true });

    try {
      const response = await apiClient.get<{
        statusCode: number;
        message: string;
        data: CapabilityResponse;
      }>('/auth/capabilities');
      const payload = response.data?.data;
      set({
        capabilities: payload?.capabilities || [],
        capabilitiesLoaded: true,
        capabilitiesLoading: false,
      });
    } catch {
      set({
        capabilities: [],
        capabilitiesLoaded: true,
        capabilitiesLoading: false,
      });
    }
  },

  logout: () => {
    AuthService.clearAuth();
    set({
      user: null,
      isAuthenticated: false,
      capabilities: [],
      capabilitiesLoaded: false,
      capabilitiesLoading: false,
      error: null,
    });
  },
}));
