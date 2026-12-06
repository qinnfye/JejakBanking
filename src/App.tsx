import { useEffect, useMemo, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import {
  AppScreen,
  ConsentItem,
  INITIAL_MAP_PINS,
  Language,
  MapPinItem,
  PocketItem,
  TracingPolicy,
  TransactionItem,
} from './data/jejakData';
import {
  UserProfileDoc,
  auth,
  importArchiveTransactions,
  initializeUserAccountIfNeeded,
  recallTransactionDoc,
  recordDuitNowPayment,
  signInWithGoogle,
  signOutJejak,
  subscribeUserWorkspace,
  toggleConsentStatusDoc,
  updateUserPreferences,
} from './firebase';
import { LoginView } from './components/LoginView';
import { AppShell } from './components/AppShell';
import { MoneyTrackerView } from './components/MoneyTrackerView';
import { TransactionHistoryView } from './components/TransactionHistoryView';
import { LocationTraceMapView } from './components/LocationTraceMapView';
import {
  DuitNowQrModal,
  KillSwitchModal,
  ManageConsentsModal,
  TraceLineageModal,
} from './components/Modals';

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [initializingAccount, setInitializingAccount] = useState(false);
  const [asyncError, setAsyncError] = useState<Error | null>(null);

  const [screen, setScreen] = useState<Exclude<AppScreen, 'login'>>('tracker');
  const [localLang, setLocalLang] = useState<Language>('en');
  const [localFrozen, setLocalFrozen] = useState<boolean>(false);

  const [profile, setProfile] = useState<UserProfileDoc | null>(null);
  const [pockets, setPockets] = useState<PocketItem[]>([]);
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);
  const [consents, setConsents] = useState<ConsentItem[]>([]);

  const [selectedPinId, setSelectedPinId] = useState<string>('pin-kb');

  // Modals state
  const [selectedTx, setSelectedTx] = useState<TransactionItem | null>(null);
  const [killSwitchOpen, setKillSwitchOpen] = useState<boolean>(false);
  const [killSwitchContext, setKillSwitchContext] = useState<string | undefined>(undefined);
  const [qrModalOpen, setQrModalOpen] = useState<boolean>(false);
  const [qrDefaultPocket, setQrDefaultPocket] = useState<string | undefined>(undefined);
  const [consentsModalOpen, setConsentsModalOpen] = useState<boolean>(false);

  // Throw async Firestore errors to React ErrorBoundary
  if (asyncError) {
    throw asyncError;
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        setInitializingAccount(true);
        try {
          await initializeUserAccountIfNeeded(user);
        } catch (err) {
          setAsyncError(err instanceof Error ? err : new Error(String(err)));
        } finally {
          setInitializingAccount(false);
          setAuthReady(true);
        }
      } else {
        setProfile(null);
        setPockets([]);
        setTransactions([]);
        setConsents([]);
        setAuthReady(true);
      }
    });
    return unsubscribe;
  }, []);

  const uid = firebaseUser?.uid;

  useEffect(() => {
    if (!authReady || !uid || initializingAccount) return;
    const unsubscribe = subscribeUserWorkspace(uid, {
      onProfile: (p) => setProfile(p),
      onPockets: (list) => setPockets(list),
      onTransactions: (list) => setTransactions(list),
      onConsents: (list) => setConsents(list),
      onError: (err) => setAsyncError(err),
    });
    return unsubscribe;
  }, [authReady, uid, initializingAccount]);

  const lang: Language = profile?.lang ?? localLang;
  const policy: TracingPolicy = profile?.policy ?? 'FIFO';
  const gpsEnabled: boolean = profile?.gpsEnabled ?? true;
  const isFrozen: boolean = profile?.isFrozen ?? localFrozen;

  const mapPins: MapPinItem[] = useMemo(() => {
    const verifiedSet = new Set(profile?.verifiedPins ?? []);
    return INITIAL_MAP_PINS.map((pin) =>
      verifiedSet.has(pin.id)
        ? {
            ...pin,
            status: 'Verified by You',
            isAlert: false,
            labelDesktop: pin.labelDesktop.replace(' (Alert)', ' (Verified)'),
          }
        : pin
    );
  }, [profile?.verifiedPins]);

  const toggleLang = async () => {
    const next: Language = lang === 'en' ? 'bm' : 'en';
    setLocalLang(next);
    if (uid) {
      try {
        await updateUserPreferences(uid, { lang: next });
      } catch (err) {
        setAsyncError(err instanceof Error ? err : new Error(String(err)));
      }
    }
  };

  const handleChangePolicy = async (nextPolicy: TracingPolicy) => {
    if (!uid) return;
    try {
      await updateUserPreferences(uid, { policy: nextPolicy });
    } catch (err) {
      setAsyncError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const handleToggleGps = async () => {
    if (!uid) return;
    try {
      await updateUserPreferences(uid, { gpsEnabled: !gpsEnabled });
    } catch (err) {
      setAsyncError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const handleNavigate = (nextScreen: Exclude<AppScreen, 'login'>, sectionId?: string) => {
    setScreen(nextScreen);
    if (sectionId) {
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenKillSwitch = (context?: string) => {
    setKillSwitchContext(context);
    setKillSwitchOpen(true);
  };

  const handleConfirmFreeze = async () => {
    setLocalFrozen(true);
    setKillSwitchOpen(false);
    if (uid) {
      try {
        await updateUserPreferences(uid, { isFrozen: true });
      } catch (err) {
        setAsyncError(err instanceof Error ? err : new Error(String(err)));
      }
    }
  };

  const handleLiftFreeze = async () => {
    setLocalFrozen(false);
    setKillSwitchOpen(false);
    if (uid) {
      try {
        await updateUserPreferences(uid, { isFrozen: false });
      } catch (err) {
        setAsyncError(err instanceof Error ? err : new Error(String(err)));
      }
    }
  };

  const handleRecallTransfer = async (txId: string) => {
    if (!uid) return;
    try {
      await recallTransactionDoc(uid, txId);
      setSelectedTx((prev) => (prev && prev.id === txId ? { ...prev, recalled: true } : prev));
    } catch (err) {
      setAsyncError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const handleDuitNowPayment = async (merchant: string, amount: number, pocketName: string) => {
    if (!uid) return;
    const pocket = pockets.find((p) => p.name === pocketName);
    if (!pocket) return;
    try {
      await recordDuitNowPayment(uid, pocket, merchant, amount);
      setQrModalOpen(false);
    } catch (err) {
      setAsyncError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const handleToggleConsent = async (consentId: string) => {
    if (!uid) return;
    const consent = consents.find((c) => c.id === consentId);
    if (!consent) return;
    try {
      await toggleConsentStatusDoc(uid, consent);
    } catch (err) {
      setAsyncError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const handleConfirmWasMe = async (pinId: string) => {
    if (!uid) return;
    const current = profile?.verifiedPins ?? [];
    if (current.includes(pinId)) return;
    try {
      await updateUserPreferences(uid, { verifiedPins: [...current, pinId] });
    } catch (err) {
      setAsyncError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const handleImportArchive = async () => {
    if (!uid) return;
    const existingIds = new Set(transactions.map((tx) => tx.id));
    try {
      await importArchiveTransactions(uid, existingIds);
    } catch (err) {
      setAsyncError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-light-background text-light-on-surface flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center shadow-sm">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              route
            </span>
          </div>
          <p className="font-label text-label-lg text-light-on-surface-variant">
            Verifying Jejak ledger session...
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      {!firebaseUser ? (
        <LoginView
          lang={lang}
          onToggleLang={toggleLang}
          onOpenKillSwitch={() =>
            handleOpenKillSwitch(
              'This immediately freezes outgoing DuitNow transfers and opens a 997 NSRC case before you sign in.'
            )
          }
          onGoogleSignIn={async () => {
            await signInWithGoogle();
            setScreen('tracker');
            window.scrollTo({ top: 0 });
          }}
          isLoadingAuth={initializingAccount}
          isFrozen={isFrozen}
          onResetFreeze={() => setLocalFrozen(false)}
        />
      ) : (
        <AppShell
          activeScreen={screen}
          userDisplayName={profile?.displayName || firebaseUser.displayName || 'Aisyah Binti Ahmad'}
          onNavigate={handleNavigate}
          lang={lang}
          onToggleLang={toggleLang}
          onOpenKillSwitch={() =>
            handleOpenKillSwitch(
              screen === 'map'
                ? 'This freezes outgoing transfers, blocks the Kota Bharu ATM terminal, and opens a 997 NSRC case.'
                : undefined
            )
          }
          onOpenQrScanner={() => {
            setQrDefaultPocket(undefined);
            setQrModalOpen(true);
          }}
          onSignOut={async () => {
            await signOutJejak();
            setScreen('tracker');
          }}
          isFrozen={isFrozen}
          gpsEnabled={gpsEnabled}
          onToggleGps={handleToggleGps}
        >
          {screen === 'tracker' && (
            <MoneyTrackerView
              lang={lang}
              policy={policy}
              onChangePolicy={handleChangePolicy}
              pockets={pockets}
              transactions={transactions}
              consents={consents}
              onSelectTransaction={setSelectedTx}
              onOpenQrScanner={(pocket) => {
                setQrDefaultPocket(pocket);
                setQrModalOpen(true);
              }}
              onOpenConsentsModal={() => setConsentsModalOpen(true)}
              onViewAllHistory={() => handleNavigate('history')}
            />
          )}

          {screen === 'history' && (
            <TransactionHistoryView
              lang={lang}
              policy={policy}
              transactions={transactions}
              onSelectTransaction={setSelectedTx}
              onImportArchive={handleImportArchive}
            />
          )}

          {screen === 'map' && (
            <LocationTraceMapView
              lang={lang}
              pins={mapPins}
              selectedPinId={selectedPinId}
              onSelectPin={setSelectedPinId}
              gpsEnabled={gpsEnabled}
              onToggleGps={handleToggleGps}
              onConfirmWasMe={handleConfirmWasMe}
              onOpenKillSwitch={() =>
                handleOpenKillSwitch(
                  'This freezes outgoing transfers, blocks the Kota Bharu ATM terminal, and opens a 997 NSRC case.'
                )
              }
            />
          )}
        </AppShell>
      )}

      {/* Shared Interactive Modals */}
      <TraceLineageModal
        transaction={selectedTx}
        policy={policy}
        onClose={() => setSelectedTx(null)}
        onRecallTransfer={handleRecallTransfer}
        onInspectMapPin={(pinId) => {
          setSelectedPinId(pinId);
          handleNavigate('map');
        }}
      />

      <KillSwitchModal
        open={killSwitchOpen}
        isFrozen={isFrozen}
        contextMessage={killSwitchContext}
        onClose={() => setKillSwitchOpen(false)}
        onConfirmFreeze={handleConfirmFreeze}
        onLiftFreeze={handleLiftFreeze}
      />

      <DuitNowQrModal
        open={qrModalOpen}
        isFrozen={isFrozen}
        pockets={pockets}
        defaultPocket={qrDefaultPocket}
        onClose={() => setQrModalOpen(false)}
        onSubmitPayment={handleDuitNowPayment}
        onOpenKillSwitch={() => handleOpenKillSwitch()}
      />

      <ManageConsentsModal
        open={consentsModalOpen}
        consents={consents}
        onClose={() => setConsentsModalOpen(false)}
        onToggleConsent={handleToggleConsent}
      />
    </>
  );
}
