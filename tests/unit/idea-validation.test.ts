import { IdeaCategory } from '@prisma/client';
import { describe, expect, it } from 'vitest';

import { submitIdeaSchema, validateAttachmentFile } from '@/lib/validation/ideas';

describe('idea validation rules', () => {
  it('accepts valid payload', () => {
    const parsed = submitIdeaSchema.safeParse({
      title: 'Improve process',
      description: 'This is a valid description',
      category: IdeaCategory.PROCESS_IMPROVEMENT,
    });

    expect(parsed.success).toBe(true);
  });

  it('rejects empty title', () => {
    const parsed = submitIdeaSchema.safeParse({
      title: '',
      description: 'Description',
      category: IdeaCategory.TECHNOLOGY,
    });

    expect(parsed.success).toBe(false);
  });

  it('rejects oversized attachment', () => {
    const oversized = new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'idea.pdf', { type: 'application/pdf' });

    const result = validateAttachmentFile(oversized);

    expect(result).toMatch(/5 mb or smaller/i);
  });

  it('rejects unsupported attachment extension', () => {
    const file = new File(['hello'], 'idea.txt', { type: 'text/plain' });

    const result = validateAttachmentFile(file);

    expect(result).toMatch(/not allowed/i);
  });

  it('accepts valid attachment', () => {
    const file = new File(['hello'], 'idea.pdf', { type: 'application/pdf' });

    const result = validateAttachmentFile(file);

    expect(result).toBeNull();
  });
});
