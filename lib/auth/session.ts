import { Role } from '@prisma/client';
import { JWT } from 'next-auth/jwt';
import { Session } from 'next-auth';

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: Role;
};

type CallbackUser = {
  id: string;
  email?: string | null;
  name?: string | null;
  role?: Role;
};

export function addUserToToken(token: JWT, user?: CallbackUser): JWT {
  if (!user) {
    return token;
  }

  return {
    ...token,
    sub: user.id,
    email: user.email ?? token.email,
    name: user.name ?? token.name,
    role: user.role ?? (token.role as Role | undefined) ?? Role.SUBMITTER,
  };
}

export function addTokenToSession(session: Session, token: JWT): Session {
  const id = token.sub ?? '';
  const email = token.email ?? '';
  const name = token.name ?? '';
  const role = (token.role as Role | undefined) ?? Role.SUBMITTER;

  return {
    ...session,
    user: {
      ...session.user,
      id,
      email,
      name,
      role,
    },
  };
}
