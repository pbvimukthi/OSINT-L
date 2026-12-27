'use client';

import React, { useRef, useState } from 'react';
import { Download, Upload } from 'lucide-react';
import type {
  BackupImportPreview,
  DuplicateResolutionStrategy,
  ImportMode,
} from '@/types/backup';
import {
  executeBackupImport,
  exportBackupToFile,
  parseAndValidateBackupFile,
} from '@/lib/storage/backup';
import { useToast } from '@/components/ui/Toast';
import { Button } from '@/components/ui/Button';
import { ImportPreview } from './ImportPreview';

export interface BackupControlsProps {
  existingRecordCount: number;
  onImportComplete: () => Promise<void>;
}

export function BackupControls({
  existingRecordCount,
  onImportComplete,
}: BackupControlsProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { showToast } = useToast();

  const [isExporting, setIsExporting] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [preview, setPreview] = useState<BackupImportPreview | null>(null);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const result = await exportBackupToFile();
      if (result.totalRecords === 0) {
        showToast({
          tone: 'info',
          title: 'Nothing to export',
          description:
            'Save at least one record before exporting a local backup.',
        });
        return;
      }

      showToast({
        tone: 'success',
        title: 'Backup exported',
        description: `Downloaded ${result.fileName} (${result.totalRecords} ${
          result.totalRecords === 1 ? 'record' : 'records'
        }, including photos).`,
      });
    } catch (err) {
      showToast({
        tone: 'error',
        title: 'Backup export failed',
        description:
          err instanceof Error
            ? err.message
            : 'Unable to export records from IndexedDB.',
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setIsParsing(true);
    try {
      const parsedPreview = await parseAndValidateBackupFile(file);
      setPreview(parsedPreview);
    } catch (err) {
      showToast({
        tone: 'error',
        title: 'Invalid backup file',
        description:
          err instanceof Error
            ? err.message
            : 'Unable to parse the selected JSON backup.',
      });
    } finally {
      setIsParsing(false);
    }
  };

  const handleExecuteImport = async (
    mode: ImportMode,
    duplicateStrategy: DuplicateResolutionStrategy,
  ) => {
    if (!preview) return;
    setIsImporting(true);
    try {
      const summary = await executeBackupImport(
        preview,
        mode,
        duplicateStrategy,
      );
      setPreview(null);
      await onImportComplete();

      if (mode === 'replace') {
        showToast({
          tone: 'success',
          title: 'Records replaced from backup',
          description: `Restored ${summary.replacedTotal} ${
            summary.replacedTotal === 1 ? 'record' : 'records'
          } locally.`,
        });
      } else {
        const parts: string[] = [];
        if (summary.importedCount > 0)
          parts.push(`${summary.importedCount} new`);
        if (summary.duplicatedWithNewIdCount > 0)
          parts.push(`${summary.duplicatedWithNewIdCount} copied with new IDs`);
        if (summary.overwrittenCount > 0)
          parts.push(`${summary.overwrittenCount} updated`);
        if (summary.skippedCount > 0)
          parts.push(`${summary.skippedCount} skipped`);

        showToast({
          tone: 'success',
          title: 'Backup imported',
          description:
            parts.length > 0
              ? `Merged backup: ${parts.join(', ')}.`
              : 'No new records were added.',
        });
      }
    } catch (err) {
      showToast({
        tone: 'error',
        title: 'Import failed',
        description:
          err instanceof Error
            ? err.message
            : 'Existing records were preserved safely.',
      });
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-2.5">
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={handleFileChange}
          aria-label="Choose OSNIT-L JSON backup file"
          className="visually-hidden"
        />

        <Button
          variant="outline"
          size="md"
          loading={isExporting}
          onClick={handleExport}
          leftIcon={<Download className="h-4 w-4" aria-hidden="true" />}
        >
          Export Backup
        </Button>

        <Button
          variant="secondary"
          size="md"
          loading={isParsing}
          onClick={handleImportClick}
          leftIcon={<Upload className="h-4 w-4" aria-hidden="true" />}
        >
          Import Backup
        </Button>
      </div>

      <ImportPreview
        open={Boolean(preview)}
        preview={preview}
        existingRecordCount={existingRecordCount}
        isImporting={isImporting}
        onExecute={handleExecuteImport}
        onCancel={() => setPreview(null)}
      />
    </>
  );
}
