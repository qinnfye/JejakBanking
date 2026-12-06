import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  User,
  getAuth,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  Timestamp,
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import {
  ConsentItem,
  INITIAL_CONSENTS,
  INITIAL_POCKETS,
  INITIAL_TRANSACTIONS,
  Language,
  PocketItem,
  TracingPolicy,
  TransactionItem,
} from './data/jejakData';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export interface UserProfileDoc {
  uid: string;
  displayName: string;
  email: string;
  securityPhrase: string;
  policy: TracingPolicy;
  gpsEnabled: boolean;
  isFrozen: boolean;
  lang: Language;
  verifiedPins: string[];
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutJejak(): Promise<void> {
  await signOut(auth);
}

function clampStr(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

function toDocId(rawId: string): string {
  return rawId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128) || `tx-${Date.now()}`;
}

/**
 * Guarded one-time account initialization (<= 10 docs total: 1 profile + 4 pockets + 2 consents + 3 core Dec tx).
 * Uses /users/{uid} sentinel existence check so it runs at most once per user.
 */
export async function initializeUserAccountIfNeeded(user: User): Promise<void> {
  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(userRef);
    if (snap.exists()) return;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  try {
    const batch = writeBatch(db);
    const now = serverTimestamp();

    batch.set(userRef, {
      uid: user.uid,
      displayName: clampStr(user.displayName || 'Aisyah Binti Ahmad', 120),
      email: clampStr(user.email || 'user@jejak.my', 200),
      securityPhrase: 'Pandan Hijau 26',
      policy: 'FIFO',
      gpsEnabled: true,
      isFrozen: false,
      lang: 'en',
      verifiedPins: [],
      createdAt: now,
      updatedAt: now,
    });

    for (const pocket of INITIAL_POCKETS) {
      const pocketRef = doc(db, 'users', user.uid, 'pockets', pocket.id);
      const pocketPayload: Record<string, unknown> = {
        id: pocket.id,
        ownerId: user.uid,
        name: clampStr(pocket.name, 80),
        shortName: clampStr(pocket.shortName, 40),
        balance: pocket.balance,
        budget: pocket.budget,
        icon: clampStr(pocket.icon, 40),
        accentColor: pocket.accentColor,
        isProtected: Boolean(pocket.isProtected),
        createdAt: now,
        updatedAt: now,
      };
      if (pocket.subtitle) {
        pocketPayload.subtitle = clampStr(pocket.subtitle, 120);
      }
      batch.set(pocketRef, pocketPayload);
    }

    for (const consent of INITIAL_CONSENTS) {
      const consentRef = doc(db, 'users', user.uid, 'consents', consent.id);
      batch.set(consentRef, {
        id: consent.id,
        ownerId: user.uid,
        provider: clampStr(consent.provider, 80),
        expires: clampStr(consent.expires, 60),
        status: consent.status,
        balance: consent.balance,
        scope: clampStr(consent.scope, 200),
        createdAt: now,
        updatedAt: now,
      });
    }

    // Seed 3 core December movements (1 + 4 + 2 + 3 = 10 total docs)
    const starterTxs = INITIAL_TRANSACTIONS.filter((tx) =>
      ['#JJK-2026-88412', '#JJK-2026-88390', '#JJK-2026-88354'].includes(tx.id)
    );
    for (const tx of starterTxs) {
      const docId = toDocId(tx.id);
      const txRef = doc(db, 'users', user.uid, 'transactions', docId);
      const txPayload: Record<string, unknown> = {
        id: clampStr(tx.id, 64),
        shortId: clampStr(tx.shortId, 32),
        ownerId: user.uid,
        merchant: clampStr(tx.merchant, 120),
        amount: tx.amount,
        rail: tx.rail,
        historyRail: tx.historyRail,
        pocket: clampStr(tx.pocket, 80),
        dateGroup: clampStr(tx.dateGroup, 60),
        dateLabel: clampStr(tx.dateLabel, 24),
        timeLabel: clampStr(tx.timeLabel, 24),
        cycle: tx.cycle,
        icon: clampStr(tx.icon, 40),
        sourceFifo: clampStr(tx.sourceFifo, 200),
        sourceProRata: clampStr(tx.sourceProRata, 200),
        hop: clampStr(tx.hop, 200),
        recalled: Boolean(tx.recalled),
        createdAt: now,
        updatedAt: now,
      };
      if (tx.geoPinId) {
        txPayload.geoPinId = clampStr(tx.geoPinId, 64);
      }
      batch.set(txRef, txPayload);
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export async function importArchiveTransactions(
  uid: string,
  existingIds: Set<string>
): Promise<void> {
  const path = `users/${uid}/transactions`;
  try {
    const batch = writeBatch(db);
    const now = serverTimestamp();
    const missing = INITIAL_TRANSACTIONS.filter((tx) => !existingIds.has(tx.id));
    if (missing.length === 0) return;

    for (const tx of missing) {
      const docId = toDocId(tx.id);
      const txRef = doc(db, 'users', uid, 'transactions', docId);
      const txPayload: Record<string, unknown> = {
        id: clampStr(tx.id, 64),
        shortId: clampStr(tx.shortId, 32),
        ownerId: uid,
        merchant: clampStr(tx.merchant, 120),
        amount: tx.amount,
        rail: tx.rail,
        historyRail: tx.historyRail,
        pocket: clampStr(tx.pocket, 80),
        dateGroup: clampStr(tx.dateGroup, 60),
        dateLabel: clampStr(tx.dateLabel, 24),
        timeLabel: clampStr(tx.timeLabel, 24),
        cycle: tx.cycle,
        icon: clampStr(tx.icon, 40),
        sourceFifo: clampStr(tx.sourceFifo, 200),
        sourceProRata: clampStr(tx.sourceProRata, 200),
        hop: clampStr(tx.hop, 200),
        recalled: Boolean(tx.recalled),
        createdAt: now,
        updatedAt: now,
      };
      if (tx.geoPinId) {
        txPayload.geoPinId = clampStr(tx.geoPinId, 64);
      }
      batch.set(txRef, txPayload);
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeUserWorkspace(
  uid: string,
  handlers: {
    onProfile: (profile: UserProfileDoc | null) => void;
    onPockets: (pockets: PocketItem[]) => void;
    onTransactions: (transactions: TransactionItem[]) => void;
    onConsents: (consents: ConsentItem[]) => void;
    onError: (error: Error) => void;
  }
): () => void {
  const profilePath = `users/${uid}`;
  const unsubProfile = onSnapshot(
    doc(db, 'users', uid),
    (snap) => {
      handlers.onProfile(snap.exists() ? (snap.data() as UserProfileDoc) : null);
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.GET, profilePath);
      } catch (wrapped) {
        handlers.onError(wrapped as Error);
      }
    }
  );

  const pocketsPath = `users/${uid}/pockets`;
  const pocketsQuery = query(
    collection(db, 'users', uid, 'pockets'),
    where('ownerId', '==', uid),
    limit(20)
  );
  const unsubPockets = onSnapshot(
    pocketsQuery,
    (snap) => {
      const orderMap = new Map(INITIAL_POCKETS.map((p, idx) => [p.id, idx]));
      const list = snap.docs
        .map((d) => d.data() as PocketItem)
        .sort((a, b) => (orderMap.get(a.id) ?? 99) - (orderMap.get(b.id) ?? 99));
      handlers.onPockets(list);
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.LIST, pocketsPath);
      } catch (wrapped) {
        handlers.onError(wrapped as Error);
      }
    }
  );

  const txPath = `users/${uid}/transactions`;
  const txQuery = query(
    collection(db, 'users', uid, 'transactions'),
    where('ownerId', '==', uid),
    limit(50)
  );
  const unsubTx = onSnapshot(
    txQuery,
    (snap) => {
      const list = snap.docs
        .map((d) => {
          const raw = d.data() as TransactionItem & { createdAt?: Timestamp };
          return {
            ...raw,
            _docId: d.id,
            _sortTs: raw.createdAt?.toMillis?.() ?? 0,
          };
        })
        .sort((a, b) => {
          if (b._sortTs !== a._sortTs) return b._sortTs - a._sortTs;
          return b.id.localeCompare(a.id);
        });
      handlers.onTransactions(list);
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.LIST, txPath);
      } catch (wrapped) {
        handlers.onError(wrapped as Error);
      }
    }
  );

  const consentsPath = `users/${uid}/consents`;
  const consentsQuery = query(
    collection(db, 'users', uid, 'consents'),
    where('ownerId', '==', uid),
    limit(20)
  );
  const unsubConsents = onSnapshot(
    consentsQuery,
    (snap) => {
      const list = snap.docs.map((d) => d.data() as ConsentItem);
      handlers.onConsents(list);
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.LIST, consentsPath);
      } catch (wrapped) {
        handlers.onError(wrapped as Error);
      }
    }
  );

  return () => {
    unsubProfile();
    unsubPockets();
    unsubTx();
    unsubConsents();
  };
}

