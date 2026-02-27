import Link from 'next/link';
import { Role } from '@prisma/client';

import { auth } from '@/lib/auth/auth';

export default async function HomePage() {
  const session = await auth();
  const isAuthenticated = Boolean(session?.user?.id);
  const dashboardHref = session?.user?.role === Role.ADMIN ? '/ideas/all' : '/ideas/mine';

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center gap-6 px-4 text-center">
      <h1 className="text-3xl font-semibold">InnovatEPAM Portal</h1>
      <p className="text-base">Idea Management MVP</p>
      {isAuthenticated ? (
        <div className="flex gap-3">
          <Link href={dashboardHref} className="rounded border px-4 py-2">
            Idea Dashboard
          </Link>
          <Link href="/ideas/submit" className="rounded border px-4 py-2">
            Submit Idea
          </Link>
        </div>
      ) : (
        <div className="flex gap-3">
          <Link href="/register" className="rounded border px-4 py-2">
            Register
          </Link>
          <Link href="/login" className="rounded border px-4 py-2">
            Login
          </Link>
        </div>
      )}
    </main>
  );
}
