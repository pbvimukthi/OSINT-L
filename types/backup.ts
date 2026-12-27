import type { CVFormData } from './cv';
import type { CVRecord } from './record';

export const BACKUP_APP_NAME = 'OSNIT-L' as const;
export const BACKUP_FORMAT_VERSION = 1 as const;

export interface BackupPhotoData {
  dataUrl: string;
  mimeType: string;
  name: string;
  size: number;
}

export interface BackupRecordItem {
  id: string;
  displayName: string;
  hasCustomDisplayName?: boolean;
  createdAt: string;
  updatedAt: string;
  profilePhoto: BackupPhotoData | null;
  data: CVFormData;
}

export interface OSNITLBackupFile {
  application: typeof BACKUP_APP_NAME;
  formatVersion: number;
  exportedAt: string;
  totalRecords: number;
  records: BackupRecordItem[];
}

export interface InvalidRecordIssue {
  index: number;
  recordId?: string;
  reason: string;
}

export interface BackupImportPreview {
  fileName: string;
  application: string;
  formatVersion: number;
  exportedAt: string;
  totalInBackup: number;
  validRecords: CVRecord[];
  newRecords: CVRecord[];
  duplicateRecords: CVRecord[];
  invalidRecords: InvalidRecordIssue[];
}

export type DuplicateResolutionStrategy = 'keep-both' | 'skip' | 'overwrite';

export type ImportMode = 'merge' | 'replace';

export interface ImportExecutionResult {
  importedCount: number;
  skippedCount: number;
  overwrittenCount: number;
  duplicatedWithNewIdCount: number;
  replacedTotal: number;
}
