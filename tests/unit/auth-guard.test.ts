import { describe, expect, it, vi, beforeEach } from 'vitest';
import { Role } from '@prisma/client';

vi.mock('next-auth', () => {
  const authFn = vi.fn();
  return {
    default: () => ({
      handlers: { GET: vi.fn(), POST: vi.fn() },
      auth: authFn,
      signIn: vi.fn(),
      signOut: vi.fn(),
    }),
    __authMock: authFn,
  };
});

import { requireAuth } from '@/lib/auth/auth';

describe('requireAuth guard', () => {
  let authMock: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    vi.clearAllMocks();
    const mod = await import('next-auth') as unknown as { __authMock: ReturnType<typeof vi.fn> };
    authMock = mod.__authMock;
  });

  it('throws UNAUTHORIZED when session is null', async () => {
    authMock.mockResolvedValue(null);

    await expect(requireAuth()).rejects.toThrow('UNAUTHORIZED');
  });

  it('throws UNAUTHORIZED when session has no user id', async () => {
    authMock.mockResolvedValue({
      user: { id: '', email: 'a@b.com', name: 'A', role: Role.SUBMITTER },
      expires: new Date().toISOString(),
    });

    await expect(requireAuth()).rejects.toThrow('UNAUTHORIZED');
  });

  it('returns session when user is authenticated', async () => {
    const session = {
      user: { id: 'user_1', email: 'a@b.com', name: 'A', role: Role.SUBMITTER },
      expires: new Date().toISOString(),
    };
    authMock.mockResolvedValue(session);

    const result = await requireAuth();
    expect(result.user.id).toBe('user_1');
  });
});
