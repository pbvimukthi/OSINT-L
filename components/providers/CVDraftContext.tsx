'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  cloneCVFormData,
  createDynamicEntry,
  createEmptyCVFormData,
  type CVFormData,
  type DynamicFieldKey,
  type GenderOption,
} from '@/types/cv';
import type { CVRecord, DraftRecord, ProfilePhotoMeta } from '@/types/record';
import { calculateAgeFromDob } from '@/lib/utils/calculateAge';
import { hasAnyFormContent } from '@/lib/utils/validation';
import {
  clearActiveDraft,
  createEmptyDraft,
  getActiveDraft,
  saveActiveDraft,
} from '@/lib/storage/drafts';
import { getAllRecords } from '@/lib/storage/records';

interface CVDraftContextValue {
  draft: DraftRecord;
  hydrated: boolean;
  recordsCount: number;
  recordsRevision: number;
  refreshRecordsMeta: () => Promise<void>;
  notifyRecordDeleted: (id: string) => void;
  notifyAllRecordsCleared: () => void;
  updateField: <K extends 'fullName' | 'nationality' | 'extraNotes'>(
    field: K,
    value: string,
  ) => void;
  updateDob: (dob: string) => void;
  updateGender: (gender: GenderOption) => void;
  addDynamicItem: (field: DynamicFieldKey, initialValue?: string) => string;
  updateDynamicItem: (
    field: DynamicFieldKey,
    entryId: string,
    value: string,
  ) => void;
  removeDynamicItem: (field: DynamicFieldKey, entryId: string) => void;
  setProfilePhoto: (blob: Blob | null, meta: ProfilePhotoMeta | null) => void;
  loadRecordForEditing: (record: CVRecord) => void;
  markAsSavedRecord: (record: CVRecord) => void;
  resetForm: () => Promise<void>;
  hasUnsavedContent: boolean;
}

const CVDraftContext = createContext<CVDraftContextValue | null>(null);

