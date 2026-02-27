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
});
