import NextAuth from 'next-auth';

import { authConfig } from '@/lib/auth/auth.config';

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);

export async function requireAuth() {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error('UNAUTHORIZED');
  }
  return session;
}
