const BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') || 'http://localhost:8030';

const TOKEN_KEY = 'haven.auth.token';
const USER_KEY = 'haven.auth.user';
const WORKSPACE_KEY = 'haven.auth.workspace';

export type ApiEnvelope<T> = {
  success: boolean;
  message?: string;
  data?: T;
  errors?: unknown;
};

export class ApiError extends Error {
  status: number;
  fieldErrors: Record<string, string>;

  constructor(message: string, status: number, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export function getToken(): string | null {
  try {
    return window.sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setSession(token: string, user?: unknown): void {
  try {
    window.sessionStorage.setItem(TOKEN_KEY, token);
    if (user !== undefined) window.sessionStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch {
    // storage unavailable (private mode): session stays in memory only
  }
}

export function getStoredUser<T>(): T | null {
  try {
    const raw = window.sessionStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function getStoredWorkspace<T>(): T | null {
  try {
    const raw = window.sessionStorage.getItem(WORKSPACE_KEY);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function setStoredWorkspace(workspace: unknown | null): void {
  try {
    if (workspace) window.sessionStorage.setItem(WORKSPACE_KEY, JSON.stringify(workspace));
    else window.sessionStorage.removeItem(WORKSPACE_KEY);
  } catch {
    // storage unavailable (private mode): workspace selection stays in memory only
  }
}

export function clearSession(): void {
  try {
    window.sessionStorage.removeItem(TOKEN_KEY);
    window.sessionStorage.removeItem(USER_KEY);
    window.sessionStorage.removeItem(WORKSPACE_KEY);
  } catch {
    // ignore
  }
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  orgId?: number;
  query?: Record<string, string | number | undefined>;
};

function extractFieldErrors(errors: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (Array.isArray(errors)) {
    for (const e of errors) {
      if (e && typeof e === 'object' && 'field' in e && 'message' in e) {
        const f = e as { field: unknown; message: unknown };
        if (typeof f.field === 'string' && typeof f.message === 'string') out[f.field] = f.message;
      }
    }
  } else if (errors && typeof errors === 'object') {
    for (const [k, v] of Object.entries(errors as Record<string, unknown>)) {
      if (typeof v === 'string') out[k] = v;
      else if (Array.isArray(v) && v.length && typeof v[0] === 'string') out[k] = v[0];
    }
  }
  return out;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, orgId, query } = options;
  let url = `${BASE_URL}${path}`;
  if (query) {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== '') params.set(k, String(v));
    }
    const qs = params.toString();
    if (qs) url += `?${qs}`;
  }

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (orgId !== undefined) headers['x-organization-id'] = String(orgId);
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers,
      credentials: 'include',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Cannot reach the Haven server. Check that the backend is running and try again.', 0);
  }

  let payload: ApiEnvelope<T> | null = null;
  try {
    payload = (await res.json()) as ApiEnvelope<T>;
  } catch {
    // non-JSON response body
  }

  if (!res.ok || !payload || payload.success === false) {
    const message =
      payload?.message ||
      (res.status === 0 ? 'Network error' : `Request failed with status ${res.status}`);
    throw new ApiError(message, res.status, extractFieldErrors(payload?.errors));
  }

  return payload.data as T;
}

export const api = {
  get: <T>(path: string, options?: RequestOptions) => request<T>(path, { ...options, method: 'GET' }),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: 'POST', body }),
};

export { BASE_URL };
