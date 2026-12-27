'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { PencilLine, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export interface RenameRecordDialogProps {
  open: boolean;
  currentDisplayName: string;
  originalFullName: string;
  loading?: boolean;
  onConfirm: (newDisplayName: string) => void | Promise<void>;
  onCancel: () => void;
}

export function RenameRecordDialog({
  open,
  currentDisplayName,
  originalFullName,
  loading = false,
  onConfirm,
  onCancel,
}: RenameRecordDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const inputId = useId();
  const errorId = useId();
  const [name, setName] = useState(currentDisplayName);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setName(currentDisplayName);
    setError(null);
  }, [currentDisplayName, open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
      requestAnimationFrame(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      });
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (event: Event) => {
      event.preventDefault();
      if (!loading) onCancel();
    };

    dialog.addEventListener('cancel', handleCancel);
    return () => dialog.removeEventListener('cancel', handleCancel);
  }, [loading, onCancel]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Please enter a display name for this record.');
      inputRef.current?.focus();
      return;
    }
    setError(null);
    onConfirm(trimmed);
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="w-full max-w-md rounded-2xl border border-app-border bg-app-surface p-0 text-app-ink shadow-xl open:block"
    >
      <form onSubmit={handleSubmit} className="p-6" noValidate>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand"
            >
              <PencilLine className="h-5 w-5" />
            </span>
            <div>
              <h1 id={titleId} className="text-lg font-semibold text-app-ink">
                Rename Record
              </h1>
              <p className="mt-1 text-xs leading-relaxed text-app-secondary">
                Changes only the record&apos;s display name in your directory.
                The original Full Name field
                {originalFullName.trim()
                  ? ` ("${originalFullName.trim()}")`
                  : ''}{' '}
                remains unchanged.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            aria-label="Close rename dialog"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-app-secondary hover:bg-app-muted hover:text-app-ink transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 flex flex-col gap-1.5">
          <label
            htmlFor={inputId}
            className="text-sm font-medium text-app-ink"
          >
            Record Display Name
          </label>
          <Input
            ref={inputRef}
            id={inputId}
            name="displayName"
            type="text"
            value={name}
            error={error ?? undefined}
            aria-describedby={error ? errorId : undefined}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Enter display name"
          />
          {error && (
            <p
              id={errorId}
              role="alert"
              className="text-xs font-medium text-danger-ink"
            >
              {error}
            </p>
          )}
        </div>

        <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
          <Button variant="outline" onClick={onCancel} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={loading}>
            Save Name
          </Button>
        </div>
      </form>
    </dialog>
  );
}
