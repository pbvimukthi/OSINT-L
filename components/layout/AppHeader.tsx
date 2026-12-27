'use client';

import React from 'react';
import Link from 'next/link';
import { FileText } from 'lucide-react';
import { AppNavigation } from './AppNavigation';
import { ThemeToggle } from './ThemeToggle';

export function AppHeader() {
  return (
    <header className="w-full border-b border-app-border bg-app-surface">
      <a
        href="#main-content"
        className="visually-hidden fixed top-3 left-3 z-50 rounded-xl bg-brand px-4 py-2 text-sm font-medium text-white shadow-md"
      >
        Skip to main content
      </a>

      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 sm:py-4">
        <Link
          href="/"
          className="group inline-flex items-center gap-3 rounded-xl focus-visible:outline-offset-4"
        >
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand border border-brand-soft-border transition-colors group-hover:bg-brand-soft-hover"
          >
            <FileText className="h-5 w-5" />
          </span>
          <span className="text-xl font-bold tracking-tight text-app-ink group-hover:text-brand transition-colors">
            OSNIT-L
          </span>
        </Link>

        <div className="flex items-center gap-2.5">
          <AppNavigation />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
