import { IdeaCategory, IdeaStatus, Prisma, Role } from '@prisma/client';

import { prisma } from '@/lib/db/prisma';

type CreateIdeaInput = {
  title: string;
  description: string;
  category: IdeaCategory;
  authorId: string;
  attachment?: {
    originalFileName: string;
    storedFileName: string;
    storagePath: string;
    mimeType: string;
    sizeBytes: number;
  };
};

export async function getActiveUserById(userId: string) {
  return prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      role: true,
      isActive: true,
      fullName: true,
      email: true,
    },
  });
}

export async function createIdeaWithOptionalAttachment(input: CreateIdeaInput) {
  return prisma.$transaction(async (tx) => {
    const idea = await tx.idea.create({
      data: {
        title: input.title,
        description: input.description,
        category: input.category,
        status: IdeaStatus.PENDING,
        authorId: input.authorId,
      },
    });

    let attachment = null;

    if (input.attachment) {
      attachment = await tx.ideaAttachment.create({
        data: {
          ideaId: idea.id,
          originalFileName: input.attachment.originalFileName,
          storedFileName: input.attachment.storedFileName,
          storagePath: input.attachment.storagePath,
          mimeType: input.attachment.mimeType,
          sizeBytes: input.attachment.sizeBytes,
        },
      });
    }

    return { idea, attachment };
  });
}

export async function listIdeasForSubmitter(authorId: string) {
  return prisma.idea.findMany({
    where: { authorId },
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
  });
}

export async function listIdeasForAdmin() {
  return prisma.idea.findMany({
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
  });
}

export async function getIdeaById(ideaId: string) {
  return prisma.idea.findUnique({
    where: { id: ideaId },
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
}

export async function updateIdeaEvaluation(input: {
  ideaId: string;
  currentStatus: IdeaStatus;
  nextStatus: IdeaStatus;
  evaluationComment: string | null;
  evaluatorId: string;
  evaluatedAt: Date;
}) {
  return prisma.$transaction(async (tx) => {
    const updateResult = await tx.idea.updateMany({
      where: {
        id: input.ideaId,
        status: input.currentStatus,
      },
      data: {
        status: input.nextStatus,
        evaluationComment: input.evaluationComment,
        evaluatedById: input.evaluatorId,
        evaluatedAt: input.evaluatedAt,
      },
    });

    if (updateResult.count === 0) {
      return null;
    }

    return tx.idea.findUnique({
      where: { id: input.ideaId },
      include: {
        author: {
          select: {
            id: true,
            fullName: true,
            email: true,
            role: true,
          },
        },
        attachment: true,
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
}

export async function getAttachmentById(attachmentId: string) {
  return prisma.ideaAttachment.findUnique({
    where: { id: attachmentId },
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
}

export type IdeaListItem = Prisma.PromiseReturnType<typeof listIdeasForSubmitter>[number];
export type AdminIdeaListItem = Prisma.PromiseReturnType<typeof listIdeasForAdmin>[number];
export type IdeaDetailItem = Prisma.PromiseReturnType<typeof getIdeaById>;
export type AttachmentWithIdea = Prisma.PromiseReturnType<typeof getAttachmentById>;

export function isAdminRole(role: Role): boolean {
  return role === Role.ADMIN;
}
