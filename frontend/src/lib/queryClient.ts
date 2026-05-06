import { QueryClient, DefaultOptions } from '@tanstack/react-query';

const queryConfig: DefaultOptions = {
  queries: {
    // Time data is fresh in cache (5 minutes)
    staleTime: 1000 * 60 * 5,
    // How long to keep inactive data before garbage collection (10 minutes)
    gcTime: 1000 * 60 * 10,
    // Retry failed requests once
    retry: 1,
    // Avoid aggressive refetching on tab focus/reconnect to keep UI snappy
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: false,
    // Retry delay (exponential)
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  },
  mutations: {
    // Retry failed mutations once
    retry: 1,
  },
};

export const createQueryClient = () => {
  return new QueryClient({ defaultOptions: queryConfig });
};

export const queryClient = createQueryClient();
