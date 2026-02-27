import { redirect } from 'next/navigation';
import { Role } from '@prisma/client';

import { auth } from '@/lib/auth/auth';
import { IdeaForm } from '@/components/ideas/idea-form';

export default async function SubmitIdeaPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect('/login');
  }

  const canSubmitIdea = session.user.role === Role.SUBMITTER || session.user.role === Role.ADMIN;

  if (!canSubmitIdea) {
    redirect('/login');
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl items-center justify-center px-4 py-8">
      <IdeaForm />
    </main>
  );
}
