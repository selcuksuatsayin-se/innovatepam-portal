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
}));

vi.mock('@/lib/ideas/storage', () => ({
  saveAttachmentFile: vi.fn(),
  removeAttachmentFile: vi.fn(),
}));

import { requireAuth } from '@/lib/auth/auth';
import { createIdeaWithOptionalAttachment, getActiveUserById } from '@/lib/ideas/repository';
import { saveAttachmentFile } from '@/lib/ideas/storage';
import { submitIdea } from '@/app/actions/ideas';

describe('submitIdea contract', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(requireAuth).mockResolvedValue({
      user: {
        id: 'submitter_1',
        email: 'submitter@epam.com',
        name: 'Submitter',
        role: Role.SUBMITTER,
      },
      expires: new Date(Date.now() + 60000).toISOString(),
    });
    vi.mocked(getActiveUserById).mockResolvedValue({
      id: 'submitter_1',
      role: Role.SUBMITTER,
      isActive: true,
      fullName: 'Submitter',
      email: 'submitter@epam.com',
    });
  });

  it('returns validation errors for invalid payload', async () => {
    const result = await submitIdea({
      title: '',
      description: '',
      category: IdeaCategory.PROCESS_IMPROVEMENT,
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.fieldErrors?.title).toBeTruthy();
      expect(result.fieldErrors?.description).toBeTruthy();
    }
  });

  it('allows admin users to create ideas', async () => {
    vi.mocked(requireAuth).mockResolvedValue({
      user: {
        id: 'admin_1',
        email: 'admin@epam.com',
        name: 'Admin',
        role: Role.ADMIN,
      },
      expires: new Date(Date.now() + 60000).toISOString(),
    });
    vi.mocked(getActiveUserById).mockResolvedValue({
      id: 'admin_1',
      role: Role.ADMIN,
      isActive: true,
      fullName: 'Admin',
      email: 'admin@epam.com',
    });
    vi.mocked(createIdeaWithOptionalAttachment).mockResolvedValue({
      idea: {
        id: 'idea_admin_1',
        title: 'Idea title',
        description: 'Idea description',
        category: IdeaCategory.TECHNOLOGY,
        status: IdeaStatus.PENDING,
        evaluationComment: null,
        evaluatedById: null,
        evaluatedAt: null,
        authorId: 'admin_1',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      attachment: null,
    });

    const result = await submitIdea({
      title: 'Idea title',
      description: 'Idea description',
      category: IdeaCategory.TECHNOLOGY,
    });

    expect(result).toEqual({
      success: true,
      ideaId: 'idea_admin_1',
      status: 'PENDING',
    });
  });

  it('creates idea and returns PENDING status on valid payload', async () => {
    vi.mocked(createIdeaWithOptionalAttachment).mockResolvedValue({
      idea: {
        id: 'idea_1',
        title: 'Idea title',
        description: 'Description',
        category: IdeaCategory.TECHNOLOGY,
        status: IdeaStatus.PENDING,
        evaluationComment: null,
        evaluatedById: null,
        evaluatedAt: null,
        authorId: 'submitter_1',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      attachment: null,
    });

    const result = await submitIdea({
      title: 'Idea title',
      description: 'Idea description',
      category: IdeaCategory.TECHNOLOGY,
    });

    expect(result).toEqual({
      success: true,
      ideaId: 'idea_1',
      status: 'PENDING',
    });
  });

  it('rejects invalid attachment type', async () => {
    const file = new File(['hello'], 'payload.exe', { type: 'application/x-msdownload' });

    const result = await submitIdea({
      title: 'Idea title',
      description: 'Idea description',
      category: IdeaCategory.TECHNOLOGY,
      attachment: file,
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.fieldErrors?.attachment).toMatch(/not allowed/i);
    }
  });

  it('persists valid attachment metadata', async () => {
    const file = new File(['pdf'], 'idea.pdf', { type: 'application/pdf' });
    vi.mocked(saveAttachmentFile).mockResolvedValue({
      storagePath: 'C:/uploads/ideas/file.pdf',
      storedFileName: 'file.pdf',
    });
    vi.mocked(createIdeaWithOptionalAttachment).mockResolvedValue({
      idea: {
        id: 'idea_2',
        title: 'Idea title',
        description: 'Description',
        category: IdeaCategory.TECHNOLOGY,
        status: IdeaStatus.PENDING,
        evaluationComment: null,
        evaluatedById: null,
        evaluatedAt: null,
        authorId: 'submitter_1',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      attachment: {
        id: 'att_1',
        ideaId: 'idea_2',
        originalFileName: 'idea.pdf',
        storedFileName: 'file.pdf',
        storagePath: 'C:/uploads/ideas/file.pdf',
        mimeType: 'application/pdf',
        sizeBytes: 3,
        createdAt: new Date(),
      },
    });

    const result = await submitIdea({
      title: 'Idea title',
      description: 'Idea description',
      category: IdeaCategory.TECHNOLOGY,
      attachment: file,
    });

    expect(saveAttachmentFile).toHaveBeenCalled();
    expect(result.success).toBe(true);
  });
});
