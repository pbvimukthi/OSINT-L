'use client';

import React, { useEffect } from 'react';
import { Moon, Sun } from 'lucide-react';

const STORAGE_KEY = 'color-scheme';

function getMetaTag(): HTMLMetaElement | null {
  return document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
}

function getSystemScheme(): 'light' | 'dark' {
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

function readStoredScheme(): 'light' | 'dark' | null {
  try {
    const val = window.localStorage.getItem(STORAGE_KEY);
    return val === 'light' || val === 'dark' ? val : null;
  } catch {
    return null;
  }
}

function applySchemeToMeta(scheme: 'light' | 'dark' | null) {
  const meta = getMetaTag();
  if (meta) {
    meta.content = scheme ?? 'light dark';
  }
}

/**
 * Two-state dark/light mode toggle following modern web guidance:
 * - Defaults to the user's system preference (`light dark`).
 * - Toggling switches to the opposite of the currently rendered scheme.
 * - Stores an override only when diverging from the current system preference,
 *   and removes it when returning to match system preference.
 * - Syncs across browser tabs via the `storage` event.
 */
export function ThemeToggle() {
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY && event.key !== null) return;
      applySchemeToMeta(readStoredScheme());
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const handleToggle = () => {
    const metaContent = getMetaTag()?.content;
    const stored = readStoredScheme();
    const system = getSystemScheme();

    const currentlyRendered: 'light' | 'dark' =
      stored ??
      (metaContent === 'light' || metaContent === 'dark'
        ? metaContent
        : system);

    const target: 'light' | 'dark' =
      currentlyRendered === 'dark' ? 'light' : 'dark';

    try {
      if (target === system) {
        window.localStorage.removeItem(STORAGE_KEY);
        applySchemeToMeta(null);
      } else {
        window.localStorage.setItem(STORAGE_KEY, target);
        applySchemeToMeta(target);
      }
    } catch {
      // Still apply theme even if localStorage is blocked
      applySchemeToMeta(target);
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-app-border bg-app-surface text-app-muted-ink shadow-[0_1px_2px_rgba(37,33,42,0.04)] hover:border-brand/40 hover:bg-brand-soft hover:text-brand-ink transition-colors cursor-pointer"
    >
      {/* Shown while in light mode -> switches to dark mode */}
      <span className="theme-show-when-light items-center justify-center">
        <Moon className="h-4 w-4" aria-hidden="true" />
        <span className="visually-hidden">Switch to dark mode</span>
      </span>

      {/* Shown while in dark mode -> switches to light mode */}
      <span className="theme-show-when-dark items-center justify-center">
        <Sun className="h-4 w-4" aria-hidden="true" />
        <span className="visually-hidden">Switch to light mode</span>
      </span>
    </button>
  );
}
