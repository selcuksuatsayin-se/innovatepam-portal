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
      className="rounded border px-4 py-2 font-medium"
      disabled={isLoading}
    >
      {isLoading ? 'Signing out...' : 'Sign out'}
    </button>
  );
}
