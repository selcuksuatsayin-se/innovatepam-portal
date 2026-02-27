import { IdeaCategory, IdeaStatus, Role } from '@prisma/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/auth/auth', () => ({
  requireAuth: vi.fn(),
}));

vi.mock('@/lib/ideas/repository', () => ({
  getActiveUserById: vi.fn(),
  createIdeaWithOptionalAttachment: vi.fn(),
  getIdeaById: vi.fn(),
  listIdeasForAdmin: vi.fn(),
  listIdeasForSubmitter: vi.fn(),
  updateIdeaEvaluation: vi.fn(),
}));

import { requireAuth } from '@/lib/auth/auth';
import { getIdeaById, listIdeasForSubmitter } from '@/lib/ideas/repository';
import { getIdeaDetail, listMyIdeas } from '@/app/actions/ideas';

describe('idea read evaluation contracts', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(requireAuth).mockResolvedValue({
      user: {
        id: 'submitter_1',
        email: 'submitter@epam.com',
        name: 'Submitter One',
        role: Role.SUBMITTER,
      },
      expires: new Date(Date.now() + 60_000).toISOString(),
    });
  });

  it('returns evaluation fields for submitter list payload', async () => {
    vi.mocked(listIdeasForSubmitter).mockResolvedValue([
      {
        id: 'idea_1',
        title: 'Idea title',
        description: 'Description',
        category: IdeaCategory.TECHNOLOGY,
        status: IdeaStatus.UNDER_REVIEW,
        evaluationComment: 'Needs more details',
        evaluatedById: 'admin_1',
        evaluatedAt: new Date('2026-02-27T02:00:00.000Z'),
        authorId: 'submitter_1',
        createdAt: new Date(),
        updatedAt: new Date(),
        author: {
          id: 'submitter_1',
          fullName: 'Submitter One',
          email: 'submitter@epam.com',
        },
        evaluatedBy: {
          id: 'admin_1',
          fullName: 'Admin One',
          email: 'admin@epam.com',
        },
        attachment: null,
      },
    ]);

    const result = await listMyIdeas();

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.ideas[0]).toMatchObject({
        status: IdeaStatus.UNDER_REVIEW,
        evaluationComment: 'Needs more details',
      });
      expect(result.ideas[0]?.evaluatedAt).toBeInstanceOf(Date);
    }
  });

  it('returns evaluation metadata in idea detail payload', async () => {
    vi.mocked(getIdeaById).mockResolvedValue({
      id: 'idea_1',
      title: 'Idea title',
      description: 'Description',
      category: IdeaCategory.TECHNOLOGY,
      status: IdeaStatus.ACCEPTED,
      evaluationComment: 'Approved for pilot',
      evaluatedById: 'admin_1',
      evaluatedAt: new Date('2026-02-27T03:00:00.000Z'),
      authorId: 'submitter_1',
      createdAt: new Date(),
      updatedAt: new Date(),
      author: {
        id: 'submitter_1',
        fullName: 'Submitter One',
        email: 'submitter@epam.com',
        role: Role.SUBMITTER,
      },
      evaluatedBy: {
        id: 'admin_1',
        fullName: 'Admin One',
        email: 'admin@epam.com',
        role: Role.ADMIN,
      },
      attachment: null,
    });

    const result = await getIdeaDetail('idea_1');

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.idea.status).toBe(IdeaStatus.ACCEPTED);
      expect(result.idea.evaluationComment).toBe('Approved for pilot');
      expect(result.idea.evaluatedBy?.id).toBe('admin_1');
    }
  });
});
