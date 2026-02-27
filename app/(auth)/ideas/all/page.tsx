import { redirect } from 'next/navigation';
import { Role } from '@prisma/client';

import { auth } from '@/lib/auth/auth';
import { listAllIdeas } from '@/app/actions/ideas';
import { IdeaList } from '@/components/ideas/idea-list';

export default async function AllIdeasPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect('/login');
  }

  if (session.user.role !== Role.ADMIN) {
    redirect('/ideas/mine');
  }

  const result = await listAllIdeas();

  if (!result.success) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-4xl items-center justify-center px-4 py-8">
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-300">
          {result.formError}
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col gap-4 px-4 py-8">
      <h1 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">All Ideas</h1>
      <IdeaList ideas={result.ideas} showAuthor showEvaluationControls emptyMessage="No ideas have been submitted yet." />
    </main>
  );
}
