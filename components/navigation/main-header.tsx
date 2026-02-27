import Link from 'next/link';
import { Role } from '@prisma/client';

import { LogoutButton } from '@/components/auth/logout-button';
import { ThemeToggle } from '@/components/theme/theme-toggle';
import { auth } from '@/lib/auth/auth';

export async function MainHeader() {
  const session = await auth();
  const isAuthenticated = Boolean(session?.user?.id);
  const dashboardHref = session?.user?.role === Role.ADMIN ? '/ideas/all' : '/ideas/mine';

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/70 backdrop-blur dark:border-slate-800/70 dark:bg-slate-950/60">
      <div className="mx-auto flex w-full max-w-4xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          InnovatEPAM Portal
        </Link>

        {isAuthenticated ? (
          <nav className="flex items-center gap-3" aria-label="Main navigation">
            <Link
              href={dashboardHref}
              className="rounded-lg border border-slate-300/70 bg-white/70 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-white dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Idea Dashboard
            </Link>
            <Link
              href="/ideas/submit"
              className="rounded-lg border border-slate-300/70 bg-white/70 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-white dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Submit Idea
            </Link>
            <ThemeToggle />
            <LogoutButton />
          </nav>
        ) : (
          <nav className="flex items-center gap-3" aria-label="Main navigation">
            <Link
              href="/register"
              className="rounded-lg border border-slate-300/70 bg-white/70 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-white dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Register
            </Link>
            <Link
              href="/login"
              className="rounded-lg border border-slate-300/70 bg-white/70 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-white dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Login
            </Link>
            <ThemeToggle />
          </nav>
        )}
      </div>
    </header>
  );
}