import { IdeaCategory, IdeaStatus } from '@prisma/client';

export const MAX_IDEA_TITLE_LENGTH = 200;
export const MAX_IDEA_DESCRIPTION_LENGTH = 5000;
export const MAX_EVALUATION_COMMENT_LENGTH = 1000;
export const MAX_ATTACHMENT_SIZE_BYTES = 5 * 1024 * 1024;

export const IDEA_CATEGORIES = [
  IdeaCategory.PROCESS_IMPROVEMENT,
  IdeaCategory.PRODUCT_INNOVATION,
  IdeaCategory.COST_REDUCTION,
  IdeaCategory.CUSTOMER_EXPERIENCE,
  IdeaCategory.TECHNOLOGY,
  IdeaCategory.OTHER,
] as const;

export const IDEA_CATEGORY_LABELS: Record<IdeaCategory, string> = {
  [IdeaCategory.PROCESS_IMPROVEMENT]: 'Process Improvement',
  [IdeaCategory.PRODUCT_INNOVATION]: 'Product Innovation',
  [IdeaCategory.COST_REDUCTION]: 'Cost Reduction',
  [IdeaCategory.CUSTOMER_EXPERIENCE]: 'Customer Experience',
  [IdeaCategory.TECHNOLOGY]: 'Technology',
  [IdeaCategory.OTHER]: 'Other',
};

export const INITIAL_IDEA_STATUS = IdeaStatus.PENDING;

export const FINAL_IDEA_STATUSES = [IdeaStatus.ACCEPTED, IdeaStatus.REJECTED] as const;

export const EVALUATION_TARGET_STATUSES = [IdeaStatus.UNDER_REVIEW, IdeaStatus.ACCEPTED, IdeaStatus.REJECTED] as const;

export const IDEA_STATUS_TRANSITIONS: Record<IdeaStatus, readonly IdeaStatus[]> = {
  [IdeaStatus.PENDING]: [IdeaStatus.UNDER_REVIEW],
  [IdeaStatus.UNDER_REVIEW]: [IdeaStatus.ACCEPTED, IdeaStatus.REJECTED],
  [IdeaStatus.ACCEPTED]: [],
  [IdeaStatus.REJECTED]: [],
};

export const ALLOWED_ATTACHMENT_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/png',
  'image/jpg',
  'image/jpeg',
] as const;

export const ALLOWED_ATTACHMENT_EXTENSIONS = ['pdf', 'docx', 'png', 'jpg', 'jpeg'] as const;
