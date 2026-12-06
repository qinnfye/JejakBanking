import {
  ConsentItem,
  INITIAL_CONSENTS,
  INITIAL_POCKETS,
  INITIAL_TRANSACTIONS,
  Language,
  PocketItem,
  TracingPolicy,
  TransactionItem,
} from '../data/jejakData';

export interface RegisteredAccount {
  id: string;
  email: string;
  displayName: string;
  securityPhrase: string;
  saltHex: string;
  passwordHashHex: string;
  createdAt: string;
}

export interface SessionUser {
  id: string;
  email: string;
  displayName: string;
  securityPhrase: string;
  isDemo?: boolean;
}

export interface UserWorkspaceData {
  policy: TracingPolicy;
  gpsEnabled: boolean;
  isFrozen: boolean;
  lang: Language;
  verifiedPins: string[];
  pockets: PocketItem[];
  transactions: TransactionItem[];
  consents: ConsentItem[];
}

const ACCOUNTS_KEY = 'jejak_accounts_v1';
const WORKSPACE_PREFIX = 'jejak_workspace_v1_';

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function fromHex(hex: string): Uint8Array {
  const clean = hex.trim();
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i += 1) {
    out[i] = Number.parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function derivePasswordHash(password: string, salt: Uint8Array): Promise<string> {
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );
  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: salt.buffer as ArrayBuffer,
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );
  return toHex(new Uint8Array(derivedBits));
}

function readAccounts(): RegisteredAccount[] {
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as RegisteredAccount[]) : [];
  } catch {
    return [];
  }
}

function writeAccounts(accounts: RegisteredAccount[]): void {
  window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

export function normalizeIdentifier(input: string): string {
  return input.trim().toLowerCase();
}

export function lookupSecurityPhrase(identifier: string): string | null {
  const normalized = normalizeIdentifier(identifier);
  if (!normalized) return null;
  const account = readAccounts().find((a) => a.email === normalized);
  return account ? account.securityPhrase : null;
}

export function createDefaultWorkspace(): UserWorkspaceData {
  return {
    policy: 'FIFO',
    gpsEnabled: true,
    isFrozen: false,
    lang: 'en',
    verifiedPins: [],
    pockets: INITIAL_POCKETS.map((p) => ({ ...p })),
    transactions: INITIAL_TRANSACTIONS.map((t) => ({ ...t })),
    consents: INITIAL_CONSENTS.map((c) => ({ ...c })),
  };
}

export function loadWorkspace(userId: string): UserWorkspaceData {
  try {
    const raw = window.localStorage.getItem(`${WORKSPACE_PREFIX}${userId}`);
    if (!raw) {
      const fresh = createDefaultWorkspace();
      saveWorkspace(userId, fresh);
      return fresh;
    }
    const parsed = JSON.parse(raw) as Partial<UserWorkspaceData>;
    return {
      policy: parsed.policy === 'Pro-rata' ? 'Pro-rata' : 'FIFO',
      gpsEnabled: typeof parsed.gpsEnabled === 'boolean' ? parsed.gpsEnabled : true,
      isFrozen: typeof parsed.isFrozen === 'boolean' ? parsed.isFrozen : false,
      lang: parsed.lang === 'bm' ? 'bm' : 'en',
      verifiedPins: Array.isArray(parsed.verifiedPins) ? parsed.verifiedPins : [],
      pockets: Array.isArray(parsed.pockets) ? parsed.pockets : INITIAL_POCKETS.map((p) => ({ ...p })),
      transactions: Array.isArray(parsed.transactions)
        ? parsed.transactions
        : INITIAL_TRANSACTIONS.map((t) => ({ ...t })),
      consents: Array.isArray(parsed.consents)
        ? parsed.consents
        : INITIAL_CONSENTS.map((c) => ({ ...c })),
    };
  } catch {
    return createDefaultWorkspace();
  }
}

export function saveWorkspace(userId: string, workspace: UserWorkspaceData): void {
  try {
    window.localStorage.setItem(`${WORKSPACE_PREFIX}${userId}`, JSON.stringify(workspace));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export async function signUpAccount(params: {
  displayName: string;
  email: string;
  password: string;
  securityPhrase: string;
}): Promise<SessionUser> {
  const email = normalizeIdentifier(params.email);
  const displayName = params.displayName.trim().slice(0, 120);
  const securityPhrase = (params.securityPhrase.trim() || 'Pandan Hijau 26').slice(0, 80);

  if (!displayName || displayName.length < 2) {
    throw new Error('Please enter your full name (at least 2 characters).');
  }
  if (!email || email.length < 4) {
    throw new Error('Please enter a valid email address or mobile Jejak ID.');
  }
  if (params.password.length < 8) {
    throw new Error('Password must be at least 8 characters long.');
  }

  const accounts = readAccounts();
  if (accounts.some((a) => a.email === email)) {
    throw new Error('An account with this email or Jejak ID already exists. Please sign in.');
  }

  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  const passwordHashHex = await derivePasswordHash(params.password, salt);

  const id =
    typeof crypto.randomUUID === 'function'
      ? `usr_${crypto.randomUUID()}`
      : `usr_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

  const newAccount: RegisteredAccount = {
    id,
    email,
    displayName,
    securityPhrase,
    saltHex: toHex(salt),
    passwordHashHex,
    createdAt: new Date().toISOString(),
  };

  writeAccounts([...accounts, newAccount]);
  saveWorkspace(id, createDefaultWorkspace());

  return {
    id,
    email,
    displayName,
    securityPhrase,
  };
}

export async function signInAccount(params: {
  email: string;
  password: string;
}): Promise<SessionUser> {
  const email = normalizeIdentifier(params.email);
  if (!email || !params.password) {
    throw new Error('Please enter your Jejak ID / email and password.');
  }

  const accounts = readAccounts();
  const account = accounts.find((a) => a.email === email);
  if (!account) {
    throw new Error('No account found for that email or Jejak ID. Please sign up first.');
  }

  const salt = fromHex(account.saltHex);
  const candidateHash = await derivePasswordHash(params.password, salt);

  if (!timingSafeEqualHex(candidateHash, account.passwordHashHex)) {
    throw new Error('Incorrect password. Please try again.');
  }

  return {
    id: account.id,
    email: account.email,
    displayName: account.displayName,
    securityPhrase: account.securityPhrase,
  };
}

export function startDemoSession(): SessionUser {
  const demoId = 'demo_aisyah_my';
  return {
    id: demoId,
    email: 'aisyah.ahmad@jejak.my',
    displayName: 'Aisyah Binti Ahmad',
    securityPhrase: 'Pandan Hijau 26',
    isDemo: true,
  };
}
