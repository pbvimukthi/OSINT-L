'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Copy,
  Edit3,
  Globe2,
  MoreVertical,
  PencilLine,
  Trash2,
  UserRound,
} from 'lucide-react';
import type { CVRecord } from '@/types/record';

export interface RecordCardProps {
  record: CVRecord;
  onRename: (record: CVRecord) => void;
  onEdit: (record: CVRecord) => void;
  onDuplicate: (record: CVRecord) => void;
  onDelete: (record: CVRecord) => void;
}

export const RecordCard = React.memo(function RecordCard({
  record,
  onRename,
  onEdit,
  onDuplicate,
  onDelete,
}: RecordCardProps) {
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!record.profilePhoto) {
      setPhotoUrl(null);
      return;
    }
    const url = URL.createObjectURL(record.profilePhoto);
    setPhotoUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [record.profilePhoto]);

  useEffect(() => {
    if (!menuOpen) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [menuOpen]);

  const profileHref = `/records/${encodeURIComponent(record.id)}`;
  const fullName = record.data.fullName.trim();
  const age = record.data.age.trim();
  const nationality = record.data.nationality.trim();
  const showOriginalSubname =
    fullName && fullName.toLowerCase() !== record.displayName.trim().toLowerCase();

  const initials = (record.displayName || fullName || 'U')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.2 }}
      className="surface-card group relative flex flex-col rounded-2xl transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/40"
    >
      {/* Three-dot action menu (independent from card link) */}
      <div ref={menuContainerRef} className="absolute top-3 right-3 z-20">
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          aria-label={`Actions for ${record.displayName}`}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-app-border bg-app-surface/95 text-app-muted-ink shadow-xs hover:border-brand/40 hover:bg-brand-soft hover:text-brand-ink transition-colors cursor-pointer"
        >
          <MoreVertical className="h-4 w-4" aria-hidden="true" />
        </button>

        {menuOpen && (
          <div
            role="menu"
            aria-label={`${record.displayName} options`}
            className="absolute right-0 mt-1.5 w-48 rounded-xl border border-app-border bg-app-surface p-1.5 shadow-lg z-30"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onRename(record);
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
                setMenuOpen(false);
                onEdit(record);
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-app-ink hover:bg-app-muted hover:text-brand transition-colors cursor-pointer"
            >
              <Edit3 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Edit Record</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onDuplicate(record);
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
                setMenuOpen(false);
                onDelete(record);
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-danger-ink hover:bg-danger-soft transition-colors cursor-pointer"
            >
              <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Delete Record</span>
            </button>
          </div>
        )}
      </div>

      {/* Main clickable portfolio card */}
      <Link
        href={profileHref}
        className="flex flex-1 flex-col rounded-2xl overflow-hidden focus-visible:outline-offset-2"
      >
        {/* Prominent Profile Photo Area */}
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-app-subtle border-b border-app-border-soft">
          {photoUrl ? (
            <img
              src={photoUrl}
              alt={`${record.displayName} profile photo`}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-app-subtle text-brand">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-soft border border-brand-soft-border text-xl font-bold tracking-tight text-brand-ink">
                {initials || <UserRound className="h-7 w-7" aria-hidden="true" />}
              </div>
            </div>
          )}
        </div>

        {/* Minimal, Uncrowded Card Content */}
        <div className="flex flex-1 flex-col justify-between p-4">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-app-ink truncate group-hover:text-brand transition-colors">
              {record.displayName}
            </h2>
            {showOriginalSubname && (
              <p className="mt-0.5 text-xs text-app-secondary truncate">
                {fullName}
              </p>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {age && (
              <span className="inline-flex items-center rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-medium text-brand-ink">
                Age {age}
              </span>
            )}
            {nationality && (
              <span className="inline-flex items-center gap-1 rounded-full bg-app-subtle border border-app-border px-2.5 py-0.5 text-xs font-medium text-app-muted-ink max-w-full truncate">
                <Globe2 className="h-3 w-3 shrink-0 text-app-secondary" aria-hidden="true" />
                <span className="truncate">{nationality}</span>
              </span>
            )}
            {!age && !nationality && (
              <span className="text-xs text-app-placeholder">View profile</span>
            )}
          </div>
        </div>
      </Link>
    </motion.article>
  );
});
