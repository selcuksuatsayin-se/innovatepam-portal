import { redirect } from 'next/navigation';
import { Role } from '@prisma/client';

import { auth } from '@/lib/auth/auth';
import { getIdeaDetail } from '@/app/actions/ideas';
import { IdeaDetail } from '@/components/ideas/idea-detail';

type IdeaDetailPageProps = {
  params: Promise<{
    ideaId: string;
  }>;
};

export default async function IdeaDetailPage({ params }: IdeaDetailPageProps) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect('/login');
  }

  const { ideaId } = await params;
  const result = await getIdeaDetail(ideaId);

  if (!result.success) {
    if (session.user.role === Role.ADMIN) {
      redirect('/ideas/all');
    }
    redirect('/ideas/mine');
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col gap-4 px-4 py-8">
      <h1 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">Idea Detail</h1>
      <IdeaDetail idea={result.idea} showAuthor={session.user.role === Role.ADMIN} />
    </main>
  );
}
