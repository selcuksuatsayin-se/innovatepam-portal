import { IdeaStatus, Role } from '@prisma/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/auth/auth', () => ({
  requireAuth: vi.fn(),
}));

vi.mock('@/lib/ideas/repository', () => ({
  getActiveUserById: vi.fn(),
  getIdeaById: vi.fn(),
  updateIdeaEvaluation: vi.fn(),
  createIdeaWithOptionalAttachment: vi.fn(),
  listIdeasForAdmin: vi.fn(),
  listIdeasForSubmitter: vi.fn(),
}));

import { requireAuth } from '@/lib/auth/auth';
import { evaluateIdea } from '@/app/actions/ideas';

describe('evaluation mutation access contracts', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('forbids submitter from evaluating', async () => {
    vi.mocked(requireAuth).mockResolvedValue({
      user: {
        id: 'submitter_1',
        email: 'submitter@epam.com',
        name: 'Submitter One',
        role: Role.SUBMITTER,
      },
      expires: new Date(Date.now() + 60_000).toISOString(),
    });

    const result = await evaluateIdea({
      ideaId: 'idea_1',
      nextStatus: IdeaStatus.UNDER_REVIEW,
    });

    expect(result).toEqual({ success: false, formError: 'Only admins can evaluate ideas.' });
  });

  it('propagates unauthenticated access as unauthorized', async () => {
    vi.mocked(requireAuth).mockRejectedValue(new Error('UNAUTHORIZED'));

    await expect(
      evaluateIdea({
        ideaId: 'idea_1',
        nextStatus: IdeaStatus.UNDER_REVIEW,
      }),
    ).rejects.toThrow('UNAUTHORIZED');
  });
});
