'use server';

import { IdeaCategory, IdeaStatus, Role } from '@prisma/client';

import { requireAuth } from '@/lib/auth/auth';
import { assertIdeaAccess, assertIdeaStatusTransition } from '@/lib/ideas/guards';
import {
  createIdeaWithOptionalAttachment,
  getActiveUserById,
  getIdeaById,
  listIdeasForAdmin,
  listIdeasForSubmitter,
  updateIdeaEvaluation,
} from '@/lib/ideas/repository';
import { removeAttachmentFile, saveAttachmentFile } from '@/lib/ideas/storage';
import { evaluateIdeaSchema, submitIdeaSchema, validateAttachmentFile } from '@/lib/validation/ideas';

export type SubmitIdeaPayload = {
  title: string;
  description: string;
  category: IdeaCategory;
  attachment?: File | null;
};

export type SubmitIdeaResult =
  | { success: true; ideaId: string; status: IdeaStatus }
  | { success: false; fieldErrors?: Record<string, string>; formError?: string };

export type EvaluateIdeaPayload = {
  ideaId: string;
  nextStatus: Exclude<IdeaStatus, 'PENDING'>;
  evaluationComment?: string;
};

export type EvaluateIdeaResult =
  | {
      success: true;
      ideaId: string;
      status: IdeaStatus;
      evaluationComment: string | null;
      evaluatedAt: Date;
    }
  | {
      success: false;
      fieldErrors?: Record<string, string>;
      formError?: string;
    };

type IdeaListEntry = {
  id: string;
  title: string;
  category: IdeaCategory;
  status: IdeaStatus;
  evaluationComment: string | null;
  evaluatedAt: Date | null;
  evaluatedBy: {
    id: string;
    fullName: string;
    email: string;
  } | null;
  createdAt: Date;
  author: {
    id: string;
    fullName: string;
    email: string;
  };
  attachment: {
    id: string;
    originalFileName: string;
  } | null;
};

type ListResult =
  | {
      success: true;
      ideas: IdeaListEntry[];
    }
  | {
      success: false;
      formError: string;
    };

export type IdeaDetailResult =
  | {
      success: true;
      idea: {
        id: string;
        title: string;
        description: string;
        category: IdeaCategory;
        status: IdeaStatus;
        evaluationComment: string | null;
        evaluatedAt: Date | null;
        evaluatedBy: {
          id: string;
          fullName: string;
          email: string;
          role: Role;
        } | null;
        createdAt: Date;
        author: {
          id: string;
          fullName: string;
          email: string;
        };
        attachment: {
          id: string;
          originalFileName: string;
          mimeType: string;
          sizeBytes: number;
        } | null;
      };
    }
  | {
      success: false;
      formError: string;
    };

function mapIdeaListEntry(item: Awaited<ReturnType<typeof listIdeasForSubmitter>>[number]): IdeaListEntry {
  return {
    id: item.id,
    title: item.title,
    category: item.category,
    status: item.status,
    evaluationComment: item.evaluationComment,
    evaluatedAt: item.evaluatedAt,
    evaluatedBy: item.evaluatedBy
      ? {
          id: item.evaluatedBy.id,
          fullName: item.evaluatedBy.fullName,
          email: item.evaluatedBy.email,
        }
      : null,
    createdAt: item.createdAt,
    author: {
      id: item.author.id,
      fullName: item.author.fullName,
      email: item.author.email,
    },
    attachment: item.attachment
      ? {
          id: item.attachment.id,
          originalFileName: item.attachment.originalFileName,
        }
      : null,
  };
}

export async function evaluateIdea(payload: EvaluateIdeaPayload): Promise<EvaluateIdeaResult> {
  const session = await requireAuth();

  if (session.user.role !== Role.ADMIN) {
    return { success: false, formError: 'Only admins can evaluate ideas.' };
  }

  const actor = await getActiveUserById(session.user.id);
  if (!actor || !actor.isActive) {
    return { success: false, formError: 'Your account is not active.' };
  }

  const parsed = evaluateIdeaSchema.safeParse(payload);
  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors;

    return {
      success: false,
      fieldErrors: {
        ideaId: fieldErrors.ideaId?.[0] ?? '',
        nextStatus: fieldErrors.nextStatus?.[0] ?? '',
        evaluationComment: fieldErrors.evaluationComment?.[0] ?? '',
      },
      formError: 'Please fix validation errors.',
    };
  }

  const idea = await getIdeaById(parsed.data.ideaId);
  if (!idea) {
    return { success: false, formError: 'Idea not found.' };
  }

  try {
    assertIdeaStatusTransition(idea.status, parsed.data.nextStatus);
  } catch {
    return { success: false, formError: 'Invalid status transition.' };
  }

  const evaluatedAt = new Date();
  const updatedIdea = await updateIdeaEvaluation({
    ideaId: idea.id,
    currentStatus: idea.status,
    nextStatus: parsed.data.nextStatus,
    evaluationComment: parsed.data.evaluationComment ?? null,
    evaluatorId: session.user.id,
    evaluatedAt,
  });

  if (!updatedIdea) {
    return { success: false, formError: 'Idea state changed. Please refresh and try again.' };
  }

  return {
    success: true,
    ideaId: updatedIdea.id,
    status: updatedIdea.status,
    evaluationComment: updatedIdea.evaluationComment,
    evaluatedAt: updatedIdea.evaluatedAt ?? evaluatedAt,
  };
}

