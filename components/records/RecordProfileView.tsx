'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, FileSearch } from 'lucide-react';
import type { CVRecord } from '@/types/record';
import {
  deleteRecord,
  duplicateRecord,
  getRecordById,
  renameRecord,
} from '@/lib/storage/records';
import { generateCVPdf } from '@/lib/pdf/generateCV';
import { useCVDraft } from '@/components/providers/CVDraftContext';
import { useToast } from '@/components/ui/Toast';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { RecordActions } from './RecordActions';
import { RecordProfileHeader } from './RecordProfileHeader';
import { RecordDetails } from './RecordDetails';
import { RenameRecordDialog } from './RenameRecordDialog';

export interface RecordProfileViewProps {
  recordId: string;
}

export function RecordProfileView({ recordId }: RecordProfileViewProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const { refreshRecordsMeta, notifyRecordDeleted } = useCVDraft();

  const [record, setRecord] = useState<CVRecord | null>(null);
  const [status, setStatus] = useState<'loading' | 'found' | 'not-found'>(
    'loading',
  );
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [renameOpen, setRenameOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);

  const loadRecord = useCallback(async () => {
    try {
      const decodedId = decodeURIComponent(recordId);
      const found = await getRecordById(decodedId);
      if (!found) {
        setRecord(null);
        setStatus('not-found');
        return;
      }
      setRecord(found);
      setStatus('found');
    } catch {
      setRecord(null);
      setStatus('not-found');
    }
  }, [recordId]);

  useEffect(() => {
    loadRecord();
  }, [loadRecord]);

  useEffect(() => {
    if (status === 'found' && record) {
      document.title = `${record.displayName} | OSNIT-L`;
    } else if (status === 'not-found') {
      document.title = 'Record Not Found | OSNIT-L';
    }
  }, [status, record]);

  const handleEdit = () => {
    if (!record) return;
    router.push(`/?edit=${encodeURIComponent(record.id)}`);
  };

  const handleDownloadPdf = async () => {
    if (!record) return;
    setIsGeneratingPdf(true);
    try {
      const fileName = await generateCVPdf({
        data: record.data,
        profilePhoto: record.profilePhoto,
      });
      showToast({
        tone: 'success',
        title: 'PDF downloaded',
        description: `Generated ${fileName} from saved record data.`,
      });
    } catch (err) {
      showToast({
        tone: 'error',
        title: 'PDF generation failed',
        description:
          err instanceof Error
            ? err.message
            : 'Unable to generate PDF for this record.',
      });
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleRenameConfirm = async (newName: string) => {
    if (!record) return;
    setActionBusy(true);
    try {
      const updated = await renameRecord(record.id, newName);
      setRecord(updated);
      setRenameOpen(false);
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

  const handleDuplicate = async () => {
    if (!record) return;
    try {
      const copy = await duplicateRecord(record.id);
      await refreshRecordsMeta();
      showToast({
        tone: 'success',
        title: 'Record duplicated',
        description: `Created "${copy.displayName}".`,
      });
      router.push(`/records/${encodeURIComponent(copy.id)}`);
    } catch (err) {
      showToast({
        tone: 'error',
        title: 'Duplicate failed',
        description:
          err instanceof Error ? err.message : 'Unable to duplicate record.',
      });
    }
  };

  const handleDeleteConfirm = async () => {
    if (!record) return;
    setActionBusy(true);
    try {
      const name = record.displayName;
      await deleteRecord(record.id);
      notifyRecordDeleted(record.id);
      setDeleteOpen(false);
      showToast({
        tone: 'info',
        title: 'Record deleted',
        description: `"${name}" was permanently removed.`,
      });
      router.push('/records');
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

  if (status === 'loading') {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-40 rounded-xl bg-app-muted" />
        <div className="surface-card rounded-3xl p-8 flex flex-col md:flex-row gap-6">
          <div className="h-44 w-44 rounded-2xl bg-app-muted" />
          <div className="flex-1 space-y-3 py-2">
            <div className="h-8 w-64 rounded-lg bg-app-muted" />
            <div className="h-4 w-48 rounded bg-app-subtle" />
            <div className="flex gap-2 pt-2">
              <div className="h-9 w-24 rounded-xl bg-app-subtle" />
              <div className="h-9 w-28 rounded-xl bg-app-subtle" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (status === 'not-found' || !record) {
    return (
      <section className="surface-card mx-auto max-w-lg rounded-3xl px-6 py-16 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-soft text-brand">
          <FileSearch className="h-8 w-8" aria-hidden="true" />
        </div>
        <h1 className="mt-5 text-2xl font-bold text-app-ink">
          Record Not Found
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-app-secondary">
          This record does not exist in this browser&apos;s local storage. It
          may have been deleted, or the link may belong to another browser.
        </p>
        <div className="mt-6 flex justify-center">
          <Link
            href="/records"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-medium text-white shadow-xs hover:bg-brand-hover transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Records</span>
          </Link>
        </div>
      </section>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className="space-y-6"
    >
      <RecordActions
        recordId={record.id}
        recordName={record.displayName}
        isGeneratingPdf={isGeneratingPdf}
        onEdit={handleEdit}
        onDownloadPdf={handleDownloadPdf}
        onRename={() => setRenameOpen(true)}
        onDuplicate={handleDuplicate}
        onDelete={() => setDeleteOpen(true)}
      />

      <RecordProfileHeader record={record} />

      <RecordDetails data={record.data} />

      <RenameRecordDialog
        open={renameOpen}
        currentDisplayName={record.displayName}
        originalFullName={record.data.fullName}
        loading={actionBusy}
        onConfirm={handleRenameConfirm}
        onCancel={() => setRenameOpen(false)}
      />

      <ConfirmDialog
        open={deleteOpen}
        title="Delete this record?"
        description={
          <>
            Are you sure you want to permanently delete{' '}
            <strong className="font-semibold text-app-ink">
              {record.displayName}
            </strong>
            ? This removes the profile and its saved photo from local storage.
          </>
        }
        confirmLabel="Delete Record"
        cancelLabel="Cancel"
        destructive
        loading={actionBusy}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteOpen(false)}
      />
    </motion.div>
  );
}
