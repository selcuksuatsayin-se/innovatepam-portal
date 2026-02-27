import './globals.css';

import type { Metadata } from 'next';
import { ReactNode } from 'react';

import { MainHeader } from '@/components/navigation/main-header';
import { ThemeProvider } from '@/components/theme/theme-provider';

export const metadata: Metadata = {
  title: 'InnovatEPAM Portal',
  description: 'Authentication and role management MVP',
};

type RootLayoutProps = {
  children: ReactNode;
};

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-gradient-to-br from-slate-100 via-indigo-50 to-slate-200 text-slate-900 antialiased transition-colors dark:from-slate-950 dark:via-indigo-950/40 dark:to-slate-900 dark:text-slate-100">
        <ThemeProvider>
          <MainHeader />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
