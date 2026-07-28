export interface StoredAdminAuth {
  email: string;
  emailHash: string;
  hash: string;
  salt: string;
  iterations: number;
  createdAt: string;
}

const ADMIN_AUTH_STORAGE_KEY = 'kmc_admin_auth_v2';
const DEFAULT_ADMIN_EMAIL = 'admin@kapiomind.com';
const DEFAULT_ADMIN_PASSCODE = 'KMC2026!';

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T | null> {
  try {
    const response = await fetch(path, init);
    if (!response.ok) {
      throw new Error(`Request failed with ${response.status}`);
    }
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

function normalizeAdminEmail(email: string): string {
  return email.trim().toLowerCase();
}

function normalizeAdminPasscode(passcode: string): string {
  return passcode.trim();
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function sha256Hex(value: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(value);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return bytesToHex(new Uint8Array(digest));
}

async function deriveCredentialHash(email: string, passcode: string, salt: string, iterations: number): Promise<string> {
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(`${normalizeAdminEmail(email)}:${normalizeAdminPasscode(passcode)}`),
    'PBKDF2',
    false,
    ['deriveBits']
  );

  const saltBytes = Uint8Array.from(salt.match(/.{1,2}/g)?.map((chunk) => parseInt(chunk, 16)) || []);
  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes,
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );

  return bytesToHex(new Uint8Array(derivedBits));
}

function createSalt(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return bytesToHex(bytes);
}

export async function createAdminCredentialRecord(email: string, passcode: string): Promise<StoredAdminAuth> {
  const normalizedEmail = normalizeAdminEmail(email || DEFAULT_ADMIN_EMAIL);
  const normalizedPasscode = normalizeAdminPasscode(passcode || DEFAULT_ADMIN_PASSCODE);
  const salt = createSalt();
  const iterations = 220000;
  const hash = await deriveCredentialHash(normalizedEmail, normalizedPasscode, salt, iterations);
  const emailHash = await sha256Hex(normalizedEmail);

  return {
    email: normalizedEmail,
    emailHash,
    hash,
    salt,
    iterations,
    createdAt: new Date().toISOString(),
  };
}

export async function verifyAdminCredentials(stored: StoredAdminAuth | null, email: string, passcode: string): Promise<boolean> {
  if (!stored) return false;

  const normalizedEmail = normalizeAdminEmail(email || '');
  const normalizedPasscode = normalizeAdminPasscode(passcode || '');
  const emailHash = await sha256Hex(normalizedEmail);

  if (stored.emailHash !== emailHash) return false;

  const hash = await deriveCredentialHash(normalizedEmail, normalizedPasscode, stored.salt, stored.iterations);
  return stored.hash === hash;
}

export async function loadStoredAdminAuth(): Promise<StoredAdminAuth | null> {
  const fromServer = await apiFetch<{ success: boolean; record: StoredAdminAuth | null }>('/api/admin/auth/record');
  if (fromServer?.record) {
    return fromServer.record;
  }

  if (typeof window === 'undefined') return null;

  const raw = window.localStorage.getItem(ADMIN_AUTH_STORAGE_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as StoredAdminAuth;
  } catch {
    return null;
  }
}

export async function saveStoredAdminAuth(record: StoredAdminAuth): Promise<void> {
  await apiFetch<{ success: boolean; record: StoredAdminAuth }>('/api/admin/auth/record', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(record),
  });

  if (typeof window === 'undefined') return;
  window.localStorage.setItem(ADMIN_AUTH_STORAGE_KEY, JSON.stringify(record));
  window.localStorage.setItem('kmc_admin_email', record.email);
}

export async function ensureAdminCredentialRecord(): Promise<StoredAdminAuth> {
  const existing = await loadStoredAdminAuth();
  if (existing) return existing;

  const created = await createAdminCredentialRecord(DEFAULT_ADMIN_EMAIL, DEFAULT_ADMIN_PASSCODE);
  await saveStoredAdminAuth(created);
  return created;
}
