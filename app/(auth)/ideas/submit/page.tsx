import { redirect } from 'next/navigation';
import { Role } from '@prisma/client';

import { auth } from '@/lib/auth/auth';
import { IdeaForm } from '@/components/ideas/idea-form';

export default async function SubmitIdeaPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect('/login');
  }

  if (session.user.role !== Role.SUBMITTER) {
    redirect('/ideas/all');
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-8">
      <IdeaForm />
    </main>
  );
}
