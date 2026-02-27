'use client';

import { useTheme } from 'next-themes';

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const effectiveTheme = resolvedTheme ?? 'light';

  return (
    <button
      type="button"
      onClick={() => setTheme(effectiveTheme === 'dark' ? 'light' : 'dark')}
      className="rounded-lg border border-slate-300/70 bg-white/70 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-white dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:bg-slate-800"
      aria-label="Toggle dark mode"
    >
      {effectiveTheme === 'dark' ? 'Light' : 'Dark'} Mode
    </button>
  );
}