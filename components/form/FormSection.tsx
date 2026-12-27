'use client';

import React, { useId } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

export interface FormSectionProps {
  id: string;
  title: string;
  description?: string;
  icon: React.ReactNode;
  isOpen: boolean;
  onToggle: () => void;
  filledCount?: number;
  children: React.ReactNode;
}

export function FormSection({
  id,
  title,
  description,
  icon,
  isOpen,
  onToggle,
  filledCount = 0,
  children,
}: FormSectionProps) {
  const contentId = useId();

  return (
    <section
      id={id}
      className="surface-card scroll-mt-6 rounded-2xl overflow-hidden"
    >
      <h2 className="m-0">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          aria-controls={contentId}
          className="flex w-full items-center justify-between gap-4 px-5 py-4 sm:px-6 sm:py-5 text-left hover:bg-app-subtle transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <span
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand"
            >
              {icon}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-base font-semibold text-app-ink">
                  {title}
                </span>
                {filledCount > 0 && (
                  <span className="inline-flex items-center rounded-full bg-brand-soft px-2 py-0.5 text-xs font-semibold text-brand-ink tabular-nums">
                    {filledCount}
                  </span>
                )}
              </div>
              {description && (
                <p className="mt-0.5 text-xs sm:text-sm font-normal text-app-secondary line-clamp-1">
                  {description}
                </p>
              )}
            </div>
          </div>

          <span
            aria-hidden="true"
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-app-secondary transition-transform duration-200 ${
              isOpen ? 'rotate-180 bg-app-subtle text-brand' : ''
            }`}
          >
            <ChevronDown className="h-4 w-4" />
          </span>
        </button>
      </h2>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={contentId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="border-t border-app-border-soft px-5 py-5 sm:px-6 sm:py-6">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
