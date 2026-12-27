import {
  BACKUP_APP_NAME,
  BACKUP_FORMAT_VERSION,
  type BackupImportPreview,
  type BackupPhotoData,
  type BackupRecordItem,
  type DuplicateResolutionStrategy,
  type ImportExecutionResult,
  type ImportMode,
  type InvalidRecordIssue,
  type OSNITLBackupFile,
} from '@/types/backup';
import {
  createEmptyCVFormData,
  createStableId,
  DYNAMIC_FIELD_KEYS,
  type CVFormData,
  type DynamicEntry,
} from '@/types/cv';
import type { CVRecord } from '@/types/record';
import {
  blobToDataUrl,
  dataUrlToBlob,
  isValidImageDataUrl,
} from '@/lib/utils/imageUtils';
import { isValidGender } from '@/lib/utils/validation';
import {
  bulkPutRecordsAtomic,
  generateRecordId,
  getAllRecords,
  replaceAllRecordsAtomic,
} from './records';

export function getBackupFileName(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `OSNIT-L_Backup_${year}-${month}-${day}.json`;
}

export async function createBackupPayload(
  records?: CVRecord[],
): Promise<OSNITLBackupFile> {
  const allRecords = records ?? (await getAllRecords());
  const exportedRecords: BackupRecordItem[] = [];

  for (const record of allRecords) {
    let photoData: BackupPhotoData | null = null;
    if (record.profilePhoto instanceof Blob && record.profilePhoto.size > 0) {
      const dataUrl = await blobToDataUrl(record.profilePhoto);
      photoData = {
        dataUrl,
        mimeType: record.profilePhoto.type || record.profilePhotoMeta?.type || 'image/jpeg',
        name: record.profilePhotoMeta?.name || 'profile-photo.jpg',
        size: record.profilePhoto.size,
      };
    }

    exportedRecords.push({
      id: record.id,
      displayName: record.displayName,
      hasCustomDisplayName: Boolean(record.hasCustomDisplayName),
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
      profilePhoto: photoData,
      data: record.data,
    });
  }

  return {
    application: BACKUP_APP_NAME,
    formatVersion: BACKUP_FORMAT_VERSION,
    exportedAt: new Date().toISOString(),
    totalRecords: exportedRecords.length,
    records: exportedRecords,
  };
}

