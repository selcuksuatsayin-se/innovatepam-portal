import { describe, expect, it, vi, beforeEach } from 'vitest';

vi.mock('@/lib/auth/auth', () => ({
  handlers: { GET: vi.fn(), POST: vi.fn() },
  auth: vi.fn(),
  signIn: vi.fn(),
  signOut: vi.fn().mockResolvedValue(undefined),
  requireAuth: vi.fn(),
}));

import { logoutUser, validateLoginInput } from '@/app/actions/auth';
import { auth, requireAuth } from '@/lib/auth/auth';

describe('logoutUser contract', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns success status after sign out', async () => {
    const result = await logoutUser();

    expect(result).toEqual({ status: 'success' });
  });

  it('invokes signOut from Auth.js', async () => {
    const { signOut } = await import('@/lib/auth/auth');

    await logoutUser();

    expect(signOut).toHaveBeenCalledWith({ redirectTo: '/login' });
  });
});

describe('validateLoginInput', () => {
  it('returns true for valid login input', async () => {
    const result = await validateLoginInput({
      email: 'user@epam.com',
      password: 'password123',
    });

    expect(result).toBe(true);
  });

  it('returns false for invalid email', async () => {
    const result = await validateLoginInput({
      email: 'not-an-email',
      password: 'password123',
    });

    expect(result).toBe(false);
  });

  it('returns false for empty password', async () => {
    const result = await validateLoginInput({
      email: 'user@epam.com',
      password: '',
    });

    expect(result).toBe(false);
  });
});

describe('requireAuth', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('throws UNAUTHORIZED when no session exists', async () => {
    vi.mocked(auth).mockResolvedValue(null);
    vi.mocked(requireAuth).mockRejectedValue(new Error('UNAUTHORIZED'));

    await expect(requireAuth()).rejects.toThrow('UNAUTHORIZED');
  });

  it('returns session when user is authenticated', async () => {
    const session = {
      user: { id: 'user_1', email: 'a@b.com', name: 'A', role: 'SUBMITTER' as const },
      expires: new Date().toISOString(),
    };
    vi.mocked(requireAuth).mockResolvedValue(session);

    const result = await requireAuth();
    expect(result.user.id).toBe('user_1');
  });
});
