'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { Camera, ImagePlus, RefreshCw, Trash2, Upload } from 'lucide-react';
import type { ProfilePhotoMeta } from '@/types/record';
import {
  formatFileSize,
  validateProfileImageFile,
} from '@/lib/utils/imageUtils';
import { Button } from '@/components/ui/Button';

export interface ProfilePhotoUploadProps {
  photo: Blob | null;
  photoMeta: ProfilePhotoMeta | null;
  onChange: (blob: Blob | null, meta: ProfilePhotoMeta | null) => void;
}

export function ProfilePhotoUpload({
  photo,
  photoMeta,
  onChange,
}: ProfilePhotoUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const errorId = useId();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!photo) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(photo);
    setPreviewUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [photo]);

  const handleFileSelection = (file: File | undefined | null) => {
    if (!file) return;
    const validation = validateProfileImageFile(file);
    if (!validation.valid) {
      setError(validation.error ?? 'Invalid image file.');
      return;
    }

    setError(null);
    onChange(file, {
      name: file.name,
      type: file.type || 'image/jpeg',
      size: file.size,
    });
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    handleFileSelection(file);
    event.target.value = '';
  };

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    handleFileSelection(file);
  };

  const triggerFilePicker = () => {
    inputRef.current?.click();
  };

  const handleRemove = () => {
    setError(null);
    onChange(null, null);
  };

  return (
    <section
      aria-labelledby={`${inputId}-heading`}
      className="surface-card rounded-2xl p-5 sm:p-6"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        {/* Square Preview / Dropzone */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`relative flex h-32 w-32 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed transition-colors duration-150 ${
            isDragging
              ? 'border-brand bg-brand-soft'
              : previewUrl
                ? 'border-app-border bg-app-subtle'
                : 'border-app-border-strong bg-app-subtle hover:border-brand'
          }`}
        >
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Profile photo preview"
              className="h-full w-full object-cover"
            />
          ) : (
            <button
              type="button"
              onClick={triggerFilePicker}
              className="flex h-full w-full flex-col items-center justify-center gap-2 p-3 text-center text-app-secondary hover:text-brand transition-colors cursor-pointer"
              aria-label="Upload profile photo"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <Camera className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-xs font-medium leading-tight">
                Drop or click
              </span>
            </button>
          )}
        </div>

        {/* Details & Controls */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2
              id={`${inputId}-heading`}
              className="text-base font-semibold text-app-ink"
            >
              Profile Photo
            </h2>
            <span className="rounded-full bg-app-subtle border border-app-border px-2.5 py-0.5 text-xs text-app-secondary">
              Optional
            </span>
          </div>

          <p className="mt-1 text-sm text-app-secondary">
            Upload a square or portrait image (JPG, JPEG, PNG, or WebP, up to 10
            MB). Used in saved profile cards and placed in the upper-left corner
            of the generated PDF.
          </p>

          {photo && photoMeta && (
            <p className="mt-2 text-xs text-app-muted-ink truncate">
              Selected:{' '}
              <span className="font-medium text-app-ink">
                {photoMeta.name}
              </span>{' '}
              ({formatFileSize(photoMeta.size)})
            </p>
          )}

          <input
            ref={inputRef}
            id={inputId}
            name="profilePhoto"
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            onChange={handleInputChange}
            aria-describedby={error ? errorId : undefined}
            className="visually-hidden"
          />

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            {previewUrl ? (
              <>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={triggerFilePicker}
                  leftIcon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}
                >
                  Change Image
                </Button>
                <Button
                  variant="dangerOutline"
                  size="sm"
                  onClick={handleRemove}
                  leftIcon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
                >
                  Remove Image
                </Button>
              </>
            ) : (
              <Button
                variant="secondary"
                size="sm"
                onClick={triggerFilePicker}
                leftIcon={
                  isDragging ? (
                    <Upload className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <ImagePlus className="h-4 w-4" aria-hidden="true" />
                  )
                }
              >
                Upload Photo
              </Button>
            )}
          </div>

          {error && (
            <p
              id={errorId}
              role="alert"
              className="mt-2.5 text-xs font-medium text-danger-ink"
            >
              {error}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