export async function exportBackupToFile(): Promise<{
  fileName: string;
  totalRecords: number;
}> {
  const records = await getAllRecords();
  if (records.length === 0) {
    return { fileName: '', totalRecords: 0 };
  }

  const payload = await createBackupPayload(records);
  const fileName = getBackupFileName();
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  try {
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return {
    fileName,
    totalRecords: payload.totalRecords,
  };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseDynamicArray(
  rawValue: unknown,
  fieldKey: string,
): { ok: true; entries: DynamicEntry[] } | { ok: false; reason: string } {
  if (rawValue === undefined || rawValue === null) {
    return { ok: true, entries: [] };
  }
  if (!Array.isArray(rawValue)) {
    return { ok: false, reason: `Field "${fieldKey}" must be a list.` };
  }

  const entries: DynamicEntry[] = [];
  for (const item of rawValue) {
    if (typeof item === 'string') {
      entries.push({ id: createStableId('entry'), value: item });
    } else if (isPlainObject(item) && typeof item.value === 'string') {
      entries.push({
        id: typeof item.id === 'string' && item.id.trim() ? item.id : createStableId('entry'),
        value: item.value,
      });
    } else {
      return { ok: false, reason: `Field "${fieldKey}" contains an invalid entry.` };
    }
  }
  return { ok: true, entries };
}

function validateAndParseRecord(
  raw: unknown,
  index: number,
): { ok: true; record: CVRecord } | { ok: false; issue: InvalidRecordIssue } {
  if (!isPlainObject(raw)) {
    return {
      ok: false,
      issue: { index, reason: 'Record item is not a valid object.' },
    };
  }

  const id = typeof raw.id === 'string' ? raw.id.trim() : '';
  if (!id) {
    return {
      ok: false,
      issue: { index, reason: 'Missing or empty record ID.' },
    };
  }

  if (!isPlainObject(raw.data)) {
    return {
      ok: false,
      issue: { index, recordId: id, reason: 'Missing or invalid CV data object.' },
    };
  }

  const rawData = raw.data;
  const parsedData: CVFormData = createEmptyCVFormData();

  if (rawData.fullName !== undefined && typeof rawData.fullName !== 'string') {
    return {
      ok: false,
      issue: { index, recordId: id, reason: 'Full Name must be a string.' },
    };
  }
  parsedData.fullName = typeof rawData.fullName === 'string' ? rawData.fullName : '';

  if (rawData.dob !== undefined && typeof rawData.dob !== 'string') {
    return {
      ok: false,
      issue: { index, recordId: id, reason: 'Date of Birth must be a string.' },
    };
  }
  parsedData.dob = typeof rawData.dob === 'string' ? rawData.dob : '';

  if (rawData.age !== undefined && typeof rawData.age !== 'string' && typeof rawData.age !== 'number') {
    return {
      ok: false,
      issue: { index, recordId: id, reason: 'Age must be a string or number.' },
    };
  }
  parsedData.age =
    rawData.age === undefined || rawData.age === null ? '' : String(rawData.age);

  const genderVal = rawData.gender ?? '';
  if (!isValidGender(genderVal)) {
    return {
      ok: false,
      issue: { index, recordId: id, reason: `Invalid gender value "${String(genderVal)}".` },
    };
  }
  parsedData.gender = genderVal;

  if (rawData.nationality !== undefined && typeof rawData.nationality !== 'string') {
    return {
      ok: false,
      issue: { index, recordId: id, reason: 'Nationality must be a string.' },
    };
  }
  parsedData.nationality =
    typeof rawData.nationality === 'string' ? rawData.nationality : '';

  if (rawData.extraNotes !== undefined && typeof rawData.extraNotes !== 'string') {
    return {
      ok: false,
      issue: { index, recordId: id, reason: 'Extra Notes must be a string.' },
    };
  }
  parsedData.extraNotes =
    typeof rawData.extraNotes === 'string' ? rawData.extraNotes : '';

  for (const key of DYNAMIC_FIELD_KEYS) {
    const parsedField = parseDynamicArray(rawData[key], key);
    if (!parsedField.ok) {
      return {
        ok: false,
        issue: { index, recordId: id, reason: parsedField.reason },
      };
    }
    parsedData[key] = parsedField.entries;
  }

  let profilePhoto: Blob | null = null;
  let profilePhotoMeta: CVRecord['profilePhotoMeta'] = null;

  if (raw.profilePhoto !== null && raw.profilePhoto !== undefined) {
    if (!isPlainObject(raw.profilePhoto) || typeof raw.profilePhoto.dataUrl !== 'string') {
      return {
        ok: false,
        issue: { index, recordId: id, reason: 'Profile photo entry is malformed.' },
      };
    }

    if (!isValidImageDataUrl(raw.profilePhoto.dataUrl)) {
      return {
        ok: false,
        issue: {
          index,
          recordId: id,
          reason: 'Profile photo has invalid or unsupported Base64 image data.',
        },
      };
    }

    try {
      profilePhoto = dataUrlToBlob(raw.profilePhoto.dataUrl);
      profilePhotoMeta = {
        name:
          typeof raw.profilePhoto.name === 'string' && raw.profilePhoto.name.trim()
            ? raw.profilePhoto.name
            : 'profile-photo.jpg',
        type: profilePhoto.type,
        size: profilePhoto.size,
      };
    } catch {
      return {
        ok: false,
        issue: {
          index,
          recordId: id,
          reason: 'Profile photo Base64 content is corrupted and cannot be decoded.',
        },
      };
    }
  }

  const now = new Date().toISOString();
  const createdAt =
    typeof raw.createdAt === 'string' && !Number.isNaN(new Date(raw.createdAt).getTime())
      ? raw.createdAt
      : now;
  const updatedAt =
    typeof raw.updatedAt === 'string' && !Number.isNaN(new Date(raw.updatedAt).getTime())
      ? raw.updatedAt
      : createdAt;

  const displayName =
    typeof raw.displayName === 'string' && raw.displayName.trim()
      ? raw.displayName.trim()
      : parsedData.fullName.trim() || 'Unnamed Record';

  const hasCustomDisplayName =
    typeof raw.hasCustomDisplayName === 'boolean'
      ? raw.hasCustomDisplayName
      : displayName !== (parsedData.fullName.trim() || 'Unnamed Record');

  return {
    ok: true,
    record: {
      id,
      displayName,
      hasCustomDisplayName,
      createdAt,
      updatedAt,
      profilePhoto,
      profilePhotoMeta,
      data: parsedData,
    },
  };
}

export async function parseAndValidateBackupFile(
  file: File,
): Promise<BackupImportPreview> {
  let rawText: string;
  try {
    rawText = await file.text();
  } catch {
    throw new Error('Unable to read the selected backup file.');
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error(
      'This file is not valid JSON. Please choose a valid OSNIT-L backup file.',
    );
  }

  if (!isPlainObject(parsed)) {
    throw new Error('Invalid backup structure: root value must be a JSON object.');
  }

  if (parsed.application !== BACKUP_APP_NAME) {
    throw new Error(
      `Unsupported backup file. Expected an "${BACKUP_APP_NAME}" backup file.`,
    );
  }

  if (typeof parsed.formatVersion !== 'number' || !Number.isInteger(parsed.formatVersion)) {
    throw new Error('Backup file is missing a valid format version.');
  }

  if (parsed.formatVersion !== BACKUP_FORMAT_VERSION) {
    throw new Error(
      `Unsupported backup format version (${parsed.formatVersion}). This version of OSNIT-L supports version ${BACKUP_FORMAT_VERSION}.`,
    );
  }

  if (!Array.isArray(parsed.records)) {
    throw new Error('Backup file is missing a valid records array.');
  }

  const exportedAt =
    typeof parsed.exportedAt === 'string' &&
    !Number.isNaN(new Date(parsed.exportedAt).getTime())
      ? parsed.exportedAt
      : '';

  const existingRecords = await getAllRecords();
  const existingIds = new Set(existingRecords.map((r) => r.id));
  const seenInBackup = new Set<string>();

  const validRecords: CVRecord[] = [];
  const newRecords: CVRecord[] = [];
  const duplicateRecords: CVRecord[] = [];
  const invalidRecords: InvalidRecordIssue[] = [];

  parsed.records.forEach((rawItem, index) => {
    const result = validateAndParseRecord(rawItem, index);
    if (!result.ok) {
      invalidRecords.push(result.issue);
      return;
    }

    const record = result.record;
    validRecords.push(record);

    if (existingIds.has(record.id) || seenInBackup.has(record.id)) {
      duplicateRecords.push(record);
    } else {
      newRecords.push(record);
    }
    seenInBackup.add(record.id);
  });

  return {
    fileName: file.name,
    application: parsed.application,
    formatVersion: parsed.formatVersion,
    exportedAt,
    totalInBackup: parsed.records.length,
    validRecords,
    newRecords,
    duplicateRecords,
    invalidRecords,
  };
}

export async function executeBackupImport(
  preview: BackupImportPreview,
  mode: ImportMode,
  duplicateStrategy: DuplicateResolutionStrategy = 'keep-both',
): Promise<ImportExecutionResult> {
  if (preview.validRecords.length === 0) {
    throw new Error('No valid records are available to import from this backup.');
  }

  if (mode === 'replace') {
    // Ensure unique IDs within the backup before committing atomically
    const usedIds = new Set<string>();
    const prepared: CVRecord[] = preview.validRecords.map((record) => {
      if (usedIds.has(record.id)) {
        const newId = generateRecordId();
        usedIds.add(newId);
        return { ...record, id: newId };
      }
      usedIds.add(record.id);
      return record;
    });

    await replaceAllRecordsAtomic(prepared);
    return {
      importedCount: prepared.length,
      skippedCount: 0,
      overwrittenCount: 0,
      duplicatedWithNewIdCount: 0,
      replacedTotal: prepared.length,
    };
  }

  // Merge mode
  const existingRecords = await getAllRecords();
  const existingIds = new Set(existingRecords.map((r) => r.id));
  const reservedIds = new Set(existingIds);
  const toCommit: CVRecord[] = [];

  let importedCount = 0;
  let skippedCount = 0;
  let overwrittenCount = 0;
  let duplicatedWithNewIdCount = 0;

  for (const record of preview.validRecords) {
    const isDuplicate = existingIds.has(record.id) || reservedIds.has(record.id);

    if (!isDuplicate) {
      reservedIds.add(record.id);
      toCommit.push(record);
      importedCount++;
      continue;
    }

    if (duplicateStrategy === 'skip') {
      skippedCount++;
      continue;
    }

    if (duplicateStrategy === 'overwrite') {
      toCommit.push(record);
      overwrittenCount++;
      continue;
    }

    // 'keep-both': generate a fresh non-colliding ID for the imported copy
    let freshId = generateRecordId();
    while (reservedIds.has(freshId)) {
      freshId = generateRecordId();
    }
    reservedIds.add(freshId);
    toCommit.push({
      ...record,
      id: freshId,
    });
    duplicatedWithNewIdCount++;
  }

  if (toCommit.length > 0) {
    await bulkPutRecordsAtomic(toCommit);
  }

  return {
    importedCount,
    skippedCount,
    overwrittenCount,
    duplicatedWithNewIdCount,
    replacedTotal: 0,
  };
}
