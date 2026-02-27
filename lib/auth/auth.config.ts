import { Role } from '@prisma/client';
import Credentials from 'next-auth/providers/credentials';
import { NextAuthConfig } from 'next-auth';

import { prisma } from '@/lib/db/prisma';
import { verifyPassword } from '@/lib/auth/password';
import { loginSchema } from '@/lib/validation/auth';
import { addTokenToSession, addUserToToken } from '@/lib/auth/session';

export async function authorizeCredentials(
  rawCredentials: Record<string, unknown>,
): Promise<{ id: string; email: string; name: string; role: Role } | null> {
  const parsed = loginSchema.safeParse(rawCredentials);
  if (!parsed.success) {
    return null;
  }

  const normalizedEmail = parsed.data.email.toLowerCase();
  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (!user || !user.isActive) {
    return null;
  }

  const validPassword = await verifyPassword(parsed.data.password, user.passwordHash);
  if (!validPassword) {
    return null;
  }

  return {
    id: user.id,
    email: user.email,
    name: user.fullName,
    role: user.role,
  };
}

export const authConfig: NextAuthConfig = {
  session: {
    strategy: 'jwt',
  },
  pages: {
    signIn: '/login',
  },
  providers: [
    Credentials({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(rawCredentials) {
        if (!rawCredentials) {
          return null;
        }
        return authorizeCredentials(rawCredentials as Record<string, unknown>);
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      return addUserToToken(token, user as { id: string; email?: string | null; name?: string | null; role?: Role } | undefined);
    },
    async session({ session, token }) {
      return addTokenToSession(session, token);
    },
  },
};
