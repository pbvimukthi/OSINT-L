'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ChevronDown,
  Copy,
  Download,
  Edit3,
  MoreHorizontal,
  PencilLine,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';

export interface RecordActionsProps {
  recordId: string;
  recordName: string;
  isGeneratingPdf: boolean;
  onEdit: () => void;
  onDownloadPdf: () => void;
  onRename: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

export function RecordActions({
  recordName,
  isGeneratingPdf,
  onEdit,
  onDownloadPdf,
  onRename,
  onDuplicate,
  onDelete,
}: RecordActionsProps) {
  const [moreOpen, setMoreOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!moreOpen) return;

    const handleOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMoreOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMoreOpen(false);
    };

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [moreOpen]);

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <Link
        href="/records"
        className="inline-flex min-h-[42px] w-fit items-center gap-2 rounded-xl border border-app-border bg-app-surface px-4 py-2 text-sm font-medium text-app-ink hover:border-brand/40 hover:bg-brand-soft hover:text-brand-ink transition-colors"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to Records</span>
      </Link>

      <div className="flex flex-wrap items-center gap-2.5">
        <Button
          variant="secondary"
          size="md"
          onClick={onEdit}
          leftIcon={<Edit3 className="h-4 w-4" aria-hidden="true" />}
        >
          Edit Record
        </Button>

        <Button
          variant="primary"
          size="md"
          loading={isGeneratingPdf}
          onClick={onDownloadPdf}
          leftIcon={<Download className="h-4 w-4" aria-hidden="true" />}
        >
          Download PDF
        </Button>

        <div ref={menuRef} className="relative">
          <Button
            variant="outline"
            size="md"
            aria-haspopup="menu"
            aria-expanded={moreOpen}
            aria-label={`More actions for ${recordName}`}
            onClick={() => setMoreOpen((prev) => !prev)}
            leftIcon={<MoreHorizontal className="h-4 w-4" aria-hidden="true" />}
            rightIcon={<ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            More Actions
          </Button>

          {moreOpen && (
            <div
              role="menu"
              aria-label="More record actions"
              className="absolute right-0 mt-1.5 w-48 rounded-xl border border-app-border bg-app-surface p-1.5 shadow-lg z-30"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMoreOpen(false);
                  onRename();
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-app-ink hover:bg-app-muted hover:text-brand transition-colors cursor-pointer"
              >
                <PencilLine className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Rename Record</span>
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMoreOpen(false);
                  onDuplicate();
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-app-ink hover:bg-app-muted hover:text-brand transition-colors cursor-pointer"
              >
                <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Duplicate Record</span>
              </button>

              <div className="my-1 border-t border-app-border-soft" role="separator" />

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMoreOpen(false);
                  onDelete();
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-danger-ink hover:bg-danger-soft transition-colors cursor-pointer"
              >
                <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Delete Record</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
