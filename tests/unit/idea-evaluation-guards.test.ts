import { IdeaStatus } from '@prisma/client';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/auth/auth', () => ({
  requireAuth: vi.fn(),
}));

import { assertIdeaStatusTransition, canTransitionIdeaStatus } from '@/lib/ideas/guards';

describe('idea evaluation guard helpers', () => {
  it('returns true only for allowed transitions', () => {
    expect(canTransitionIdeaStatus(IdeaStatus.PENDING, IdeaStatus.UNDER_REVIEW)).toBe(true);
    expect(canTransitionIdeaStatus(IdeaStatus.UNDER_REVIEW, IdeaStatus.ACCEPTED)).toBe(true);
    expect(canTransitionIdeaStatus(IdeaStatus.REJECTED, IdeaStatus.UNDER_REVIEW)).toBe(false);
  });

  it('throws INVALID_TRANSITION for disallowed move', () => {
    expect(() => assertIdeaStatusTransition(IdeaStatus.PENDING, IdeaStatus.ACCEPTED)).toThrow('INVALID_TRANSITION');
  });
});
