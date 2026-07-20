'use client';

import { useState, useEffect, useCallback } from 'react';
import apiClient from '@/lib/api';
import { ApiResponse, ApiError } from '@/types';

const DATA_MUTATION_EVENT = 'erp:data-mutation';

function normalizeEndpoint(endpoint: string): string {
  const [base = endpoint] = endpoint.split('?');
  return base.replace(/\/+$/, '');
}

function isRelatedEndpoint(currentUrl: string, changedUrl: string): boolean {
  return (
    currentUrl === changedUrl ||
    currentUrl.startsWith(`${changedUrl}/`) ||
    changedUrl.startsWith(`${currentUrl}/`)
  );
}

interface UseApiOptions {
  skip?: boolean;
  retry?: number;
  staleTimeMs?: number;
  refetchIntervalMs?: number;
}

interface UseApiState<T> {
  data: T | null;
  loading: boolean;
  error: ApiError | null;
  refetch: () => Promise<void>;
}

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

const responseCache = new Map<string, CacheEntry<unknown>>();
const inFlightRequests = new Map<string, Promise<unknown>>();

function isPermanentRequestError(statusCode?: number): boolean {
  if (!statusCode) {
    return false;
  }

  return statusCode === 401 || statusCode === 403 || statusCode === 404;
}

function invalidateRelatedCache(resource: string) {
  const target = normalizeEndpoint(resource);
  Array.from(responseCache.keys()).forEach((key) => {
    const normalizedKey = normalizeEndpoint(key);
    if (isRelatedEndpoint(normalizedKey, target)) {
      responseCache.delete(key);
    }
  });
}

function unwrapResponse<T>(payload: unknown): T | null {
  if (payload && typeof payload === 'object' && 'data' in payload) {
    const wrapped = payload as { data?: T };
    if (wrapped.data !== undefined) {
      return wrapped.data ?? null;
    }
  }

  return (payload as T) ?? null;
}

export function useApi<T>(
  url: string | null,
  options: UseApiOptions = {},
): UseApiState<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const staleTimeMs = options.staleTimeMs ?? 30000;

  const fetchData = useCallback(
    async (force = false) => {
      if (!url) {
        setData(null);
        setLoading(false);
        setError(null);
        return;
      }

      const now = Date.now();
      const cached = responseCache.get(url) as CacheEntry<T> | undefined;
      if (!force && cached && now - cached.timestamp < staleTimeMs) {
        setData(cached.data);
        setLoading(false);
        setError(null);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        let requestPromise = inFlightRequests.get(url) as
          | Promise<T | null>
          | undefined;

        if (!requestPromise || force) {
          requestPromise = apiClient
            .get<ApiResponse<T>>(url)
            .then((response) => unwrapResponse<T>(response.data))
            .finally(() => {
              inFlightRequests.delete(url);
            });

          inFlightRequests.set(url, requestPromise);
        }

        const responseData = await requestPromise;
        if (responseData !== null && responseData !== undefined) {
          responseCache.set(url, {
            data: responseData,
            timestamp: Date.now(),
          });
          setData(responseData);
        }
      } catch (err) {
        const apiError = err as ApiError;
        setError(apiError);

        // Auto-retry logic
        if (
          options.retry &&
          retryCount < options.retry &&
          (!apiError.statusCode || apiError.statusCode >= 500)
        ) {
          setRetryCount(retryCount + 1);
          setTimeout(() => fetchData(force), 1000 * (retryCount + 1));
        }
      } finally {
        setLoading(false);
      }
    },
    [url, options.retry, retryCount, staleTimeMs],
  );

  useEffect(() => {
    if (!options.skip && url) {
      fetchData();
    } else if (!url) {
      setLoading(false);
    }
  }, [url, options.skip, fetchData]);

  useEffect(() => {
    if (
      !url ||
      options.skip ||
      !options.refetchIntervalMs ||
      options.refetchIntervalMs <= 0
    ) {
      return;
    }

    if (isPermanentRequestError(error?.statusCode)) {
      return;
    }

    const timer = setInterval(() => {
      fetchData(true);
    }, options.refetchIntervalMs);

    return () => clearInterval(timer);
  }, [
    url,
    options.skip,
    options.refetchIntervalMs,
    fetchData,
    error?.statusCode,
  ]);

  useEffect(() => {
    if (!url) return;

    const currentEndpoint = normalizeEndpoint(url);

    const onMutation = (event: Event) => {
      const customEvent = event as CustomEvent<{ resource?: string }>;
      const changedResource = customEvent.detail?.resource;
      if (!changedResource) return;

      const changedEndpoint = normalizeEndpoint(changedResource);
      invalidateRelatedCache(changedEndpoint);
      if (isRelatedEndpoint(currentEndpoint, changedEndpoint)) {
        fetchData(true);
      }
    };

    window.addEventListener(DATA_MUTATION_EVENT, onMutation);
    return () => window.removeEventListener(DATA_MUTATION_EVENT, onMutation);
  }, [url, fetchData]);

  return {
    data,
    loading,
    error,
    refetch: () => fetchData(true),
  };
}

interface UseMutationState<T> {
  data: T | null;
  loading: boolean;
  error: ApiError | null;
}

export function useMutation<T, P = any>(
  method: 'post' | 'put' | 'patch' | 'delete',
  url: string,
) {
  const [state, setState] = useState<UseMutationState<T>>({
    data: null,
    loading: false,
    error: null,
  });

  const mutate = useCallback(
    async (payload?: P) => {
      try {
        setState({ data: null, loading: true, error: null });

        const response = await apiClient[method]<ApiResponse<T>>(url, payload);
        const responseData = unwrapResponse<T>(response.data);

        if (responseData !== null && responseData !== undefined) {
          setState({ data: responseData, loading: false, error: null });
        } else {
          setState({ data: null, loading: false, error: null });
        }

        invalidateRelatedCache(url);

        if (typeof window !== 'undefined') {
          window.dispatchEvent(
            new CustomEvent(DATA_MUTATION_EVENT, {
              detail: { resource: url },
            }),
          );
        }

        return responseData;
      } catch (err) {
        const apiError = err as ApiError;
        setState({ data: null, loading: false, error: apiError });
        throw apiError;
      }
    },
    [method, url],
  );

  return { ...state, mutate };
}