export function CVDraftProvider({ children }: { children: React.ReactNode }) {
  const [draft, setDraft] = useState<DraftRecord>(() => createEmptyDraft());
  const [hydrated, setHydrated] = useState(false);
  const [recordsCount, setRecordsCount] = useState(0);
  const [recordsRevision, setRecordsRevision] = useState(0);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const skipNextPersistRef = useRef(true);

  const refreshRecordsMeta = useCallback(async () => {
    try {
      const all = await getAllRecords();
      setRecordsCount(all.length);
      setRecordsRevision((rev) => rev + 1);
    } catch {
      // IndexedDB unavailable or blocked
    }
  }, []);

  // Hydrate unfinished draft & saved record count from IndexedDB on startup
  useEffect(() => {
    let active = true;

    async function hydrate() {
      try {
        const [storedDraft, allRecords] = await Promise.all([
          getActiveDraft(),
          getAllRecords(),
        ]);
        if (!active) return;

        setRecordsCount(allRecords.length);

        if (storedDraft) {
          // Ensure editingRecordId still points to an existing saved record
          const stillExists = storedDraft.editingRecordId
            ? allRecords.some((r) => r.id === storedDraft.editingRecordId)
            : false;

          skipNextPersistRef.current = true;
          setDraft({
            ...storedDraft,
            editingRecordId: stillExists ? storedDraft.editingRecordId : null,
            editingDisplayName: stillExists
              ? storedDraft.editingDisplayName
              : null,
            editingHasCustomDisplayName: stillExists
              ? storedDraft.editingHasCustomDisplayName
              : false,
            data: cloneCVFormData(storedDraft.data ?? createEmptyCVFormData()),
            profilePhoto:
              storedDraft.profilePhoto instanceof Blob
                ? storedDraft.profilePhoto
                : null,
          });
        }
      } catch {
        // Fallback cleanly to empty draft
      } finally {
        if (active) {
          setHydrated(true);
        }
      }
    }

    hydrate();
    return () => {
      active = false;
    };
  }, []);

  // Persist draft changes to IndexedDB (separate from saved records)
  useEffect(() => {
    if (!hydrated) return;
    if (skipNextPersistRef.current) {
      skipNextPersistRef.current = false;
      return;
    }

    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
    }

    saveTimerRef.current = setTimeout(() => {
      saveActiveDraft(draft).catch(() => {
        // Ignore transient storage errors during autosave
      });
    }, 250);

    return () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
    };
  }, [draft, hydrated]);

  // Warn before closing/reloading browser tab when there are unsaved changes
  const hasUnsavedContent =
    draft.isDirty &&
    (hasAnyFormContent(draft.data, Boolean(draft.profilePhoto)) ||
      Boolean(draft.editingRecordId));

  useEffect(() => {
    if (!hasUnsavedContent) return;

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedContent]);

  const updateField = useCallback(
    <K extends 'fullName' | 'nationality' | 'extraNotes'>(
      field: K,
      value: string,
    ) => {
      setDraft((prev) => ({
        ...prev,
        isDirty: true,
        updatedAt: new Date().toISOString(),
        data: {
          ...prev.data,
          [field]: value,
        },
      }));
    },
    [],
  );

  const updateDob = useCallback((dob: string) => {
    const computedAge = calculateAgeFromDob(dob);
    setDraft((prev) => ({
      ...prev,
      isDirty: true,
      updatedAt: new Date().toISOString(),
      data: {
        ...prev.data,
        dob,
        age: computedAge,
      },
    }));
  }, []);

  const updateGender = useCallback((gender: GenderOption) => {
    setDraft((prev) => ({
      ...prev,
      isDirty: true,
      updatedAt: new Date().toISOString(),
      data: {
        ...prev.data,
        gender,
      },
    }));
  }, []);

  const addDynamicItem = useCallback(
    (field: DynamicFieldKey, initialValue = '') => {
      const entry = createDynamicEntry(initialValue);
      setDraft((prev) => ({
        ...prev,
        isDirty: true,
        updatedAt: new Date().toISOString(),
        data: {
          ...prev.data,
          [field]: [...prev.data[field], entry],
        },
      }));
      return entry.id;
    },
    [],
  );

  const updateDynamicItem = useCallback(
    (field: DynamicFieldKey, entryId: string, value: string) => {
      setDraft((prev) => ({
        ...prev,
        isDirty: true,
        updatedAt: new Date().toISOString(),
        data: {
          ...prev.data,
          [field]: prev.data[field].map((item) =>
            item.id === entryId ? { ...item, value } : item,
          ),
        },
      }));
    },
    [],
  );

  const removeDynamicItem = useCallback(
    (field: DynamicFieldKey, entryId: string) => {
      setDraft((prev) => ({
        ...prev,
        isDirty: true,
        updatedAt: new Date().toISOString(),
        data: {
          ...prev.data,
          [field]: prev.data[field].filter((item) => item.id !== entryId),
        },
      }));
    },
    [],
  );

  const setProfilePhoto = useCallback(
    (blob: Blob | null, meta: ProfilePhotoMeta | null) => {
      setDraft((prev) => ({
        ...prev,
        isDirty: true,
        updatedAt: new Date().toISOString(),
        profilePhoto: blob,
        profilePhotoMeta: blob ? meta : null,
      }));
    },
    [],
  );

  const loadRecordForEditing = useCallback((record: CVRecord) => {
    const clonedData: CVFormData = cloneCVFormData(record.data);
    // Keep age synced with dob if dob exists and age is empty
    if (clonedData.dob && !clonedData.age) {
      clonedData.age = calculateAgeFromDob(clonedData.dob);
    }

    const nextDraft: DraftRecord = {
      id: 'active_draft',
      editingRecordId: record.id,
      editingDisplayName: record.displayName,
      editingHasCustomDisplayName: Boolean(record.hasCustomDisplayName),
      profilePhoto: record.profilePhoto,
      profilePhotoMeta: record.profilePhotoMeta,
      data: clonedData,
      isDirty: false,
      updatedAt: new Date().toISOString(),
    };

    setDraft(nextDraft);
    saveActiveDraft(nextDraft).catch(() => {});
  }, []);

  const markAsSavedRecord = useCallback((record: CVRecord) => {
    setDraft((prev) => {
      const next: DraftRecord = {
        ...prev,
        editingRecordId: record.id,
        editingDisplayName: record.displayName,
        editingHasCustomDisplayName: Boolean(record.hasCustomDisplayName),
        isDirty: false,
        updatedAt: record.updatedAt,
      };
      saveActiveDraft(next).catch(() => {});
      return next;
    });
  }, []);

  const resetForm = useCallback(async () => {
    const empty = createEmptyDraft();
    skipNextPersistRef.current = true;
    setDraft(empty);
    await clearActiveDraft().catch(() => {});
  }, []);

  const notifyRecordDeleted = useCallback((deletedId: string) => {
    setDraft((prev) => {
      if (prev.editingRecordId !== deletedId) return prev;
      return {
        ...prev,
        editingRecordId: null,
        editingDisplayName: null,
        editingHasCustomDisplayName: false,
      };
    });
    refreshRecordsMeta();
  }, [refreshRecordsMeta]);

  const notifyAllRecordsCleared = useCallback(() => {
    setDraft((prev) => {
      if (!prev.editingRecordId) return prev;
      return {
        ...prev,
        editingRecordId: null,
        editingDisplayName: null,
        editingHasCustomDisplayName: false,
      };
    });
    setRecordsCount(0);
    setRecordsRevision((rev) => rev + 1);
  }, []);

  return (
    <CVDraftContext.Provider
      value={{
        draft,
        hydrated,
        recordsCount,
        recordsRevision,
        refreshRecordsMeta,
        notifyRecordDeleted,
        notifyAllRecordsCleared,
        updateField,
        updateDob,
        updateGender,
        addDynamicItem,
        updateDynamicItem,
        removeDynamicItem,
        setProfilePhoto,
        loadRecordForEditing,
        markAsSavedRecord,
        resetForm,
        hasUnsavedContent,
      }}
    >
      {children}
    </CVDraftContext.Provider>
  );
}

export function useCVDraft(): CVDraftContextValue {
  const ctx = useContext(CVDraftContext);
  if (!ctx) {
    throw new Error('useCVDraft must be used within a CVDraftProvider.');
  }
  return ctx;
}
