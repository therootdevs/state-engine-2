'use client';

import { useAuthStore } from '@/store/auth';
import { AuthService } from '@/lib/auth';

export function useAuth() {
  const { user, isAuthenticated, isLoading, error, setUser, logout } =
    useAuthStore();

  const login = (_token: string, user: any) => {
    AuthService.setAuth(user);
    setUser(user);
  };

  return {
    user,
    isAuthenticated,
    isLoading,
    error,
    login,
    logout,
  };
}
