import { IdeaCategory, IdeaStatus, Role } from '@prisma/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/auth/auth', () => ({
  requireAuth: vi.fn(),
  auth: vi.fn(),
}));

vi.mock('@/lib/ideas/repository', () => ({
  getActiveUserById: vi.fn(),
  createIdeaWithOptionalAttachment: vi.fn(),
  getIdeaById: vi.fn(),
  listIdeasForAdmin: vi.fn(),
  listIdeasForSubmitter: vi.fn(),
  getAttachmentById: vi.fn(),
}));

vi.mock('@/lib/ideas/storage', () => ({
  saveAttachmentFile: vi.fn(),
  removeAttachmentFile: vi.fn(),
  isSafeStoragePath: vi.fn(),
  readAttachmentFile: vi.fn(),
}));

import { auth, requireAuth } from '@/lib/auth/auth';
import { getAttachmentById, getIdeaById, listIdeasForAdmin, listIdeasForSubmitter } from '@/lib/ideas/repository';
import { isSafeStoragePath, readAttachmentFile } from '@/lib/ideas/storage';
import { getIdeaDetail, listAllIdeas, listMyIdeas } from '@/app/actions/ideas';
import { GET } from '@/app/api/ideas/attachments/[attachmentId]/route';

const sampleIdea = {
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
  evaluatedBy: null,
  attachment: null,
};

describe('idea access contracts', () => {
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
  });

  it('returns submitter-only ideas for listMyIdeas', async () => {
    vi.mocked(listIdeasForSubmitter).mockResolvedValue([sampleIdea]);

    const result = await listMyIdeas();

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.ideas).toHaveLength(1);
      expect(result.ideas[0]?.id).toBe('idea_1');
    }
  });

  it('denies submitter access to listAllIdeas', async () => {
    const result = await listAllIdeas();

    expect(result).toEqual({ success: false, formError: 'Only admins can access this page.' });
  });

  it('returns all ideas for admin listAllIdeas', async () => {
    vi.mocked(requireAuth).mockResolvedValue({
      user: {
        id: 'admin_1',
        email: 'admin@epam.com',
        name: 'Admin',
        role: Role.ADMIN,
      },
      expires: new Date(Date.now() + 60000).toISOString(),
    });
    vi.mocked(listIdeasForAdmin).mockResolvedValue([sampleIdea]);

    const result = await listAllIdeas();

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.ideas).toHaveLength(1);
    }
  });

  it('denies non-owner submitter detail access', async () => {
    vi.mocked(getIdeaById).mockResolvedValue({
      ...sampleIdea,
      authorId: 'submitter_2',
      author: {
        id: 'submitter_2',
        fullName: 'Two',
        email: 'two@epam.com',
        role: Role.SUBMITTER,
      },
    });

    const result = await getIdeaDetail('idea_1');

    expect(result).toEqual({ success: false, formError: 'Access denied.' });
  });

  it('allows admin detail access for any idea', async () => {
    vi.mocked(requireAuth).mockResolvedValue({
      user: {
        id: 'admin_1',
        email: 'admin@epam.com',
        name: 'Admin',
        role: Role.ADMIN,
      },
      expires: new Date(Date.now() + 60000).toISOString(),
    });
    vi.mocked(getIdeaById).mockResolvedValue(sampleIdea);

    const result = await getIdeaDetail('idea_1');

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.idea.id).toBe('idea_1');
    }
  });

  it('returns 403 for forbidden attachment access', async () => {
    vi.mocked(auth as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      user: {
        id: 'submitter_1',
        email: 'submitter@epam.com',
        name: 'Submitter',
        role: Role.SUBMITTER,
      },
      expires: new Date(Date.now() + 60000).toISOString(),
    });
    vi.mocked(getAttachmentById).mockResolvedValue({
      id: 'att_1',
      ideaId: 'idea_1',
      originalFileName: 'idea.pdf',
      storedFileName: 'stored.pdf',
      storagePath: 'C:/uploads/ideas/stored.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 10,
      createdAt: new Date(),
      idea: {
        id: 'idea_1',
        authorId: 'submitter_2',
        author: {
          id: 'submitter_2',
          role: Role.SUBMITTER,
        },
      },
    });

    const response = await GET(new Request('http://localhost/api/ideas/attachments/att_1'), {
      params: Promise.resolve({ attachmentId: 'att_1' }),
    });

    expect(response.status).toBe(403);
  });

  it('returns 200 for authorized attachment access', async () => {
    vi.mocked(auth as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      user: {
        id: 'admin_1',
        email: 'admin@epam.com',
        name: 'Admin',
        role: Role.ADMIN,
      },
      expires: new Date(Date.now() + 60000).toISOString(),
    });
    vi.mocked(getAttachmentById).mockResolvedValue({
      id: 'att_1',
      ideaId: 'idea_1',
      originalFileName: 'idea.pdf',
      storedFileName: 'stored.pdf',
      storagePath: 'C:/uploads/ideas/stored.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 10,
      createdAt: new Date(),
      idea: {
        id: 'idea_1',
        authorId: 'submitter_2',
        author: {
          id: 'submitter_2',
          role: Role.SUBMITTER,
        },
      },
    });
    vi.mocked(isSafeStoragePath).mockReturnValue(true);
    vi.mocked(readAttachmentFile).mockResolvedValue(Buffer.from('pdf'));

    const response = await GET(new Request('http://localhost/api/ideas/attachments/att_1'), {
      params: Promise.resolve({ attachmentId: 'att_1' }),
    });

    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toBe('application/pdf');
  });

  it('returns 404 when attachment storage path is unsafe', async () => {
    vi.mocked(auth as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      user: {
        id: 'admin_1',
        email: 'admin@epam.com',
        name: 'Admin',
        role: Role.ADMIN,
      },
      expires: new Date(Date.now() + 60000).toISOString(),
    });
    vi.mocked(getAttachmentById).mockResolvedValue({
      id: 'att_2',
      ideaId: 'idea_1',
      originalFileName: 'idea.pdf',
      storedFileName: 'stored.pdf',
      storagePath: '../outside.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 10,
      createdAt: new Date(),
      idea: {
        id: 'idea_1',
        authorId: 'submitter_2',
        author: {
          id: 'submitter_2',
          role: Role.SUBMITTER,
        },
      },
    });
    vi.mocked(isSafeStoragePath).mockReturnValue(false);

    const response = await GET(new Request('http://localhost/api/ideas/attachments/att_2'), {
      params: Promise.resolve({ attachmentId: 'att_2' }),
    });

    expect(response.status).toBe(404);
    expect(readAttachmentFile).not.toHaveBeenCalled();
  });
});
