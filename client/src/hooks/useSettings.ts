import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { ApiResponse, StoreSettings } from '../types';

export const useSettings = () => {
  return useQuery({
    queryKey: ['settings'],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<StoreSettings>>('/settings');
      return data.data;
    },
    staleTime: 60_000,
  });
};
