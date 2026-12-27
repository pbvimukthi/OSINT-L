/**
 * Calculates age from a YYYY-MM-DD Date of Birth string using the exact
 * formula from the original OSNIT-L application:
 *   Math.floor((Date.now() - birth.getTime()) / (1000 * 60 * 60 * 24 * 365.25))
 */
export function calculateAgeFromDob(dob: string, nowMs: number = Date.now()): string {
  if (!dob || !dob.trim()) {
    return '';
  }

  const birth = new Date(dob);
  if (Number.isNaN(birth.getTime())) {
    return '';
  }

  const diffMs = nowMs - birth.getTime();
  const age = Math.floor(diffMs / (1000 * 60 * 60 * 24 * 365.25));

  if (age < 0) {
    return '0';
  }

  return String(age);
}
