'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Copy,
  FileJson,
  ShieldAlert,
  X,
} from 'lucide-react';
import type {
  BackupImportPreview,
  DuplicateResolutionStrategy,
  ImportMode,
} from '@/types/backup';
import { formatRecordDateTime } from '@/lib/utils/validation';
import { Button } from '@/components/ui/Button';

export interface ImportPreviewProps {
  open: boolean;
  preview: BackupImportPreview | null;
  existingRecordCount: number;
  isImporting: boolean;
  onExecute: (
    mode: ImportMode,
    duplicateStrategy: DuplicateResolutionStrategy,
  ) => void | Promise<void>;
  onCancel: () => void;
}

export function ImportPreview({
  open,
  preview,
  existingRecordCount,
  isImporting,
  onExecute,
  onCancel,
}: ImportPreviewProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [mode, setMode] = useState<ImportMode>('merge');
  const [duplicateStrategy, setDuplicateStrategy] =
    useState<DuplicateResolutionStrategy>('keep-both');
  const [replaceConfirmed, setReplaceConfirmed] = useState(false);

  useEffect(() => {
    if (open) {
      setMode('merge');
      setDuplicateStrategy('keep-both');
      setReplaceConfirmed(false);
    }
  }, [open, preview]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && preview) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open, preview]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (event: Event) => {
      event.preventDefault();
      if (!isImporting) onCancel();
    };

    dialog.addEventListener('cancel', handleCancel);
    return () => dialog.removeEventListener('cancel', handleCancel);
  }, [isImporting, onCancel]);

  if (!preview) {
    return <dialog ref={dialogRef} className="hidden" />;
  }

  const canImport =
    preview.validRecords.length > 0 &&
    (mode === 'merge' || replaceConfirmed);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="w-full max-w-xl rounded-2xl border border-app-border bg-app-surface p-0 text-app-ink shadow-xl open:block"
    >
      <div className="flex max-h-[calc(100dvh-2rem)] flex-col">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-app-border-soft px-6 py-5">
          <div className="flex items-start gap-3 min-w-0">
            <span
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand"
            >
              <FileJson className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <h1 id={titleId} className="text-lg font-semibold text-app-ink">
                Import Backup Preview
              </h1>
              <p className="mt-0.5 text-xs text-app-secondary truncate">
                {preview.fileName} &middot; Format v{preview.formatVersion}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={isImporting}
            aria-label="Close import preview"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-app-secondary hover:bg-app-muted hover:text-app-ink transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* Backup Metadata */}
          <div className="flex flex-wrap items-center gap-2 rounded-xl bg-app-subtle border border-app-border px-4 py-3 text-xs text-app-muted-ink">
            <Calendar
              className="h-4 w-4 shrink-0 text-brand"
              aria-hidden="true"
            />
            <span>
              Exported:{' '}
              <strong className="font-semibold text-app-ink">
                {preview.exportedAt
                  ? formatRecordDateTime(preview.exportedAt)
                  : 'Date not specified'}
              </strong>
            </span>
          </div>

          {/* Summary Metrics */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-app-border bg-app-subtle p-3.5">
              <p className="text-xs text-app-secondary">In Backup</p>
              <p className="mt-1 text-xl font-bold text-app-ink tabular-nums">
                {preview.totalInBackup}
              </p>
            </div>
            <div className="rounded-xl border border-success-border bg-success-soft p-3.5">
              <p className="text-xs text-success-ink">New Records</p>
              <p className="mt-1 text-xl font-bold text-success-ink tabular-nums">
                {preview.newRecords.length}
              </p>
            </div>
            <div className="rounded-xl border border-warning-border bg-warning-soft p-3.5">
              <p className="text-xs text-warning-ink">Duplicate IDs</p>
              <p className="mt-1 text-xl font-bold text-warning-ink tabular-nums">
                {preview.duplicateRecords.length}
              </p>
            </div>
            <div
              className={`rounded-xl border p-3.5 ${
                preview.invalidRecords.length > 0
                  ? 'border-danger-border bg-danger-soft'
                  : 'border-app-border bg-app-subtle'
              }`}
            >
              <p
                className={`text-xs ${
                  preview.invalidRecords.length > 0
                    ? 'text-danger-ink'
                    : 'text-app-secondary'
                }`}
              >
                Invalid
              </p>
              <p
                className={`mt-1 text-xl font-bold tabular-nums ${
                  preview.invalidRecords.length > 0
                    ? 'text-danger-ink'
                    : 'text-app-ink'
                }`}
              >
                {preview.invalidRecords.length}
              </p>
            </div>
          </div>

          {/* Invalid Records List */}
          {preview.invalidRecords.length > 0 && (
            <div
              role="alert"
              className="rounded-xl border border-danger-border bg-danger-soft p-4 text-xs text-danger-ink space-y-2"
            >
              <div className="flex items-center gap-2 font-semibold">
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {preview.invalidRecords.length} invalid{' '}
                  {preview.invalidRecords.length === 1 ? 'record' : 'records'}{' '}
                  will be skipped
                </span>
              </div>
              <ul className="list-disc pl-5 space-y-1 max-h-28 overflow-y-auto">
                {preview.invalidRecords.map((issue) => (
                  <li key={`${issue.index}-${issue.reason}`}>
                    Item #{issue.index + 1}
                    {issue.recordId ? ` (${issue.recordId})` : ''}:{' '}
                    {issue.reason}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {preview.validRecords.length === 0 ? (
            <div className="rounded-xl border border-danger-border bg-danger-soft p-4 text-sm text-danger-ink">
              This backup contains no valid records to import. Your existing
              local records have not been modified.
            </div>
          ) : (
            <>
              {/* Import Mode Selection */}
              <fieldset className="space-y-2.5">
                <legend className="text-sm font-semibold text-app-ink">
                  Import Method
                </legend>

                <label
                  className={`flex items-start gap-3 rounded-xl border p-4 cursor-pointer transition-colors ${
                    mode === 'merge'
                      ? 'border-brand bg-brand-soft'
                      : 'border-app-border bg-app-surface hover:bg-app-subtle'
                  }`}
                >
                  <input
                    type="radio"
                    name="importMode"
                    value="merge"
                    checked={mode === 'merge'}
                    onChange={() => {
                      setMode('merge');
                      setReplaceConfirmed(false);
                    }}
                    className="mt-1 h-4 w-4 accent-brand"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <CheckCircle2
                        className="h-4 w-4 text-brand"
                        aria-hidden="true"
                      />
                      <span className="text-sm font-semibold text-app-ink">
                        Merge Records
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-app-secondary">
                      Keep your existing {existingRecordCount} local{' '}
                      {existingRecordCount === 1 ? 'record' : 'records'} and
                      import records from this backup safely.
                    </p>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3 rounded-xl border p-4 cursor-pointer transition-colors ${
                    mode === 'replace'
                      ? 'border-danger-border bg-danger-soft'
                      : 'border-app-border bg-app-surface hover:bg-app-subtle'
                  }`}
                >
                  <input
                    type="radio"
                    name="importMode"
                    value="replace"
                    checked={mode === 'replace'}
                    onChange={() => {
                      setMode('replace');
                      setReplaceConfirmed(false);
                    }}
                    className="mt-1 h-4 w-4 accent-danger"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <ShieldAlert
                        className="h-4 w-4 text-danger-ink"
                        aria-hidden="true"
                      />
                      <span className="text-sm font-semibold text-app-ink">
                        Replace All Records
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-app-secondary">
                      Permanently deletes all {existingRecordCount} existing
                      local {existingRecordCount === 1 ? 'record' : 'records'}{' '}
                      and replaces them with the {preview.validRecords.length}{' '}
                      validated{' '}
                      {preview.validRecords.length === 1 ? 'record' : 'records'}{' '}
                      from this backup.
                    </p>
                  </div>
                </label>
              </fieldset>

              {/* Duplicate Resolution Options (Merge Mode) */}
              {mode === 'merge' && preview.duplicateRecords.length > 0 && (
                <fieldset className="rounded-xl border border-warning-border bg-warning-soft p-4 space-y-2.5">
                  <legend className="flex items-center gap-1.5 text-xs font-semibold text-warning-ink">
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      How should {preview.duplicateRecords.length} duplicate{' '}
                      {preview.duplicateRecords.length === 1 ? 'ID' : 'IDs'} be
                      handled?
                    </span>
                  </legend>

                  <label className="flex items-start gap-2.5 text-xs text-app-ink cursor-pointer">
                    <input
                      type="radio"
                      name="duplicateStrategy"
                      value="keep-both"
                      checked={duplicateStrategy === 'keep-both'}
                      onChange={() => setDuplicateStrategy('keep-both')}
                      className="mt-0.5 h-4 w-4 accent-brand"
                    />
                    <span>
                      <strong>Keep both (Recommended):</strong> Generate a new
                      ID for each duplicate copy and keep your existing records
                      untouched.
                    </span>
                  </label>

                  <label className="flex items-start gap-2.5 text-xs text-app-ink cursor-pointer">
                    <input
                      type="radio"
                      name="duplicateStrategy"
                      value="skip"
                      checked={duplicateStrategy === 'skip'}
                      onChange={() => setDuplicateStrategy('skip')}
                      className="mt-0.5 h-4 w-4 accent-brand"
                    />
                    <span>
                      <strong>Skip duplicates:</strong> Import only new records
                      and ignore matching IDs.
                    </span>
                  </label>

                  <label className="flex items-start gap-2.5 text-xs text-app-ink cursor-pointer">
                    <input
                      type="radio"
                      name="duplicateStrategy"
                      value="overwrite"
                      checked={duplicateStrategy === 'overwrite'}
                      onChange={() => setDuplicateStrategy('overwrite')}
                      className="mt-0.5 h-4 w-4 accent-brand"
                    />
                    <span>
                      <strong>Overwrite matching IDs:</strong> Replace existing
                      records that share an ID with the backup version.
                    </span>
                  </label>
                </fieldset>
              )}

              {/* Explicit Confirmation Gate for Replace All */}
              {mode === 'replace' && (
                <div className="rounded-xl border border-danger-border bg-danger-soft p-4 space-y-3">
                  <div className="flex items-start gap-2.5 text-xs text-danger-ink">
                    <AlertTriangle
                      className="mt-0.5 h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <p className="leading-relaxed">
                      <strong>Warning:</strong> Replacing all records will
                      permanently remove your current local record collection (
                      {existingRecordCount}{' '}
                      {existingRecordCount === 1 ? 'record' : 'records'}). This
                      action cannot be undone.
                    </p>
                  </div>

                  <label className="flex items-center gap-2.5 text-xs font-medium text-danger-ink cursor-pointer">
                    <input
                      type="checkbox"
                      checked={replaceConfirmed}
                      onChange={(e) => setReplaceConfirmed(e.target.checked)}
                      className="h-4 w-4 accent-danger rounded"
                    />
                    <span>
                      I understand this will delete all existing local records
                      and replace them with this backup.
                    </span>
                  </label>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 border-t border-app-border-soft px-6 py-4">
          <Button variant="outline" onClick={onCancel} disabled={isImporting}>
            Cancel
          </Button>
          <Button
            variant={mode === 'replace' ? 'danger' : 'primary'}
            disabled={!canImport}
            loading={isImporting}
            onClick={() => onExecute(mode, duplicateStrategy)}
          >
            {mode === 'replace' ? 'Replace All Records' : 'Import Records'}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
