import { create } from 'zustand';
import { api } from '../lib/api';
import type { AdminUser, ApiResponse } from '../types';

interface AuthState {
  admin: AdminUser | null;
  checked: boolean;
  loading: boolean;
  checkAuth: () => Promise<void>;
  setAdmin: (admin: AdminUser | null) => void;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  admin: null,
  checked: false,
  loading: false,
  checkAuth: async () => {
    set({ loading: true });
    try {
      const { data } = await api.get<ApiResponse<{ admin: AdminUser }>>('/auth/me');
      set({ admin: data.data.admin, checked: true, loading: false });
    } catch {
      set({ admin: null, checked: true, loading: false });
    }
  },
  setAdmin: (admin) => set({ admin, checked: true }),
  logout: async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      set({ admin: null });
    }
  },
}));
