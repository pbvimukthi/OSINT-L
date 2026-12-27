'use client';

import React, { useId, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Trash2 } from 'lucide-react';
import type { DynamicEntry, DynamicFieldConfig } from '@/types/cv';
import { Input } from '@/components/ui/Input';

export interface DynamicFieldProps {
  config: DynamicFieldConfig;
  entries: DynamicEntry[];
  onAdd: () => string;
  onUpdate: (entryId: string, value: string) => void;
  onRemove: (entryId: string) => void;
}

export const DynamicField = React.memo(function DynamicField({
  config,
  entries,
  onAdd,
  onUpdate,
  onRemove,
}: DynamicFieldProps) {
  const groupId = useId();
  const inputRefs = useRef<Map<string, HTMLInputElement>>(new Map());

  const handleAdd = () => {
    const newId = onAdd();
    requestAnimationFrame(() => {
      inputRefs.current.get(newId)?.focus();
    });
  };

  const isIdentifierLike =
    config.key === 'aliases' ||
    config.key === 'emails' ||
    config.key === 'linkedin' ||
    config.key === 'socials' ||
    config.key === 'websites' ||
    config.key === 'github';

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span id={groupId} className="text-sm font-medium text-app-ink">
          {config.label}
        </span>
        {entries.length > 0 && (
          <span className="text-xs font-medium text-app-secondary tabular-nums">
            {entries.length} {entries.length === 1 ? 'entry' : 'entries'}
          </span>
        )}
      </div>

      {entries.length > 0 && (
        <div
          role="group"
          aria-labelledby={groupId}
          className="flex flex-col gap-2"
        >
          <AnimatePresence initial={false}>
            {entries.map((entry, index) => (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                transition={{ duration: 0.15 }}
                className="flex items-center gap-2"
              >
                <Input
                  ref={(el) => {
                    if (el) {
                      inputRefs.current.set(entry.id, el);
                    } else {
                      inputRefs.current.delete(entry.id);
                    }
                  }}
                  type="text"
                  inputMode={
                    config.inputType === 'email'
                      ? 'email'
                      : config.inputType === 'tel'
                        ? 'tel'
                        : config.inputType === 'url'
                          ? 'url'
                          : 'text'
                  }
                  name={`${config.key}[]`}
                  aria-label={`${config.label} ${index + 1}`}
                  placeholder={config.placeholder}
                  value={entry.value}
                  onChange={(e) => onUpdate(entry.id, e.target.value)}
                  autoCorrect={isIdentifierLike ? 'off' : undefined}
                  autoCapitalize={isIdentifierLike ? 'none' : undefined}
                  spellCheck={isIdentifierLike ? false : undefined}
                />
                <button
                  type="button"
                  onClick={() => onRemove(entry.id)}
                  aria-label={`Remove ${config.label} entry ${index + 1}`}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-app-border bg-app-surface text-app-secondary hover:border-danger-border hover:bg-danger-soft hover:text-danger-ink transition-colors cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <div>
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-brand-soft-border bg-brand-soft px-3.5 py-1.5 text-sm font-medium text-brand-ink hover:bg-brand-soft-hover active:bg-brand-soft-active transition-colors cursor-pointer"
        >
          <span>{config.addButtonLabel}</span>
        </button>
      </div>
    </div>
  );
});