export async function updateUserPreferences(
  uid: string,
  patch: Partial<Pick<UserProfileDoc, 'policy' | 'gpsEnabled' | 'isFrozen' | 'lang' | 'verifiedPins'>>
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const cleanPatch: Record<string, unknown> = {
      ...patch,
      updatedAt: serverTimestamp(),
    };
    if (patch.verifiedPins) {
      cleanPatch.verifiedPins = patch.verifiedPins.slice(0, 20).map((p) => clampStr(p, 64));
    }
    await updateDoc(doc(db, 'users', uid), cleanPatch);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function recordDuitNowPayment(
  uid: string,
  pocket: PocketItem,
  merchant: string,
  amount: number
): Promise<void> {
  const path = `users/${uid}/transactions`;
  try {
    const batch = writeBatch(db);
    const now = serverTimestamp();

    const newBalance = Math.max(0, Number((pocket.balance - amount).toFixed(2)));
    const pocketRef = doc(db, 'users', uid, 'pockets', pocket.id);
    batch.update(pocketRef, {
      balance: newBalance,
      updatedAt: now,
    });

    const randNum = Math.floor(88420 + Math.random() * 5000);
    const docId = `JJK-2026-${randNum}`;
    const txRef = doc(db, 'users', uid, 'transactions', docId);
    batch.set(txRef, {
      id: `#${docId}`,
      shortId: `#JJK-${randNum}`,
      ownerId: uid,
      merchant: clampStr(merchant, 120),
      amount: -Number(amount.toFixed(2)),
      rail: 'DuitNow QR',
      historyRail: 'DuitNow QR',
      pocket: clampStr(pocket.name, 80),
      dateGroup: 'Today · 5 Dec 2026',
      dateLabel: '5 Dec',
      timeLabel: 'Just now',
      cycle: 'December 2026',
      icon: 'qr_code_2',
      sourceFifo: clampStr(`Grab Driver Payout (2 Dec) → ${pocket.name}`, 200),
      sourceProRata: clampStr(`68% Grab Payout + 32% Lalamove → ${pocket.name}`, 200),
      hop: clampStr(`DuitNow QR · RPP-${randNum + 21000} (Settled · GPS Matched)`, 200),
      recalled: false,
      geoPinId: 'pin-user',
      createdAt: now,
      updatedAt: now,
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function recallTransactionDoc(uid: string, txId: string): Promise<void> {
  const docId = toDocId(txId);
  const path = `users/${uid}/transactions/${docId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'transactions', docId), {
      recalled: true,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleConsentStatusDoc(
  uid: string,
  consent: ConsentItem
): Promise<void> {
  const path = `users/${uid}/consents/${consent.id}`;
  const nextStatus = consent.status === 'Active' ? 'Paused' : 'Active';
  try {
    await updateDoc(doc(db, 'users', uid, 'consents', consent.id), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
