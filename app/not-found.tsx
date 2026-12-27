import React from 'react';
import Link from 'next/link';
import { ArrowLeft, FileSearch } from 'lucide-react';

export default function NotFound() {
  return (
    <section className="surface-card mx-auto max-w-lg rounded-3xl px-6 py-16 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-soft text-brand">
        <FileSearch className="h-8 w-8" aria-hidden="true" />
      </div>
      <h1 className="mt-5 text-2xl font-bold text-app-ink">Page Not Found</h1>
      <p className="mt-2 text-sm leading-relaxed text-app-secondary">
        The page you are looking for does not exist in OSNIT-L.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-medium text-white shadow-xs hover:bg-brand-hover transition-colors"
        >
          <span>Create CV</span>
        </Link>
        <Link
          href="/records"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-app-border-strong bg-app-surface px-5 py-2.5 text-sm font-medium text-app-ink hover:bg-app-subtle transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Records</span>
        </Link>
      </div>
    </section>
  );
}
