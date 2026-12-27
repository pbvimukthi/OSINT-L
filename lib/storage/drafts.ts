import { createEmptyCVFormData } from '@/types/cv';
import type { AppSetting, DraftRecord } from '@/types/record';
import {
  openDatabase,
  promisifyRequest,
  STORE_DRAFTS,
  STORE_SETTINGS,
  waitForTransaction,
} from './database';

export const ACTIVE_DRAFT_ID = 'active_draft';

export function createEmptyDraft(): DraftRecord {
  return {
    id: ACTIVE_DRAFT_ID,
    editingRecordId: null,
    editingDisplayName: null,
    editingHasCustomDisplayName: false,
    profilePhoto: null,
    profilePhotoMeta: null,
    data: createEmptyCVFormData(),
    isDirty: false,
    updatedAt: new Date().toISOString(),
  };
}

export async function getActiveDraft(): Promise<DraftRecord | null> {
  const db = await openDatabase();
  const tx = db.transaction(STORE_DRAFTS, 'readonly');
  const store = tx.objectStore(STORE_DRAFTS);
  const draft = await promisifyRequest<DraftRecord | undefined>(
    store.get(ACTIVE_DRAFT_ID),
  );
  return draft ?? null;
}

export async function saveActiveDraft(draft: DraftRecord): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction(STORE_DRAFTS, 'readwrite');
  const store = tx.objectStore(STORE_DRAFTS);
  store.put({
    ...draft,
    id: ACTIVE_DRAFT_ID,
    updatedAt: new Date().toISOString(),
  });
  await waitForTransaction(tx);
}

export async function clearActiveDraft(): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction(STORE_DRAFTS, 'readwrite');
  tx.objectStore(STORE_DRAFTS).delete(ACTIVE_DRAFT_ID);
  await waitForTransaction(tx);
}

export async function getSetting<T>(key: string): Promise<T | null> {
  const db = await openDatabase();
  const tx = db.transaction(STORE_SETTINGS, 'readonly');
  const item = await promisifyRequest<AppSetting<T> | undefined>(
    tx.objectStore(STORE_SETTINGS).get(key),
  );
  return item ? item.value : null;
}

export async function setSetting<T>(key: string, value: T): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction(STORE_SETTINGS, 'readwrite');
  const entry: AppSetting<T> = {
    key,
    value,
    updatedAt: new Date().toISOString(),
  };
  tx.objectStore(STORE_SETTINGS).put(entry);
  await waitForTransaction(tx);
}
