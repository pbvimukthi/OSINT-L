import {
  cloneCVFormData,
  createEmptyCVFormData,
  createStableId,
  DYNAMIC_FIELD_KEYS,
  type CVFormData,
} from '@/types/cv';
import type { CVRecord, ProfilePhotoMeta } from '@/types/record';
import {
  openDatabase,
  promisifyRequest,
  STORE_RECORDS,
  waitForTransaction,
} from './database';

export function generateRecordId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return createStableId('rec');
}

function normalizeRecord(raw: CVRecord): CVRecord {
  const normalizedData = createEmptyCVFormData();
  const src = raw.data ?? createEmptyCVFormData();

  normalizedData.fullName = typeof src.fullName === 'string' ? src.fullName : '';
  normalizedData.dob = typeof src.dob === 'string' ? src.dob : '';
  normalizedData.age = typeof src.age === 'string' ? src.age : '';
  normalizedData.gender = src.gender ?? '';
  normalizedData.nationality =
    typeof src.nationality === 'string' ? src.nationality : '';
  normalizedData.extraNotes =
    typeof src.extraNotes === 'string' ? src.extraNotes : '';

  for (const key of DYNAMIC_FIELD_KEYS) {
    const arr = Array.isArray(src[key]) ? src[key] : [];
    normalizedData[key] = arr.map((item) => ({
      id: typeof item?.id === 'string' && item.id ? item.id : createStableId('entry'),
      value: typeof item?.value === 'string' ? item.value : '',
    }));
  }

  return {
    id: raw.id,
    displayName:
      raw.displayName?.trim() || normalizedData.fullName.trim() || 'Unnamed Record',
    hasCustomDisplayName: Boolean(raw.hasCustomDisplayName),
    createdAt: raw.createdAt || new Date().toISOString(),
    updatedAt: raw.updatedAt || raw.createdAt || new Date().toISOString(),
    profilePhoto: raw.profilePhoto instanceof Blob ? raw.profilePhoto : null,
    profilePhotoMeta: raw.profilePhotoMeta ?? null,
    data: normalizedData,
  };
}

export async function getAllRecords(): Promise<CVRecord[]> {
  const db = await openDatabase();
  const tx = db.transaction(STORE_RECORDS, 'readonly');
  const store = tx.objectStore(STORE_RECORDS);
  const records = await promisifyRequest<CVRecord[]>(store.getAll());
  return records
    .map(normalizeRecord)
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
}

export async function getRecordById(id: string): Promise<CVRecord | null> {
  const db = await openDatabase();
  const tx = db.transaction(STORE_RECORDS, 'readonly');
  const store = tx.objectStore(STORE_RECORDS);
  const record = await promisifyRequest<CVRecord | undefined>(store.get(id));
  return record ? normalizeRecord(record) : null;
}

export interface SaveRecordInput {
  data: CVFormData;
  profilePhoto: Blob | null;
  profilePhotoMeta: ProfilePhotoMeta | null;
  displayName?: string;
}

export async function createRecord(input: SaveRecordInput): Promise<CVRecord> {
  const db = await openDatabase();
  const now = new Date().toISOString();
  const cleanedData = cloneCVFormData(input.data);
  const defaultName = cleanedData.fullName.trim() || 'Unnamed Record';
  const displayName = input.displayName?.trim() || defaultName;
  const hasCustomDisplayName = Boolean(
    input.displayName?.trim() && input.displayName.trim() !== defaultName,
  );

  const record: CVRecord = {
    id: generateRecordId(),
    displayName,
    hasCustomDisplayName,
    createdAt: now,
    updatedAt: now,
    profilePhoto: input.profilePhoto,
    profilePhotoMeta: input.profilePhoto ? input.profilePhotoMeta : null,
    data: cleanedData,
  };

  const tx = db.transaction(STORE_RECORDS, 'readwrite');
  const store = tx.objectStore(STORE_RECORDS);
  store.add(record);
  await waitForTransaction(tx);
  return record;
}

