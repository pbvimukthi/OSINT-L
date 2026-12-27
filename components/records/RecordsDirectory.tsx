'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence } from 'framer-motion';
import {
  FilePlus2,
  FolderOpen,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { CVRecord } from '@/types/record';
import {
  clearAllRecords,
  deleteRecord,
  duplicateRecord,
  getAllRecords,
  renameRecord,
} from '@/lib/storage/records';
import { useCVDraft } from '@/components/providers/CVDraftContext';
import { useToast } from '@/components/ui/Toast';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { RecordCard } from './RecordCard';
import { RenameRecordDialog } from './RenameRecordDialog';
import { BackupControls } from './BackupControls';

export function RecordsDirectory() {
  const router = useRouter();
  const { showToast } = useToast();
  const {
    recordsRevision,
    refreshRecordsMeta,
    notifyRecordDeleted,
    notifyAllRecordsCleared,
  } = useCVDraft();

  const [records, setRecords] = useState<CVRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  const [renamingRecord, setRenamingRecord] = useState<CVRecord | null>(null);
  const [deletingRecord, setDeletingRecord] = useState<CVRecord | null>(null);
  const [confirmClearAllOpen, setConfirmClearAllOpen] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);

  const loadRecords = useCallback(async () => {
    try {
      const all = await getAllRecords();
      setRecords(all);
    } catch (err) {
      showToast({
        tone: 'error',
        title: 'Unable to load records',
        description:
          err instanceof Error
            ? err.message
            : 'IndexedDB could not be accessed.',
      });
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadRecords();
  }, [loadRecords, recordsRevision]);

  const filteredRecords = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return records;
    return records.filter((record) => {
      const displayMatch = record.displayName.toLowerCase().includes(trimmed);
      const fullNameMatch = record.data.fullName
        .toLowerCase()
        .includes(trimmed);
      return displayMatch || fullNameMatch;
    });
  }, [records, query]);

  const handleEdit = useCallback(
    (record: CVRecord) => {
      router.push(`/?edit=${encodeURIComponent(record.id)}`);
    },
    [router],
  );

  const handleRenameSubmit = async (newDisplayName: string) => {
    if (!renamingRecord) return;
    setActionBusy(true);
    try {
      const updated = await renameRecord(renamingRecord.id, newDisplayName);
      setRenamingRecord(null);
      await loadRecords();
      await refreshRecordsMeta();
      showToast({
        tone: 'success',
        title: 'Record renamed',
        description: `Display name updated to "${updated.displayName}".`,
      });
    } catch (err) {
      showToast({
        tone: 'error',
        title: 'Rename failed',
        description:
          err instanceof Error ? err.message : 'Unable to rename record.',
      });
    } finally {
      setActionBusy(false);
    }
  };

  const handleDuplicate = useCallback(
    async (record: CVRecord) => {
      try {
        const copy = await duplicateRecord(record.id);
        await loadRecords();
        await refreshRecordsMeta();
        showToast({
          tone: 'success',
          title: 'Record duplicated',
          description: `Created "${copy.displayName}".`,
        });
      } catch (err) {
        showToast({
          tone: 'error',
          title: 'Duplicate failed',
          description:
            err instanceof Error
              ? err.message
              : 'Unable to duplicate this record.',
        });
      }
    },
    [loadRecords, refreshRecordsMeta, showToast],
  );

  const handleConfirmDelete = async () => {
    if (!deletingRecord) return;
    setActionBusy(true);
    try {
      const deletedName = deletingRecord.displayName;
      await deleteRecord(deletingRecord.id);
      notifyRecordDeleted(deletingRecord.id);
      setDeletingRecord(null);
      await loadRecords();
      showToast({
        tone: 'info',
        title: 'Record deleted',
        description: `"${deletedName}" was permanently removed.`,
      });
    } catch (err) {
      showToast({
        tone: 'error',
        title: 'Delete failed',
        description:
          err instanceof Error ? err.message : 'Unable to delete record.',
      });
    } finally {
      setActionBusy(false);
    }
  };

  const handleConfirmClearAll = async () => {
    setActionBusy(true);
    try {
      await clearAllRecords();
      notifyAllRecordsCleared();
      setConfirmClearAllOpen(false);
      setRecords([]);
      setQuery('');
      showToast({
        tone: 'info',
        title: 'All records cleared',
        description: 'Your local records directory is now empty.',
      });
    } catch (err) {
      showToast({
        tone: 'error',
        title: 'Clear all failed',
        description:
          err instanceof Error ? err.message : 'Unable to clear records.',
      });
    } finally {
      setActionBusy(false);
    }
  };

  const handleImportComplete = async () => {
    await loadRecords();
    await refreshRecordsMeta();
  };

  return (
    <div className="space-y-6">
      {/* Directory Header & Backup Controls */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-app-ink">
              My Records
            </h1>
            <span className="inline-flex items-center rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-ink tabular-nums">
              {records.length} {records.length === 1 ? 'record' : 'records'}
            </span>
          </div>
          <p className="mt-1 text-sm text-app-secondary">
            Browse and manage your saved profiles.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <BackupControls
            existingRecordCount={records.length}
            onImportComplete={handleImportComplete}
          />

          {records.length > 0 && (
            <Button
              variant="dangerGhost"
              size="md"
              onClick={() => setConfirmClearAllOpen(true)}
              leftIcon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
            >
              Clear All
            </Button>
          )}
        </div>
      </div>

      {/* Search Bar */}
      {records.length > 0 && (
        <search className="surface-card rounded-2xl p-3 sm:p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-app-secondary"
              />
              <label htmlFor="records-search" className="visually-hidden">
                Search records by display name or full name
              </label>
              <input
                id="records-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by record name or full name..."
                autoCorrect="off"
                spellCheck={false}
                className="w-full min-h-[44px] rounded-xl border border-app-border-strong bg-app-subtle pl-10 pr-10 py-2 text-sm text-app-ink placeholder:text-app-placeholder focus:border-brand focus:bg-app-surface transition-colors"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-lg text-app-secondary hover:bg-app-muted hover:text-app-ink cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            {query.trim() && (
              <p className="text-xs font-medium text-app-secondary shrink-0 tabular-nums px-1">
                Showing {filteredRecords.length} of {records.length}
              </p>
            )}
          </div>
        </search>
      )}

      {/* Records Grid or Empty States */}
      {loading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[1, 2, 3, 4].map((skeleton) => (
            <div
              key={skeleton}
              className="rounded-2xl border border-app-border bg-app-surface overflow-hidden animate-pulse"
            >
              <div className="aspect-[4/3] bg-app-muted" />
              <div className="p-4 space-y-2.5">
                <div className="h-4 w-2/3 rounded bg-app-muted" />
                <div className="h-3 w-1/2 rounded bg-app-subtle" />
              </div>
            </div>
          ))}
        </div>
      ) : records.length === 0 ? (
        <section className="surface-card rounded-2xl px-6 py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-soft text-brand">
            <FolderOpen className="h-8 w-8" aria-hidden="true" />
          </div>
          <h2 className="mt-5 text-xl font-semibold text-app-ink">
            No records yet.
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-app-secondary">
            Start by creating a CV profile and saving it locally, or import an
            existing OSNIT-L JSON backup from another browser.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/"
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-medium text-white shadow-xs hover:bg-brand-hover transition-colors"
            >
              <FilePlus2 className="h-4 w-4" aria-hidden="true" />
              <span>Create Your First Record</span>
            </Link>
          </div>
        </section>
      ) : filteredRecords.length === 0 ? (
        <section className="surface-card rounded-2xl px-6 py-14 text-center">
          <p className="text-base font-semibold text-app-ink">
            No records match &ldquo;{query.trim()}&rdquo;
          </p>
          <p className="mt-1 text-sm text-app-secondary">
            Try searching by a different display name or full name.
          </p>
          <div className="mt-5">
            <Button variant="secondary" onClick={() => setQuery('')}>
              Clear Search
            </Button>
          </div>
        </section>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {filteredRecords.map((record) => (
              <RecordCard
                key={record.id}
                record={record}
                onRename={setRenamingRecord}
                onEdit={handleEdit}
                onDuplicate={handleDuplicate}
                onDelete={setDeletingRecord}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Rename Record Dialog */}
      <RenameRecordDialog
        open={Boolean(renamingRecord)}
        currentDisplayName={renamingRecord?.displayName ?? ''}
        originalFullName={renamingRecord?.data.fullName ?? ''}
        loading={actionBusy}
        onConfirm={handleRenameSubmit}
        onCancel={() => setRenamingRecord(null)}
      />

      {/* Delete Single Record Confirmation */}
      <ConfirmDialog
        open={Boolean(deletingRecord)}
        title="Delete this record?"
        description={
          <>
            Are you sure you want to permanently delete{' '}
            <strong className="font-semibold text-app-ink">
              {deletingRecord?.displayName}
            </strong>
            ? This removes the record and its stored profile photo from this
            browser.
          </>
        }
        confirmLabel="Delete Record"
        cancelLabel="Cancel"
        destructive
        loading={actionBusy}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingRecord(null)}
      />

      {/* Clear All Records Confirmation */}
      <ConfirmDialog
        open={confirmClearAllOpen}
        title="Clear all saved records?"
        description={`This will permanently delete all ${records.length} saved ${
          records.length === 1 ? 'record' : 'records'
        } and profile photos from this browser's IndexedDB. Export a backup first if you want to keep a copy.`}
        confirmLabel="Clear All Records"
        cancelLabel="Cancel"
        destructive
        loading={actionBusy}
        onConfirm={handleConfirmClearAll}
        onCancel={() => setConfirmClearAllOpen(false)}
      />
    </div>
  );
}
