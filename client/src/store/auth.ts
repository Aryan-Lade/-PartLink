import { create } from 'zustand';
import type { AuthResponseDTO, UserDTO } from '@partlink/shared';
import { ApiError, apiFetch, getAuthToken } from '../lib/api';
import { localLogin, localLogout, localMe, localRegister } from '../lib/localAuth';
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

function isBackendUnavailable(err: unknown): boolean {
  if (err instanceof ApiError) return err.status === 404 || err.status === 502 || err.status === 503;
  return err instanceof TypeError;
}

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
    if (token.startsWith('local-token-')) {
      const user = await localMe(token);
      if (!user) {
        localStorage.removeItem(TOKEN_KEY);
        set({ user: null, token: null, hydrated: true });
        return;
      }
      if (user.sellerId) {
        useUiStore.getState().setActiveSellerId(user.sellerId);
      }
      set({ user, token, hydrated: true });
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
      let data: AuthResponseDTO;
      try {
        data = await apiFetch<AuthResponseDTO>('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        });
      } catch (err) {
        if (!isBackendUnavailable(err)) throw err;
        data = await localLogin(email, password);
      }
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
      let data: AuthResponseDTO;
      try {
        data = await apiFetch<AuthResponseDTO>('/auth/register', {
          method: 'POST',
          body: JSON.stringify(input),
        });
      } catch (err) {
        if (!isBackendUnavailable(err)) throw err;
        data = await localRegister(input);
      }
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
      if (token && !token.startsWith('local-token-')) {
        await apiFetch('/auth/logout', { method: 'POST' });
      }
    } catch {
      // ignore network errors during logout cleanup
    } finally {
      localLogout();
      localStorage.removeItem(TOKEN_KEY);
      useUiStore.getState().setActiveRequestId(null);
      set({ user: null, token: null });
    }
  },
}));
