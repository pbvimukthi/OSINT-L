import {
  type CVFormData,
  DYNAMIC_FIELD_KEYS,
  type GenderOption,
} from '@/types/cv';

export interface FormValidationErrors {
  dob?: string;
  general?: string;
}

const VALID_GENDERS: Set<string> = new Set(['', 'Male', 'Female', 'Other']);

export function isValidGender(value: unknown): value is GenderOption {
  return typeof value === 'string' && VALID_GENDERS.has(value);
}

/**
 * Validates CV form data without adding any mandatory fields that did not exist
 * in the original OSNIT-L application.
 */
export function validateCVForm(data: CVFormData): FormValidationErrors {
  const errors: FormValidationErrors = {};

  if (data.dob) {
    const parsed = new Date(data.dob);
    if (Number.isNaN(parsed.getTime())) {
      errors.dob = 'Please enter a valid Date of Birth.';
    } else if (parsed.getTime() > Date.now()) {
      errors.dob = 'Date of Birth cannot be in the future.';
    }
  }

  return errors;
}

export function hasAnyFormContent(data: CVFormData, hasPhoto: boolean): boolean {
  if (hasPhoto) return true;
  if (
    data.fullName.trim() ||
    data.dob.trim() ||
    data.age.trim() ||
    data.gender.trim() ||
    data.nationality.trim() ||
    data.extraNotes.trim()
  ) {
    return true;
  }

  for (const key of DYNAMIC_FIELD_KEYS) {
    if (data[key].some((entry) => entry.value.trim().length > 0)) {
      return true;
    }
  }

  return false;
}

export function countFilledEntries(data: CVFormData): number {
  let count = 0;
  if (data.fullName.trim()) count++;
  if (data.dob.trim()) count++;
  if (data.gender.trim()) count++;
  if (data.nationality.trim()) count++;
  if (data.extraNotes.trim()) count++;

  for (const key of DYNAMIC_FIELD_KEYS) {
    count += data[key].filter((e) => e.value.trim().length > 0).length;
  }
  return count;
}

export function formatRecordDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return 'Unknown date';
  }
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

export function formatRecordDateTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return 'Unknown date';
  }
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}
