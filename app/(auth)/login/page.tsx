import { LoginForm } from '@/components/auth/login-form';
import { LogoutButton } from '@/components/auth/logout-button';
import { auth } from '@/lib/auth/auth';

export default async function LoginPage() {
  const session = await auth();

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-8">
      {session?.user?.id ? (
        <section className="mx-auto flex w-full max-w-md flex-col gap-4 rounded border p-6">
          <h1 className="text-2xl font-semibold">You are already signed in</h1>
          <p className="text-sm">Sign out to switch accounts.</p>
          <LogoutButton />
        </section>
      ) : (
        <LoginForm />
      )}
    </main>
  );
}
