'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { FilePlus2, FolderOpen } from 'lucide-react';
import { useCVDraft } from '@/components/providers/CVDraftContext';

export function AppNavigation() {
  const pathname = usePathname();
  const { recordsCount, hasUnsavedContent } = useCVDraft();

  const isCreateActive = pathname === '/';
  const isRecordsActive =
    pathname === '/records' || pathname.startsWith('/records/');

  const navItems = [
    {
      href: '/',
      label: 'Create CV',
      active: isCreateActive,
      icon: FilePlus2,
      badge: null as number | null,
      dot: hasUnsavedContent && !isCreateActive,
    },
    {
      href: '/records',
      label: 'Records',
      active: isRecordsActive,
      icon: FolderOpen,
      badge: recordsCount,
      dot: false,
    },
  ];

  return (
    <nav aria-label="Primary" className="shrink-0">
      <div className="inline-flex items-center rounded-2xl border border-app-border bg-app-surface p-1 shadow-[0_1px_2px_rgba(37,33,42,0.04)]">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={item.active ? 'page' : undefined}
              className={`relative inline-flex min-h-[38px] items-center gap-2 rounded-xl px-3.5 sm:px-4 py-1.5 text-sm font-medium transition-colors duration-150 ${
                item.active
                  ? 'text-white'
                  : 'text-app-muted-ink hover:text-app-ink'
              }`}
            >
              {item.active && (
                <motion.span
                  layoutId="osnitl-active-nav-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-brand"
                  aria-hidden="true"
                />
              )}
              <Icon
                className="relative z-10 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <span className="relative z-10 whitespace-nowrap">
                {item.label}
              </span>

              {item.dot && (
                <span
                  title="Unsaved draft in progress"
                  aria-label="Unsaved draft"
                  className="relative z-10 h-2 w-2 rounded-full bg-brand"
                />
              )}

              {item.badge !== null && (
                <span
                  className={`relative z-10 inline-flex min-w-[22px] items-center justify-center rounded-full px-1.5 py-0.5 text-xs font-semibold tabular-nums ${
                    item.active
                      ? 'bg-white/20 text-white'
                      : 'bg-brand-soft text-brand-ink'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