export async function updateRecord(
  id: string,
  input: SaveRecordInput,
): Promise<CVRecord> {
  const db = await openDatabase();
  const existing = await getRecordById(id);
  const now = new Date().toISOString();
  const cleanedData = cloneCVFormData(input.data);

  const hasCustom = existing?.hasCustomDisplayName ?? false;
  const derivedName = cleanedData.fullName.trim() || 'Unnamed Record';
  const displayName = hasCustom
    ? existing!.displayName
    : input.displayName?.trim() || derivedName;

  const updated: CVRecord = {
    id,
    displayName,
    hasCustomDisplayName: hasCustom,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
    profilePhoto: input.profilePhoto,
    profilePhotoMeta: input.profilePhoto ? input.profilePhotoMeta : null,
    data: cleanedData,
  };

  const tx = db.transaction(STORE_RECORDS, 'readwrite');
  const store = tx.objectStore(STORE_RECORDS);
  store.put(updated);
  await waitForTransaction(tx);
  return updated;
}

/**
 * Renames ONLY the record's displayName without modifying data.fullName.
 */
export async function renameRecord(
  id: string,
  newDisplayName: string,
): Promise<CVRecord> {
  const trimmed = newDisplayName.trim();
  if (!trimmed) {
    throw new Error('Record name cannot be empty.');
  }

  const existing = await getRecordById(id);
  if (!existing) {
    throw new Error('Record not found.');
  }

  const updated: CVRecord = {
    ...existing,
    displayName: trimmed,
    hasCustomDisplayName: true,
    updatedAt: new Date().toISOString(),
  };

  const db = await openDatabase();
  const tx = db.transaction(STORE_RECORDS, 'readwrite');
  tx.objectStore(STORE_RECORDS).put(updated);
  await waitForTransaction(tx);
  return updated;
}

export async function duplicateRecord(id: string): Promise<CVRecord> {
  const existing = await getRecordById(id);
  if (!existing) {
    throw new Error('Record not found.');
  }

  const now = new Date().toISOString();
  const clonedData = cloneCVFormData(existing.data);
  for (const key of DYNAMIC_FIELD_KEYS) {
    clonedData[key] = clonedData[key].map((entry) => ({
      id: createStableId('entry'),
      value: entry.value,
    }));
  }

  const clonedPhoto = existing.profilePhoto
    ? existing.profilePhoto.slice(0, existing.profilePhoto.size, existing.profilePhoto.type)
    : null;

  const copy: CVRecord = {
    id: generateRecordId(),
    displayName: `${existing.displayName} (Copy)`,
    hasCustomDisplayName: true,
    createdAt: now,
    updatedAt: now,
    profilePhoto: clonedPhoto,
    profilePhotoMeta: existing.profilePhotoMeta ? { ...existing.profilePhotoMeta } : null,
    data: clonedData,
  };

  const db = await openDatabase();
  const tx = db.transaction(STORE_RECORDS, 'readwrite');
  tx.objectStore(STORE_RECORDS).add(copy);
  await waitForTransaction(tx);
  return copy;
}

export async function deleteRecord(id: string): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction(STORE_RECORDS, 'readwrite');
  tx.objectStore(STORE_RECORDS).delete(id);
  await waitForTransaction(tx);
}

export async function clearAllRecords(): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction(STORE_RECORDS, 'readwrite');
  tx.objectStore(STORE_RECORDS).clear();
  await waitForTransaction(tx);
}

/**
 * Atomically puts multiple records inside a single IndexedDB readwrite transaction.
 */
export async function bulkPutRecordsAtomic(records: CVRecord[]): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction(STORE_RECORDS, 'readwrite');
  const store = tx.objectStore(STORE_RECORDS);
  for (const record of records) {
    store.put(record);
  }
  await waitForTransaction(tx);
}

/**
 * Atomically replaces all records in a single IndexedDB readwrite transaction.
 * If any put fails, the entire transaction aborts and existing data remains intact.
 */
export async function replaceAllRecordsAtomic(records: CVRecord[]): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction(STORE_RECORDS, 'readwrite');
  const store = tx.objectStore(STORE_RECORDS);
  store.clear();
  for (const record of records) {
    store.put(record);
  }
  await waitForTransaction(tx);
}
