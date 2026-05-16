import axios, {
  AxiosInstance,
  AxiosError,
  InternalAxiosRequestConfig,
  AxiosRequestConfig,
} from 'axios';
import { ApiError } from '@/types';
import { AuthService } from '@/lib/auth';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000/api/v1';

// Create axios instance
export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
  // CRITICAL: Include cookies in all requests (for httpOnly token)
  withCredentials: true,
});

// Request interceptor - Token now automatic in httpOnly cookie
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // CRITICAL: Token is automatically sent in httpOnly cookie
    // No need to manually add Authorization header
    if (typeof window !== 'undefined') {
      const activeCompanyId =
        AuthService.getActiveCompanyId() || AuthService.getUser()?.companyId;
      if (activeCompanyId) {
        config.headers['x-company-id'] = activeCompanyId;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// Response interceptor - Handle 401 and errors
let refreshRequest: Promise<void> | null = null;

async function tryRefreshSession() {
  if (!refreshRequest) {
    refreshRequest = apiClient
      .post('/auth/refresh')
      .then(() => undefined)
      .finally(() => {
        refreshRequest = null;
      });
  }

  return refreshRequest;
}

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiError>) => {
    const status = error.response?.status;
    const originalRequest = error.config as
      | (AxiosRequestConfig & { _retry?: boolean })
      | undefined;
    const requestUrl = String(originalRequest?.url || '');

    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !requestUrl.includes('/auth/login') &&
      !requestUrl.includes('/auth/refresh')
    ) {
      originalRequest._retry = true;
      return tryRefreshSession()
        .then(() => apiClient(originalRequest))
        .catch(() => {
          if (typeof window !== 'undefined') {
            localStorage.removeItem('user');
            const onLoginPage = window.location.pathname === '/login';
            if (!onLoginPage) {
              window.location.href = '/login';
            }
          }
          return Promise.reject(error);
        });
    }

    if (status === 401) {
      // Clear user data and redirect to login (cookie cleared by server).
      // Avoid redirect loops when already on the login page.
      if (typeof window !== 'undefined') {
        localStorage.removeItem('user');
        const onLoginPage = window.location.pathname === '/login';
        if (!onLoginPage) {
          window.location.href = '/login';
        }
      }
    }

    // Handle 4xx and 5xx errors
    const responseData: any = error.response?.data || {};
    const apiError: ApiError =
      responseData?.error && responseData?.meta
        ? {
            statusCode: Number(responseData.error.statusCode || status || 500),
            message: Array.isArray(responseData.error.message)
              ? responseData.error.message.join(', ')
              : String(
                  responseData.error.message ||
                    error.message ||
                    'An unexpected error occurred',
                ),
            error: responseData.error.code || error.code,
          }
        : {
            statusCode: Number(responseData?.statusCode || status || 500),
            message: Array.isArray(responseData?.message)
              ? responseData.message.join(', ')
              : String(
                  responseData?.message ||
                    error.message ||
                    'An unexpected error occurred',
                ),
            error: responseData?.error || error.code,
          };

    return Promise.reject(apiError);
  },
);

export default apiClient;
