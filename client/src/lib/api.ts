import { useUiStore } from '../store/ui';
import { handleLocalDemoApi } from './localDemoApi';

const BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') || '/api';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('partlink.token');
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getAuthToken();
  const demoRunning = useUiStore.getState().demoRunning;

  if (!path.startsWith('/auth') && (demoRunning || token?.startsWith('local-token-'))) {
    return handleLocalDemoApi<T>(path, init, { demoSimulation: demoRunning });
  }

  try {
    const res = await fetch(`${BASE}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(init?.headers ?? {}),
      },
      ...init,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: res.statusText }));
      const status = res.status;
      if (!path.startsWith('/auth') && (status === 404 || status === 502 || status === 503)) {
        return handleLocalDemoApi<T>(path, init, { demoSimulation: demoRunning });
      }
      throw new ApiError(err.error?.message || err.error || `Request failed: ${status}`, status);
    }
    return res.json();
  } catch (err) {
    if (!path.startsWith('/auth') && err instanceof TypeError) {
      return handleLocalDemoApi<T>(path, init, { demoSimulation: demoRunning });
    }
    throw err;
  }
}
