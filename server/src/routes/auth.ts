import { Router } from 'express';
import { LoginSchema, RegisterSchema } from '@partlink/shared';
import { prisma } from '../db';
import {
  createSession,
  deleteSession,
  getUserByToken,
  hashPassword,
  toUserDTO,
  verifyPassword,
} from '../services/auth';

export const authRouter = Router();

function extractBearer(authHeader?: string): string {
  if (!authHeader) return '';
  const [scheme, token] = authHeader.split(' ');
  if (scheme?.toLowerCase() !== 'bearer' || !token) return '';
  return token.trim();
}

authRouter.post('/register', async (req, res, next) => {
  try {
    const parsed = RegisterSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid registration data' });
      return;
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      res.status(409).json({ error: 'An account with this email already exists' });
      return;
    }

    const user = await prisma.user.create({
      data: {
        name: parsed.data.name,
        email,
        passwordHash: hashPassword(parsed.data.password),
        company: parsed.data.company ?? null,
        role: parsed.data.role,
        sellerId: parsed.data.sellerId ?? null,
      },
    });

    const token = await createSession(user.id);
    res.status(201).json({ token, user: toUserDTO(user) });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/login', async (req, res, next) => {
  try {
    const parsed = LoginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid email or password' });
      return;
    }

    const email = parsed.data.email.toLowerCase();
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    const token = await createSession(user.id);
    res.json({ token, user: toUserDTO(user) });
  } catch (err) {
    next(err);
  }
});

authRouter.get('/me', async (req, res, next) => {
  try {
    const token = extractBearer(req.headers.authorization);
    const user = await getUserByToken(token);
    if (!user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/logout', async (req, res, next) => {
  try {
    const token = extractBearer(req.headers.authorization);
    await deleteSession(token);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});
