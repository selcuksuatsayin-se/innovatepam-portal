import { describe, expect, it } from 'vitest';

import { hashPassword, verifyPassword } from '@/lib/auth/password';

describe('password helpers', () => {
  it('hashes password and verifies it successfully', async () => {
    const plain = 'StrongPass1';
    const hash = await hashPassword(plain);

    expect(hash).not.toBe(plain);
    await expect(verifyPassword(plain, hash)).resolves.toBe(true);
    await expect(verifyPassword('WrongPass1', hash)).resolves.toBe(false);
  });
});
