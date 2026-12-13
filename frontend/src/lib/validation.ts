export type PasswordChecks = {
  length: boolean;
  uppercase: boolean;
  lowercase: boolean;
  number: boolean;
  special: boolean;
};

export function checkPassword(pw: string): PasswordChecks {
  return {
    length: pw.length >= 8,
    uppercase: /[A-Z]/.test(pw),
    lowercase: /[a-z]/.test(pw),
    number: /[0-9]/.test(pw),
    special: /[^A-Za-z0-9]/.test(pw),
  };
}

export function isPasswordValid(pw: string): boolean {
  const c = checkPassword(pw);
  return c.length && c.uppercase && c.lowercase && c.number && c.special;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isFutureDate(value: string): boolean {
  if (!value) return false;
  const d = new Date(value);
  return !Number.isNaN(d.getTime()) && d.getTime() > Date.now();
}

/** Normalizes any list-ish API payload into an array. */
export function toList<T>(payload: unknown): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (payload && typeof payload === 'object') {
    for (const key of ['data', 'items', 'results', 'members', 'patients', 'plans', 'partnerships', 'providers', 'enrollments', 'invitations', 'prescriptions', 'records']) {
      const v = (payload as Record<string, unknown>)[key];
      if (Array.isArray(v)) return v as T[];
    }
  }
  return [];
}

export function getNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value))) return Number(value);
  return null;
}

export function getRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}

/** Pulls the first id-like value from an entity, tolerating id / _id / organizationId wrappers. */
export function entityId(entity: unknown): number | null {
  const rec = getRecord(entity);
  if (!rec) return null;
  for (const key of ['id', '_id', 'userId', 'patientId', 'hospitalId', 'hmoId', 'employerId', 'organizationId']) {
    const n = getNumber(rec[key]);
    if (n !== null) return n;
  }
  return null;
}

export function displayName(entity: unknown): string {
  const rec = getRecord(entity);
  if (!rec) return 'Unknown';
  const nameKeys = ['name', 'firstName', 'lastName', 'email', 'hmoNumber', 'hospitalNumber', 'medication'];
  for (const key of nameKeys) {
    const v = rec[key];
    if (typeof v === 'string' && v.trim()) return v;
  }
  if (typeof rec.firstName === 'string' && typeof rec.lastName === 'string') {
    return `${rec.firstName} ${rec.lastName}`;
  }
  const id = entityId(entity);
  return id !== null ? `Record #${id}` : 'Unknown';
}
