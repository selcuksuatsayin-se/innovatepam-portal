import { NextResponse } from 'next/server';
import { Role } from '@prisma/client';

import { auth } from '@/lib/auth/auth';
import { getAttachmentById } from '@/lib/ideas/repository';
import { isSafeStoragePath, readAttachmentFile } from '@/lib/ideas/storage';

type RouteParams = {
  params: Promise<{
    attachmentId: string;
  }>;
};

export async function GET(_: Request, { params }: RouteParams) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const { attachmentId } = await params;
  const attachment = await getAttachmentById(attachmentId);

  if (!attachment) {
    return NextResponse.json({ message: 'Not found' }, { status: 404 });
  }

  const isOwner = attachment.idea.authorId === session.user.id;
  const isAdmin = session.user.role === Role.ADMIN;

  if (!isOwner && !isAdmin) {
    return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
  }

  if (!isSafeStoragePath(attachment.storagePath)) {
    return NextResponse.json({ message: 'Not found' }, { status: 404 });
  }

  try {
    const buffer = await readAttachmentFile(attachment.storagePath);

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        'Content-Type': attachment.mimeType,
        'Content-Disposition': `attachment; filename="${attachment.originalFileName}"`,
        'Cache-Control': 'private, no-store, no-cache, must-revalidate',
      },
    });
  } catch {
    return NextResponse.json({ message: 'Not found' }, { status: 404 });
  }
}
