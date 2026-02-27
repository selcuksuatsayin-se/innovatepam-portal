import { IdeaCategory, IdeaStatus, Role } from '@prisma/client';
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
import { getActiveUserById, getIdeaById, updateIdeaEvaluation } from '@/lib/ideas/repository';
import { evaluateIdea } from '@/app/actions/ideas';

describe('evaluateIdea contract', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(requireAuth).mockResolvedValue({
      user: {
        id: 'admin_1',
        email: 'admin@epam.com',
        name: 'Admin One',
        role: Role.ADMIN,
      },
      expires: new Date(Date.now() + 60_000).toISOString(),
    });
    vi.mocked(getActiveUserById).mockResolvedValue({
      id: 'admin_1',
      role: Role.ADMIN,
      isActive: true,
      fullName: 'Admin One',
      email: 'admin@epam.com',
    });
  });

  it('denies non-admin users', async () => {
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

  it('rejects invalid status transition', async () => {
    vi.mocked(getIdeaById).mockResolvedValue({
      id: 'idea_1',
      title: 'Title',
      description: 'Description',
      category: IdeaCategory.TECHNOLOGY,
      status: IdeaStatus.PENDING,
      evaluationComment: null,
      evaluatedById: null,
      evaluatedAt: null,
      authorId: 'submitter_1',
      createdAt: new Date(),
      updatedAt: new Date(),
      author: {
        id: 'submitter_1',
        fullName: 'Submitter One',
        email: 'submitter@epam.com',
        role: Role.SUBMITTER,
      },
      attachment: null,
      evaluatedBy: null,
    });

    const result = await evaluateIdea({
      ideaId: 'idea_1',
      nextStatus: IdeaStatus.ACCEPTED,
      evaluationComment: 'Approved directly.',
    });

    expect(result).toEqual({ success: false, formError: 'Invalid status transition.' });
  });

  it('requires feedback for final decision statuses', async () => {
    const result = await evaluateIdea({
      ideaId: 'idea_1',
      nextStatus: IdeaStatus.ACCEPTED,
      evaluationComment: '',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.formError).toBe('Please fix validation errors.');
      expect(result.fieldErrors?.evaluationComment).toMatch(/required/i);
    }
  });

  it('returns persisted evaluation payload for valid transition', async () => {
    vi.mocked(getIdeaById).mockResolvedValue({
      id: 'idea_1',
      title: 'Title',
      description: 'Description',
      category: IdeaCategory.TECHNOLOGY,
      status: IdeaStatus.UNDER_REVIEW,
      evaluationComment: null,
      evaluatedById: null,
      evaluatedAt: null,
      authorId: 'submitter_1',
      createdAt: new Date(),
      updatedAt: new Date(),
      author: {
        id: 'submitter_1',
        fullName: 'Submitter One',
        email: 'submitter@epam.com',
        role: Role.SUBMITTER,
      },
      attachment: null,
      evaluatedBy: null,
    });

    vi.mocked(updateIdeaEvaluation).mockResolvedValue({
      id: 'idea_1',
      title: 'Title',
      description: 'Description',
      category: IdeaCategory.TECHNOLOGY,
      status: IdeaStatus.ACCEPTED,
      evaluationComment: 'Strong business case.',
      evaluatedById: 'admin_1',
      evaluatedAt: new Date('2026-02-27T01:00:00.000Z'),
      authorId: 'submitter_1',
      createdAt: new Date(),
      updatedAt: new Date(),
      author: {
        id: 'submitter_1',
        fullName: 'Submitter One',
        email: 'submitter@epam.com',
        role: Role.SUBMITTER,
      },
      attachment: null,
      evaluatedBy: {
        id: 'admin_1',
        fullName: 'Admin One',
        email: 'admin@epam.com',
        role: Role.ADMIN,
      },
    });

    const result = await evaluateIdea({
      ideaId: 'idea_1',
      nextStatus: IdeaStatus.ACCEPTED,
      evaluationComment: 'Strong business case.',
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result).toMatchObject({
        ideaId: 'idea_1',
        status: IdeaStatus.ACCEPTED,
        evaluationComment: 'Strong business case.',
      });
    }
  });
});
