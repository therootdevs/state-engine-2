import { User } from '@/types';

const USER_KEY = 'user';
const ACTIVE_COMPANY_KEY = 'activeCompanyId';

/**
 * CRITICAL: JWT tokens now stored in httpOnly cookies set by the server.
 * This prevents XSS attacks from stealing tokens via JavaScript.
 * The browser automatically includes cookies in requests (credentials: true).
 */
export const AuthService = {
  // Set user data (token is in httpOnly cookie set by server)
  setAuth: (user: User) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
      if (user?.companyId) {
        localStorage.setItem(ACTIVE_COMPANY_KEY, user.companyId);
      }
    }
  },

  // Get token - NO LONGER USED (now in httpOnly cookie)
  // Kept for backwards compatibility with socket connections
  getToken: (): string | null => {
    // Token is now in httpOnly cookie, not accessible from JS
    // This method returns null to prevent any code trying to use it
    return null;
  },

  // Get stored user
  getUser: (): User | null => {
    if (typeof window === 'undefined') return null;
    const user = localStorage.getItem(USER_KEY);
    if (!user || user === 'undefined') return null;
    try {
      return JSON.parse(user);
    } catch {
      return null;
    }
  },

  // Check if user is authenticated
  isAuthenticated: (): boolean => {
    // Check if user data exists (token is in secure cookie)
    return !!AuthService.getUser();
  },

  // Clear auth data (logout)
  clearAuth: () => {
    if (typeof window !== 'undefined') {
      // CRITICAL: Clear user info on logout (server clears httpOnly cookie via /auth/logout)
      localStorage.removeItem(USER_KEY);
      localStorage.removeItem(ACTIVE_COMPANY_KEY);
      // Cookie is cleared by server via /auth/logout endpoint
    }
  },

  // Update user data
  setUser: (user: User) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
      if (user?.companyId) {
        localStorage.setItem(ACTIVE_COMPANY_KEY, user.companyId);
      }
    }
  },

  getActiveCompanyId: (): string | null => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(ACTIVE_COMPANY_KEY);
  },

  setActiveCompanyId: (companyId: string) => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(ACTIVE_COMPANY_KEY, companyId);
  },
};
