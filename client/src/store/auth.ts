import { create } from 'zustand';
import type { AuthResponseDTO, UserDTO } from '@partlink/shared';
import { apiFetch, getAuthToken } from '../lib/api';
import { useUiStore } from './ui';

interface RegisterInput {
  name: string;
  email: string;
  password: string;
  company?: string;
  role: 'BUYER' | 'SELLER';
}

interface AuthState {
  user: UserDTO | null;
  token: string | null;
  hydrated: boolean;
  loading: boolean;
  hydrate: () => Promise<void>;
  login: (email: string, password: string) => Promise<UserDTO>;
  register: (input: RegisterInput) => Promise<UserDTO>;
  logout: () => Promise<void>;
}

const TOKEN_KEY = 'partlink.token';

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: getAuthToken(),
  hydrated: false,
  loading: false,

  hydrate: async () => {
    const token = getAuthToken();
    if (!token) {
      set({ user: null, token: null, hydrated: true });
      return;
    }
    try {
      const data = await apiFetch<{ user: UserDTO }>('/auth/me');
      if (data.user.sellerId) {
        useUiStore.getState().setActiveSellerId(data.user.sellerId);
      }
      set({ user: data.user, token, hydrated: true });
    } catch {
      localStorage.removeItem(TOKEN_KEY);
      set({ user: null, token: null, hydrated: true });
    }
  },

  login: async (email, password) => {
    set({ loading: true });
    try {
      const data = await apiFetch<AuthResponseDTO>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      localStorage.setItem(TOKEN_KEY, data.token);
      if (data.user.sellerId) {
        useUiStore.getState().setActiveSellerId(data.user.sellerId);
      }
      set({ user: data.user, token: data.token, loading: false, hydrated: true });
      return data.user;
    } catch (err) {
      set({ loading: false });
      throw err;
    }
  },

  register: async (input) => {
    set({ loading: true });
    try {
      const data = await apiFetch<AuthResponseDTO>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(input),
      });
      localStorage.setItem(TOKEN_KEY, data.token);
      if (data.user.sellerId) {
        useUiStore.getState().setActiveSellerId(data.user.sellerId);
      }
      set({ user: data.user, token: data.token, loading: false, hydrated: true });
      return data.user;
    } catch (err) {
      set({ loading: false });
      throw err;
    }
  },

  logout: async () => {
    const token = get().token;
    try {
      if (token) {
        await apiFetch('/auth/logout', { method: 'POST' });
      }
    } catch {
      // ignore network errors during logout cleanup
    } finally {
      localStorage.removeItem(TOKEN_KEY);
      set({ user: null, token: null });
    }
  },
}));
