import { IdeaStatus } from '@prisma/client';
import { describe, expect, it } from 'vitest';

import { vi } from 'vitest';

vi.mock('@/lib/auth/auth', () => ({
  requireAuth: vi.fn(),
}));

import { canTransitionIdeaStatus } from '@/lib/ideas/guards';
import { evaluateIdeaSchema } from '@/lib/validation/ideas';

describe('idea evaluation validation', () => {
  it('allows only configured status transitions', () => {
    expect(canTransitionIdeaStatus(IdeaStatus.PENDING, IdeaStatus.UNDER_REVIEW)).toBe(true);
    expect(canTransitionIdeaStatus(IdeaStatus.UNDER_REVIEW, IdeaStatus.ACCEPTED)).toBe(true);
    expect(canTransitionIdeaStatus(IdeaStatus.UNDER_REVIEW, IdeaStatus.REJECTED)).toBe(true);
    expect(canTransitionIdeaStatus(IdeaStatus.PENDING, IdeaStatus.ACCEPTED)).toBe(false);
    expect(canTransitionIdeaStatus(IdeaStatus.ACCEPTED, IdeaStatus.UNDER_REVIEW)).toBe(false);
  });

  it('requires feedback for accepted and rejected statuses', () => {
    const accepted = evaluateIdeaSchema.safeParse({
      ideaId: 'idea_1',
      nextStatus: IdeaStatus.ACCEPTED,
      evaluationComment: '',
    });

    const rejected = evaluateIdeaSchema.safeParse({
      ideaId: 'idea_1',
      nextStatus: IdeaStatus.REJECTED,
    });

    expect(accepted.success).toBe(false);
    expect(rejected.success).toBe(false);
  });

  it('allows transition to under review without feedback', () => {
    const parsed = evaluateIdeaSchema.safeParse({
      ideaId: 'idea_1',
      nextStatus: IdeaStatus.UNDER_REVIEW,
    });

    expect(parsed.success).toBe(true);
  });
});
