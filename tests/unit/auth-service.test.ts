import { Role } from '@prisma/client';
import { describe, expect, it } from 'vitest';
import type { JWT } from 'next-auth/jwt';
import type { Session } from 'next-auth';

import { addUserToToken, addTokenToSession } from '@/lib/auth/session';

describe('addUserToToken', () => {
  it('returns token unchanged when no user is provided', () => {
    const token: JWT = { sub: 'existing_id', email: 'a@b.com', name: 'Test' };
    const result = addUserToToken(token, undefined);

    expect(result).toEqual(token);
  });

  it('merges user fields into token', () => {
    const token: JWT = {};
    const user = {
      id: 'user_1',
      email: 'user@epam.com',
      name: 'User One',
      role: Role.SUBMITTER,
    };

    const result = addUserToToken(token, user);

    expect(result.sub).toBe('user_1');
    expect(result.email).toBe('user@epam.com');
    expect(result.name).toBe('User One');
    expect(result.role).toBe(Role.SUBMITTER);
  });

  it('preserves ADMIN role from user', () => {
    const token: JWT = {};
    const user = {
      id: 'admin_1',
      email: 'admin@epam.com',
      name: 'Admin',
      role: Role.ADMIN,
    };

    const result = addUserToToken(token, user);

    expect(result.role).toBe(Role.ADMIN);
  });

  it('defaults role to SUBMITTER when user has no role', () => {
    const token: JWT = {};
    const user = {
      id: 'user_2',
      email: 'norole@epam.com',
      name: 'No Role',
    };

    const result = addUserToToken(token, user);

    expect(result.role).toBe(Role.SUBMITTER);
  });

  it('falls back to token email/name when user values are null', () => {
    const token: JWT = { email: 'existing@epam.com', name: 'Existing' };
    const user = {
      id: 'user_3',
      email: null,
      name: null,
      role: Role.SUBMITTER,
    };

    const result = addUserToToken(token, user);

    expect(result.email).toBe('existing@epam.com');
    expect(result.name).toBe('Existing');
  });
});

describe('addTokenToSession', () => {
  const baseSession: Session = {
    user: {
      id: '',
      email: '',
      name: '',
      role: Role.SUBMITTER,
    },
    expires: new Date(Date.now() + 86400000).toISOString(),
  };

  it('maps token claims onto session user', () => {
    const token: JWT = {
      sub: 'user_1',
      email: 'user@epam.com',
      name: 'User',
      role: Role.SUBMITTER,
    };

    const result = addTokenToSession(baseSession, token);

    expect(result.user.id).toBe('user_1');
    expect(result.user.email).toBe('user@epam.com');
    expect(result.user.name).toBe('User');
    expect(result.user.role).toBe(Role.SUBMITTER);
  });

  it('defaults missing token values to empty strings', () => {
    const token: JWT = {};

    const result = addTokenToSession(baseSession, token);

    expect(result.user.id).toBe('');
    expect(result.user.email).toBe('');
    expect(result.user.name).toBe('');
    expect(result.user.role).toBe(Role.SUBMITTER);
  });

  it('preserves ADMIN role from token', () => {
    const token: JWT = {
      sub: 'admin_1',
      email: 'admin@epam.com',
      name: 'Admin',
      role: Role.ADMIN,
    };

    const result = addTokenToSession(baseSession, token);

    expect(result.user.role).toBe(Role.ADMIN);
  });

  it('preserves existing session properties', () => {
    const token: JWT = {
      sub: 'user_x',
      email: 'x@epam.com',
      name: 'X',
      role: Role.SUBMITTER,
    };

    const result = addTokenToSession(baseSession, token);

    expect(result.expires).toBe(baseSession.expires);
  });
});
