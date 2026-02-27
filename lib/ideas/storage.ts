import path from 'path';
import { mkdir, readFile, rm, writeFile } from 'fs/promises';
import { randomUUID } from 'crypto';

const UPLOAD_ROOT = path.join(process.cwd(), 'uploads', 'ideas');

function sanitizeFileName(fileName: string): string {
  return fileName
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^a-zA-Z0-9._-]/g, '')
    .slice(0, 120);
}

export function getAttachmentPath(storedFileName: string): string {
  return path.join(UPLOAD_ROOT, storedFileName);
}

export async function saveAttachmentFile(file: File): Promise<{ storagePath: string; storedFileName: string }> {
  const sanitizedOriginal = sanitizeFileName(file.name || 'attachment');
  const storedFileName = `${randomUUID()}-${sanitizedOriginal || 'attachment'}`;
  const storagePath = getAttachmentPath(storedFileName);

  await mkdir(UPLOAD_ROOT, { recursive: true });

  const unknownFile = file as File & {
    arrayBuffer?: () => Promise<ArrayBuffer>;
    text?: () => Promise<string>;
  };

  let buffer: Buffer;
  if (typeof unknownFile.arrayBuffer === 'function') {
    buffer = Buffer.from(await unknownFile.arrayBuffer());
  } else if (typeof unknownFile.text === 'function') {
    buffer = Buffer.from(await unknownFile.text());
  } else {
    throw new Error('Unable to read attachment payload.');
  }

  await writeFile(storagePath, buffer);

  return { storagePath, storedFileName };
}

export async function readAttachmentFile(storagePath: string): Promise<Buffer> {
  return readFile(storagePath);
}

export async function removeAttachmentFile(storagePath: string): Promise<void> {
  await rm(storagePath, { force: true });
}

export function isSafeStoragePath(storagePath: string): boolean {
  const normalizedRoot = path.resolve(UPLOAD_ROOT);
  const normalizedTarget = path.resolve(storagePath);

  return normalizedTarget.startsWith(`${normalizedRoot}${path.sep}`) || normalizedTarget === normalizedRoot;
}
