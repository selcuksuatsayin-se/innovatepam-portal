import { Role } from '@prisma/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { registerUser } from '@/app/actions/auth';
import { prisma } from '@/lib/db/prisma';

vi.mock('@/lib/db/prisma', () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
  },
}));

describe('registerUser contract', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns EMAIL_ALREADY_EXISTS when email is already in use', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValue({
      id: 'user_existing',
      email: 'test@epam.com',
      fullName: 'Existing User',
      passwordHash: 'hash',
      role: Role.SUBMITTER,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const result = await registerUser({
      fullName: 'New User',
      email: 'test@epam.com',
      password: 'StrongPass1',
    });

    expect(result.status).toBe('error');
    expect(result.code).toBe('EMAIL_ALREADY_EXISTS');
  });

  it('creates user with SUBMITTER role on valid input', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValue(null);
    vi.mocked(prisma.user.create).mockResolvedValue({
      id: 'user_new',
      email: 'new@epam.com',
      fullName: 'New User',
      passwordHash: 'hashed',
      role: Role.SUBMITTER,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const result = await registerUser({
      fullName: 'New User',
      email: 'new@epam.com',
      password: 'StrongPass1',
    });

    expect(result.status).toBe('success');
    if (result.status === 'success') {
      expect(result.user.role).toBe('SUBMITTER');
    }
  });
});
