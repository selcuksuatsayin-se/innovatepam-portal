import { IdeaStatus, Role } from '@prisma/client';
import { Session } from 'next-auth';

import { requireAuth } from '@/lib/auth/auth';
import { IDEA_STATUS_TRANSITIONS } from '@/lib/ideas/constants';

export async function requireRole(requiredRole: Role): Promise<Session> {
  const session = await requireAuth();

  if (session.user.role !== requiredRole) {
    throw new Error('FORBIDDEN');
  }

  return session;
}

export function canAccessIdea(session: Session, authorId: string): boolean {
  if (session.user.role === Role.ADMIN) {
    return true;
  }

  return session.user.id === authorId;
}

export function assertIdeaAccess(session: Session, authorId: string) {
  if (!canAccessIdea(session, authorId)) {
    throw new Error('FORBIDDEN');
  }
}

export function canTransitionIdeaStatus(currentStatus: IdeaStatus, nextStatus: IdeaStatus): boolean {
  return IDEA_STATUS_TRANSITIONS[currentStatus].includes(nextStatus);
}

export function assertIdeaStatusTransition(currentStatus: IdeaStatus, nextStatus: IdeaStatus) {
  if (!canTransitionIdeaStatus(currentStatus, nextStatus)) {
    throw new Error('INVALID_TRANSITION');
  }
}
