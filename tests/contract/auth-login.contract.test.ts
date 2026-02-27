import { Role } from '@prisma/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/db/prisma', () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
    },
  },
}));

vi.mock('@/lib/auth/password', () => ({
  verifyPassword: vi.fn(),
}));

import { prisma } from '@/lib/db/prisma';
import { verifyPassword } from '@/lib/auth/password';
import { authConfig, authorizeCredentials } from '@/lib/auth/auth.config';

describe('authorizeCredentials contract', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns null for invalid credential format', async () => {
    const result = await authorizeCredentials({ email: '', password: '' });
    expect(result).toBeNull();
  });

  it('returns null when user does not exist', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValue(null);

    const result = await authorizeCredentials({
      email: 'nobody@epam.com',
      password: 'StrongPass1',
    });

    expect(result).toBeNull();
  });

  it('returns null when user is inactive', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValue({
      id: 'user_inactive',
      email: 'inactive@epam.com',
      fullName: 'Inactive User',
      passwordHash: 'hashed',
      role: Role.SUBMITTER,
      isActive: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const result = await authorizeCredentials({
      email: 'inactive@epam.com',
      password: 'StrongPass1',
    });

    expect(result).toBeNull();
  });

  it('returns null when password is incorrect', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValue({
      id: 'user_1',
      email: 'valid@epam.com',
      fullName: 'Valid User',
      passwordHash: 'hashed',
      role: Role.SUBMITTER,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    vi.mocked(verifyPassword).mockResolvedValue(false);

    const result = await authorizeCredentials({
      email: 'valid@epam.com',
      password: 'WrongPass1',
    });

    expect(result).toBeNull();
  });

  it('returns role-aware user payload on valid credentials', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValue({
      id: 'user_1',
      email: 'valid@epam.com',
      fullName: 'Valid User',
      passwordHash: 'hashed',
      role: Role.SUBMITTER,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    vi.mocked(verifyPassword).mockResolvedValue(true);

    const result = await authorizeCredentials({
      email: 'valid@epam.com',
      password: 'StrongPass1',
    });

    expect(result).toEqual({
      id: 'user_1',
      email: 'valid@epam.com',
      name: 'Valid User',
      role: Role.SUBMITTER,
    });
  });

  it('returns ADMIN role when user has ADMIN role', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValue({
      id: 'admin_1',
      email: 'admin@epam.com',
      fullName: 'Admin User',
      passwordHash: 'hashed',
      role: Role.ADMIN,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    vi.mocked(verifyPassword).mockResolvedValue(true);

    const result = await authorizeCredentials({
      email: 'admin@epam.com',
      password: 'StrongPass1',
    });

    expect(result).not.toBeNull();
    expect(result?.role).toBe(Role.ADMIN);
  });

  it('normalizes email to lowercase before lookup', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValue(null);

    await authorizeCredentials({
      email: 'Test@EPAM.com',
      password: 'StrongPass1',
    });

    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { email: 'test@epam.com' },
    });
  });
});

describe('authConfig callbacks and provider wiring', () => {
  it('returns null from provider authorize when raw credentials are missing', async () => {
    const provider = authConfig.providers?.[0] as { authorize?: (credentials: unknown) => Promise<unknown> };
    expect(provider?.authorize).toBeTypeOf('function');

    const result = await provider.authorize?.(undefined);
    expect(result).toBeNull();
  });

  it('maps token/user using jwt callback', async () => {
    const token = { sub: 'existing', email: 'existing@epam.com', name: 'Existing' };
    const user = { id: 'user_1', email: 'user@epam.com', name: 'User', role: Role.ADMIN };

    const result = await authConfig.callbacks?.jwt?.({ token, user });

    expect(result?.sub).toBe('user_1');
    expect(result?.email).toBe('user@epam.com');
    expect(result?.role).toBe(Role.ADMIN);
  });

  it('maps session claims using session callback', async () => {
    const session = {
      user: {
        id: '',
        email: '',
        name: '',
        role: Role.SUBMITTER,
      },
      expires: new Date().toISOString(),
    };
    const token = { sub: 'user_2', email: 'user2@epam.com', name: 'User 2', role: Role.SUBMITTER };
    type SessionCallbackArg = Parameters<NonNullable<NonNullable<typeof authConfig.callbacks>['session']>>[0];

    const result = await authConfig.callbacks?.session?.({ session, token } as SessionCallbackArg);

    expect(result?.user?.id).toBe('user_2');
    expect(result?.user?.email).toBe('user2@epam.com');
    expect(result?.user?.role).toBe(Role.SUBMITTER);
  });
});