export async function submitIdea(payload: SubmitIdeaPayload): Promise<SubmitIdeaResult> {
  const session = await requireAuth();

  const canSubmitIdea = session.user.role === Role.SUBMITTER || session.user.role === Role.ADMIN;

  if (!canSubmitIdea) {
    return { success: false, formError: 'Only submitters and admins can create ideas.' };
  }

  const actor = await getActiveUserById(session.user.id);
  if (!actor || !actor.isActive) {
    return { success: false, formError: 'Your account is not active.' };
  }

  const parsed = submitIdeaSchema.safeParse({
    title: payload.title,
    description: payload.description,
    category: payload.category,
  });

  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors;

    return {
      success: false,
      fieldErrors: {
        title: fieldErrors.title?.[0] ?? '',
        description: fieldErrors.description?.[0] ?? '',
        category: fieldErrors.category?.[0] ?? '',
      },
      formError: 'Please fix validation errors.',
    };
  }

  const attachment = payload.attachment ?? null;
  let savedAttachment:
    | {
        storagePath: string;
        storedFileName: string;
        originalFileName: string;
        mimeType: string;
        sizeBytes: number;
      }
    | null = null;

  if (attachment && attachment.size > 0) {
    const attachmentError = validateAttachmentFile(attachment);
    if (attachmentError) {
      return { success: false, fieldErrors: { attachment: attachmentError }, formError: 'Please fix validation errors.' };
    }

    const persisted = await saveAttachmentFile(attachment);
    savedAttachment = {
      storagePath: persisted.storagePath,
      storedFileName: persisted.storedFileName,
      originalFileName: attachment.name,
      mimeType: attachment.type,
      sizeBytes: attachment.size,
    };
  }

  try {
    const created = await createIdeaWithOptionalAttachment({
      title: parsed.data.title,
      description: parsed.data.description,
      category: parsed.data.category,
      authorId: session.user.id,
      attachment: savedAttachment
        ? {
            originalFileName: savedAttachment.originalFileName,
            storedFileName: savedAttachment.storedFileName,
            storagePath: savedAttachment.storagePath,
            mimeType: savedAttachment.mimeType,
            sizeBytes: savedAttachment.sizeBytes,
          }
        : undefined,
    });

    return {
      success: true,
      ideaId: created.idea.id,
      status: IdeaStatus.PENDING,
    };
  } catch {
    if (savedAttachment) {
      await removeAttachmentFile(savedAttachment.storagePath);
    }

    return {
      success: false,
      formError: 'Unable to submit idea right now. Please try again.',
    };
  }
}

export async function listMyIdeas(): Promise<ListResult> {
  const session = await requireAuth();

  if (session.user.role !== Role.SUBMITTER) {
    return { success: false, formError: 'Only submitters can access this page.' };
  }

  const ideas = await listIdeasForSubmitter(session.user.id);
  return {
    success: true,
    ideas: ideas.map(mapIdeaListEntry),
  };
}

export async function listAllIdeas(): Promise<ListResult> {
  const session = await requireAuth();

  if (session.user.role !== Role.ADMIN) {
    return { success: false, formError: 'Only admins can access this page.' };
  }

  const ideas = await listIdeasForAdmin();
  return {
    success: true,
    ideas: ideas.map(mapIdeaListEntry),
  };
}

export async function getIdeaDetail(ideaId: string): Promise<IdeaDetailResult> {
  const session = await requireAuth();

  const idea = await getIdeaById(ideaId);

  if (!idea) {
    return { success: false, formError: 'Idea not found.' };
  }

  try {
    assertIdeaAccess(session, idea.authorId);
  } catch {
    return { success: false, formError: 'Access denied.' };
  }

  return {
    success: true,
    idea: {
      id: idea.id,
      title: idea.title,
      description: idea.description,
      category: idea.category,
      status: idea.status,
      evaluationComment: idea.evaluationComment,
      evaluatedAt: idea.evaluatedAt,
      evaluatedBy: idea.evaluatedBy
        ? {
            id: idea.evaluatedBy.id,
            fullName: idea.evaluatedBy.fullName,
            email: idea.evaluatedBy.email,
            role: idea.evaluatedBy.role,
          }
        : null,
      createdAt: idea.createdAt,
      author: {
        id: idea.author.id,
        fullName: idea.author.fullName,
        email: idea.author.email,
      },
      attachment: idea.attachment
        ? {
            id: idea.attachment.id,
            originalFileName: idea.attachment.originalFileName,
            mimeType: idea.attachment.mimeType,
            sizeBytes: idea.attachment.sizeBytes,
          }
        : null,
    },
  };
}
