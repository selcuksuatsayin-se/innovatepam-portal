import { Role } from '@prisma/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/db/prisma', () => ({
  prisma: {
    idea: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
    },
    ideaAttachment: {
      findUnique: vi.fn(),
    },
    user: {
      findUnique: vi.fn(),
    },
    $transaction: vi.fn(),
  },
}));

import { prisma } from '@/lib/db/prisma';
import {
  getActiveUserById,
  getAttachmentById,
  getIdeaById,
  isAdminRole,
  listIdeasForAdmin,
  listIdeasForSubmitter,
  updateIdeaEvaluation,
} from '@/lib/ideas/repository';

describe('idea repository helpers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('requests submitter-scoped ideas sorted desc', async () => {
    vi.mocked(prisma.idea.findMany).mockResolvedValue([]);

    await listIdeasForSubmitter('submitter_1');

    expect(prisma.idea.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { authorId: 'submitter_1' },
        include: {
          attachment: true,
          author: {
            select: {
              id: true,
              fullName: true,
              email: true,
            },
          },
          evaluatedBy: {
            select: {
              id: true,
              fullName: true,
              email: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
    );
  });

  it('requests all ideas sorted desc for admin', async () => {
    vi.mocked(prisma.idea.findMany).mockResolvedValue([]);

    await listIdeasForAdmin();

    expect(prisma.idea.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        include: {
          attachment: true,
          author: {
            select: {
              id: true,
              fullName: true,
              email: true,
            },
          },
          evaluatedBy: {
            select: {
              id: true,
              fullName: true,
              email: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
    );
  });

  it('fetches active user by id with expected fields', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValue(null);

    await getActiveUserById('user_1');

    expect(prisma.user.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'user_1' },
      }),
    );
  });

  it('detects admin role correctly', () => {
    expect(isAdminRole(Role.ADMIN)).toBe(true);
    expect(isAdminRole(Role.SUBMITTER)).toBe(false);
  });

  it('requests detail query with author role and attachment included', async () => {
    vi.mocked(prisma.idea.findUnique).mockResolvedValue(null);

    await getIdeaById('idea_1');

    expect(prisma.idea.findUnique).toHaveBeenCalledWith({
      where: { id: 'idea_1' },
      include: {
        attachment: true,
        author: {
          select: {
            id: true,
            fullName: true,
            email: true,
            role: true,
          },
        },
        evaluatedBy: {
          select: {
            id: true,
            fullName: true,
            email: true,
            role: true,
          },
        },
      },
    });
  });

  it('requests attachment query with owning idea and author identity', async () => {
    vi.mocked(prisma.ideaAttachment.findUnique).mockResolvedValue(null);

    await getAttachmentById('attachment_1');

    expect(prisma.ideaAttachment.findUnique).toHaveBeenCalledWith({
      where: { id: 'attachment_1' },
      include: {
        idea: {
          select: {
            id: true,
            authorId: true,
            author: {
              select: {
                id: true,
                role: true,
              },
            },
          },
        },
      },
    });
  });

  it('atomically updates evaluation fields and returns updated idea', async () => {
    const updateMany = vi.fn().mockResolvedValue({ count: 1 });
    const findUnique = vi.fn().mockResolvedValue({ id: 'idea_1', status: 'UNDER_REVIEW' });

    vi.mocked(prisma.$transaction).mockImplementation(async (callback) =>
      callback({
        idea: {
          updateMany,
          findUnique,
        },
      } as never),
    );

    const result = await updateIdeaEvaluation({
      ideaId: 'idea_1',
      currentStatus: 'PENDING',
      nextStatus: 'UNDER_REVIEW',
      evaluationComment: null,
      evaluatorId: 'admin_1',
      evaluatedAt: new Date('2026-02-27T03:00:00.000Z'),
    });

    expect(updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'idea_1', status: 'PENDING' },
      }),
    );
    expect(findUnique).toHaveBeenCalledWith(expect.objectContaining({ where: { id: 'idea_1' } }));
    expect(result).toEqual({ id: 'idea_1', status: 'UNDER_REVIEW' });
  });

  it('returns null when atomic update precondition fails', async () => {
    const updateMany = vi.fn().mockResolvedValue({ count: 0 });
    const findUnique = vi.fn();

    vi.mocked(prisma.$transaction).mockImplementation(async (callback) =>
      callback({
        idea: {
          updateMany,
          findUnique,
        },
      } as never),
    );

    const result = await updateIdeaEvaluation({
      ideaId: 'idea_1',
      currentStatus: 'PENDING',
      nextStatus: 'UNDER_REVIEW',
      evaluationComment: null,
      evaluatorId: 'admin_1',
      evaluatedAt: new Date('2026-02-27T03:00:00.000Z'),
    });

    expect(result).toBeNull();
    expect(findUnique).not.toHaveBeenCalled();
  });
});
