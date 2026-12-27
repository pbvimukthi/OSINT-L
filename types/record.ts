import type { CVFormData } from './cv';

export interface ProfilePhotoMeta {
  name: string;
  type: string;
  size: number;
}

export interface CVRecord {
  id: string;
  displayName: string;
  hasCustomDisplayName?: boolean;
  createdAt: string;
  updatedAt: string;
  profilePhoto: Blob | null;
  profilePhotoMeta: ProfilePhotoMeta | null;
  data: CVFormData;
}

export interface DraftRecord {
  id: string;
  editingRecordId: string | null;
  editingDisplayName: string | null;
  editingHasCustomDisplayName?: boolean;
  profilePhoto: Blob | null;
  profilePhotoMeta: ProfilePhotoMeta | null;
  data: CVFormData;
  isDirty: boolean;
  updatedAt: string;
}

export interface AppSetting<T = unknown> {
  key: string;
  value: T;
  updatedAt: string;
}
