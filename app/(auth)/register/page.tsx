import { redirect } from 'next/navigation';
import { Role } from '@prisma/client';

import { RegisterForm } from '@/components/auth/register-form';
import { auth } from '@/lib/auth/auth';

export default async function RegisterPage() {
  const session = await auth();

  if (session?.user?.id) {
    if (session.user.role === Role.ADMIN) {
      redirect('/ideas/all');
    }

    redirect('/ideas/mine');
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-8">
      <RegisterForm />
    </main>
  );
}
