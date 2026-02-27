'use client';

import { useState } from 'react';

import { logoutUser } from '@/app/actions/auth';

export function LogoutButton() {
  const [isLoading, setIsLoading] = useState(false);

  async function handleLogout() {
    setIsLoading(true);
    await logoutUser();
    setIsLoading(false);
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      className="rounded-lg border border-slate-300/70 bg-white/70 px-4 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-70 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:bg-slate-800"
      disabled={isLoading}
    >
      {isLoading ? 'Signing out...' : 'Sign out'}
    </button>
  );
}
