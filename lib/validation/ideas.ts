import { z } from 'zod';

import {
  ALLOWED_ATTACHMENT_EXTENSIONS,
  ALLOWED_ATTACHMENT_MIME_TYPES,
  IDEA_CATEGORIES,
  MAX_ATTACHMENT_SIZE_BYTES,
  MAX_IDEA_DESCRIPTION_LENGTH,
  MAX_IDEA_TITLE_LENGTH,
} from '@/lib/ideas/constants';

const categoryEnum = z.enum(IDEA_CATEGORIES);

export const submitIdeaSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title is required.')
    .max(MAX_IDEA_TITLE_LENGTH, `Title must be ${MAX_IDEA_TITLE_LENGTH} characters or fewer.`),
  description: z
    .string()
    .trim()
    .min(1, 'Description is required.')
    .max(MAX_IDEA_DESCRIPTION_LENGTH, `Description must be ${MAX_IDEA_DESCRIPTION_LENGTH} characters or fewer.`),
  category: categoryEnum,
});

export type SubmitIdeaInput = z.infer<typeof submitIdeaSchema>;

function fileExtension(fileName: string): string {
  const parts = fileName.split('.');
  if (parts.length < 2) {
    return '';
  }
  return parts[parts.length - 1]!.toLowerCase();
}

export function validateAttachmentFile(file: File): string | null {
  if (file.size > MAX_ATTACHMENT_SIZE_BYTES) {
    return 'Attachment must be 5 MB or smaller.';
  }

  const extension = fileExtension(file.name);
  if (!ALLOWED_ATTACHMENT_EXTENSIONS.includes(extension as (typeof ALLOWED_ATTACHMENT_EXTENSIONS)[number])) {
    return 'Attachment type is not allowed.';
  }

  if (!ALLOWED_ATTACHMENT_MIME_TYPES.includes(file.type as (typeof ALLOWED_ATTACHMENT_MIME_TYPES)[number])) {
    return 'Attachment type is not allowed.';
  }

  return null;
}
