import type { AuthResponseDTO, UserDTO } from '@partlink/shared';

interface StoredLocalUser extends UserDTO {
  passwordHash: string;
}

const USERS_KEY = 'partlink.localUsers';
const SESSION_KEY = 'partlink.localSession';

async function sha256Hex(input: string): Promise<string> {
  const buf = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', buf);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function loadUsers(): Promise<StoredLocalUser[]> {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StoredLocalUser[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore malformed storage
  }
  const demoHash = await sha256Hex('partlink-salt:PartLink@2027');
  const now = new Date().toISOString();
  const defaults: StoredLocalUser[] = [
    {
      id: 'local-sharma-auto',
      name: 'Rajesh Sharma',
      email: 'sharma@partlink.demo',
      company: 'Sharma Auto Components',
      role: 'BUYER',
      sellerId: 'seller-sharma-auto',
      createdAt: now,
      passwordHash: demoHash,
    },
    {
      id: 'local-butibori-factory',
      name: 'Vikram Deshmukh',
      email: 'butibori@partlink.demo',
      company: 'Butibori Precision Gears',
      role: 'SELLER',
      sellerId: 'seller-butibori-factory',
      createdAt: now,
      passwordHash: demoHash,
    },
  ];
  localStorage.setItem(USERS_KEY, JSON.stringify(defaults));
  return defaults;
}

function stripHash(u: StoredLocalUser): UserDTO {
  const { passwordHash: _ignored, ...dto } = u;
  return dto;
}

export async function localRegister(input: {
  name: string;
  email: string;
  password: string;
  company?: string;
  role: 'BUYER' | 'SELLER';
}): Promise<AuthResponseDTO> {
  const users = await loadUsers();
  const email = input.email.trim().toLowerCase();
  if (users.some((u) => u.email.toLowerCase() === email)) {
    throw new Error('An account with this email already exists');
  }
  const passwordHash = await sha256Hex(`partlink-salt:${input.password}`);
  const id = `local-${Date.now()}`;
  const created: StoredLocalUser = {
    id,
    name: input.name.trim(),
    email,
    company: input.company?.trim() || null,
    role: input.role,
    sellerId: input.role === 'SELLER' ? `local-seller-${Date.now()}` : null,
    createdAt: new Date().toISOString(),
    passwordHash,
  };
  users.push(created);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  const token = `local-token-${created.id}-${Math.random().toString(36).slice(2)}`;
  localStorage.setItem(SESSION_KEY, JSON.stringify({ token, userId: created.id }));
  return { token, user: stripHash(created) };
}

export async function localLogin(emailRaw: string, password: string): Promise<AuthResponseDTO> {
  const users = await loadUsers();
  const email = emailRaw.trim().toLowerCase();
  const found = users.find((u) => u.email.toLowerCase() === email);
  const hash = await sha256Hex(`partlink-salt:${password}`);
  if (!found || found.passwordHash !== hash) {
    throw new Error('Invalid email or password');
  }
  const token = `local-token-${found.id}-${Math.random().toString(36).slice(2)}`;
  localStorage.setItem(SESSION_KEY, JSON.stringify({ token, userId: found.id }));
  return { token, user: stripHash(found) };
}

export async function localMe(token: string): Promise<UserDTO | null> {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as { token: string; userId: string };
    if (session.token !== token) return null;
    const users = await loadUsers();
    const found = users.find((u) => u.id === session.userId);
    return found ? stripHash(found) : null;
  } catch {
    return null;
  }
}

export function localLogout(): void {
  localStorage.removeItem(SESSION_KEY);
}

export function getCurrentLocalUserSync(): UserDTO | null {
  try {
    const rawSession = localStorage.getItem(SESSION_KEY);
    const rawUsers = localStorage.getItem(USERS_KEY);
    if (!rawSession || !rawUsers) return null;
    const session = JSON.parse(rawSession) as { token: string; userId: string };
    const users = JSON.parse(rawUsers) as StoredLocalUser[];
    const found = users.find((u) => u.id === session.userId);
    return found ? stripHash(found) : null;
  } catch {
    return null;
  }
}
