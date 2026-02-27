import path from 'path';
import { afterEach, describe, expect, it } from 'vitest';

import { getAttachmentPath, isSafeStoragePath, readAttachmentFile, removeAttachmentFile, saveAttachmentFile } from '@/lib/ideas/storage';

function createMockFile(content: string, fileName: string, mimeType: string): File {
  const buffer = Buffer.from(content);

  return {
    name: fileName,
    type: mimeType,
    size: buffer.byteLength,
    arrayBuffer: async () => buffer,
  } as unknown as File;
}

describe('idea storage helpers', () => {
  const savedPaths: string[] = [];

  afterEach(async () => {
    for (const storagePath of savedPaths.splice(0)) {
      await removeAttachmentFile(storagePath);
    }
  });

  it('saves and reads attachment file', async () => {
    const file = createMockFile('hello world', 'idea.pdf', 'application/pdf');

    const saved = await saveAttachmentFile(file);
    savedPaths.push(saved.storagePath);

    const content = await readAttachmentFile(saved.storagePath);

    expect(content.toString()).toBe('hello world');
  });

  it('removes attachment file without throwing', async () => {
    const file = createMockFile('data', 'idea.pdf', 'application/pdf');
    const saved = await saveAttachmentFile(file);

    await expect(removeAttachmentFile(saved.storagePath)).resolves.toBeUndefined();
  });

  it('detects unsafe storage paths', () => {
    const unsafePath = path.join(process.cwd(), 'outside', 'bad.pdf');

    expect(isSafeStoragePath(unsafePath)).toBe(false);
  });

  it('builds attachment path in uploads folder', () => {
    const storagePath = getAttachmentPath('abc.pdf');

    expect(storagePath).toContain(path.join('uploads', 'ideas'));
  });

  it('allows safe storage paths under uploads root', () => {
    const safePath = getAttachmentPath('nested/file.pdf');

    expect(isSafeStoragePath(safePath)).toBe(true);
  });

  it('rejects traversal-like storage paths', () => {
    const traversalPath = getAttachmentPath('../outside.pdf');

    expect(isSafeStoragePath(traversalPath)).toBe(false);
  });

  it('throws when file payload cannot be read', async () => {
    const invalidFile = {
      name: 'broken.pdf',
      type: 'application/pdf',
      size: 10,
    } as unknown as File;

    await expect(saveAttachmentFile(invalidFile)).rejects.toThrow(/unable to read attachment payload/i);
  });

  it('throws when reading a missing storage file', async () => {
    const missingPath = getAttachmentPath('missing-file.pdf');

    await expect(readAttachmentFile(missingPath)).rejects.toThrow();
  });
});
