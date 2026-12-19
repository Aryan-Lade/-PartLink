import { describe, it, expect, afterAll } from 'vitest';
import { prisma } from '../src/db';
import {
  createSession,
  deleteSession,
  getUserByToken,
  hashPassword,
  verifyPassword,
} from '../src/services/auth';

const TEST_EMAIL = 'vitest-auth-user@partlink.demo';

afterAll(async () => {
  await prisma.session.deleteMany({ where: { user: { email: TEST_EMAIL } } });
  await prisma.user.deleteMany({ where: { email: TEST_EMAIL } });
});

describe('auth service', () => {
  it('hashes and verifies passwords using salted scrypt', () => {
    const hash = hashPassword('StrongPass@123');
    expect(hash).toContain(':');
    expect(verifyPassword('StrongPass@123', hash)).toBe(true);
    expect(verifyPassword('WrongPass@123', hash)).toBe(false);
    expect(verifyPassword('StrongPass@123', 'malformed')).toBe(false);
  });

  it('creates, resolves, and deletes user sessions', async () => {
    await prisma.user.deleteMany({ where: { email: TEST_EMAIL } });
    const user = await prisma.user.create({
      data: {
        name: 'Vitest Auth User',
        email: TEST_EMAIL,
        passwordHash: hashPassword('Secret@2027'),
        company: 'Test Plant',
        role: 'BUYER',
      },
    });

    const token = await createSession(user.id);
    expect(token.length).toBeGreaterThan(20);

    const resolved = await getUserByToken(token);
    expect(resolved).not.toBeNull();
    expect(resolved?.email).toBe(TEST_EMAIL);
    expect(resolved?.role).toBe('BUYER');

    await deleteSession(token);
    const afterLogout = await getUserByToken(token);
    expect(afterLogout).toBeNull();
  });

  it('has seeded demo buyer and seller accounts', async () => {
    const buyer = await prisma.user.findUnique({ where: { email: 'sharma@partlink.demo' } });
    const seller = await prisma.user.findUnique({ where: { email: 'butibori@partlink.demo' } });
    expect(buyer).not.toBeNull();
    expect(seller).not.toBeNull();
    expect(verifyPassword('PartLink@2027', buyer!.passwordHash)).toBe(true);
    expect(verifyPassword('PartLink@2027', seller!.passwordHash)).toBe(true);
  });
});
