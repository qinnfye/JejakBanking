import { useMemo, useState } from 'react';
import {
  AppScreen,
  INITIAL_MAP_PINS,
  Language,
  MapPinItem,
  TracingPolicy,
  TransactionItem,
} from './data/jejakData';
import {
  SessionUser,
  UserWorkspaceData,
  createDefaultWorkspace,
  loadWorkspace,
  saveWorkspace,
  signInAccount,
  signUpAccount,
  startDemoSession,
} from './services/authStorage';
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
  const [sessionUser, setSessionUser] = useState<SessionUser | null>(null);
  const [workspace, setWorkspace] = useState<UserWorkspaceData>(() => createDefaultWorkspace());
  const [screen, setScreen] = useState<Exclude<AppScreen, 'login'>>('tracker');
  const [preAuthLang, setPreAuthLang] = useState<Language>('en');
  const [preAuthFrozen, setPreAuthFrozen] = useState<boolean>(false);

  const [selectedPinId, setSelectedPinId] = useState<string>('pin-kb');

  // Modals state
  const [selectedTx, setSelectedTx] = useState<TransactionItem | null>(null);
  const [killSwitchOpen, setKillSwitchOpen] = useState<boolean>(false);
  const [killSwitchContext, setKillSwitchContext] = useState<string | undefined>(undefined);
  const [qrModalOpen, setQrModalOpen] = useState<boolean>(false);
  const [qrDefaultPocket, setQrDefaultPocket] = useState<string | undefined>(undefined);
  const [consentsModalOpen, setConsentsModalOpen] = useState<boolean>(false);

  const lang: Language = sessionUser ? workspace.lang : preAuthLang;
  const isFrozen: boolean = sessionUser ? workspace.isFrozen : preAuthFrozen;
  const policy: TracingPolicy = workspace.policy;
  const gpsEnabled: boolean = workspace.gpsEnabled;

  const updateWorkspace = (updater: (prev: UserWorkspaceData) => UserWorkspaceData) => {
    setWorkspace((prev) => {
      const next = updater(prev);
      if (sessionUser) {
        saveWorkspace(sessionUser.id, next);
      }
      return next;
    });
  };

  const enterAuthenticatedSession = (user: SessionUser) => {
    const loaded = loadWorkspace(user.id);
    const merged: UserWorkspaceData = {
      ...loaded,
      lang: preAuthLang,
      isFrozen: loaded.isFrozen || preAuthFrozen,
    };
    saveWorkspace(user.id, merged);
    setSessionUser(user);
    setWorkspace(merged);
    setScreen('tracker');
    window.scrollTo({ top: 0 });
  };

  const handleSignIn = async (params: { email: string; password: string }) => {
    const user = await signInAccount(params);
    enterAuthenticatedSession(user);
  };

  const handleSignUp = async (params: {
    displayName: string;
    email: string;
    password: string;
    securityPhrase: string;
  }) => {
    const user = await signUpAccount(params);
    enterAuthenticatedSession(user);
  };

  const handleDemoSignIn = () => {
    const user = startDemoSession();
    enterAuthenticatedSession(user);
  };

  const handleSignOut = () => {
    setPreAuthLang(workspace.lang);
    setPreAuthFrozen(workspace.isFrozen);
    setSessionUser(null);
    setSelectedTx(null);
    setScreen('tracker');
    window.scrollTo({ top: 0 });
  };

  const mapPins: MapPinItem[] = useMemo(() => {
    const verifiedSet = new Set(workspace.verifiedPins);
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
  }, [workspace.verifiedPins]);

  const toggleLang = () => {
    const next: Language = lang === 'en' ? 'bm' : 'en';
    setPreAuthLang(next);
    if (sessionUser) {
      updateWorkspace((prev) => ({ ...prev, lang: next }));
    }
  };

  const handleChangePolicy = (nextPolicy: TracingPolicy) => {
    updateWorkspace((prev) => ({ ...prev, policy: nextPolicy }));
  };

  const handleToggleGps = () => {
    updateWorkspace((prev) => ({ ...prev, gpsEnabled: !prev.gpsEnabled }));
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

  const handleConfirmFreeze = () => {
    setPreAuthFrozen(true);
    setKillSwitchOpen(false);
    if (sessionUser) {
      updateWorkspace((prev) => ({ ...prev, isFrozen: true }));
    }
  };

  const handleLiftFreeze = () => {
    setPreAuthFrozen(false);
    setKillSwitchOpen(false);
    if (sessionUser) {
      updateWorkspace((prev) => ({ ...prev, isFrozen: false }));
    }
  };

  const handleRecallTransfer = (txId: string) => {
    updateWorkspace((prev) => ({
      ...prev,
      transactions: prev.transactions.map((tx) =>
        tx.id === txId ? { ...tx, recalled: true } : tx
      ),
    }));
    setSelectedTx((prev) => (prev && prev.id === txId ? { ...prev, recalled: true } : prev));
  };

  const handleDuitNowPayment = (merchant: string, amount: number, pocketName: string) => {
    const randSuffix = Math.floor(88500 + Math.random() * 1400);
    const txId = `#JJK-2026-${randSuffix}`;
    const shortId = `#JJK-${randSuffix}`;
    const timeLabel = new Date().toLocaleTimeString('en-MY', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const newTx: TransactionItem = {
      id: txId,
      shortId,
      merchant,
      amount: -Math.abs(amount),
      rail: 'DuitNow QR',
      historyRail: 'DuitNow QR',
      pocket: pocketName,
      shortPocket: pocketName.split(' ')[0],
      dateGroup: 'Today · 5 Dec 2026',
      dateLabel: '5 Dec',
      timeLabel,
      cycle: 'December 2026',
      icon: 'qr_code_2',
      sourceFifo: `Grab Driver Payout (2 Dec) → ${pocketName}`,
      sourceProRata: `68% Grab Payout + 32% Lalamove → ${pocketName}`,
      hop: `DuitNow QR · RPP-${randSuffix} (Settled · GPS Matched)`,
      geoPinId: 'pin-kl',
    };

    updateWorkspace((prev) => ({
      ...prev,
      pockets: prev.pockets.map((p) =>
        p.name === pocketName
          ? { ...p, balance: Math.max(0, Number((p.balance - amount).toFixed(2))) }
          : p
      ),
      transactions: [newTx, ...prev.transactions],
    }));

    setQrModalOpen(false);
  };

  const handleToggleConsent = (consentId: string) => {
    updateWorkspace((prev) => ({
      ...prev,
      consents: prev.consents.map((c) =>
        c.id === consentId
          ? { ...c, status: c.status === 'Active' ? 'Paused' : 'Active' }
          : c
      ),
    }));
  };

  const handleConfirmWasMe = (pinId: string) => {
    updateWorkspace((prev) => {
      if (prev.verifiedPins.includes(pinId)) return prev;
      return { ...prev, verifiedPins: [...prev.verifiedPins, pinId] };
    });
  };

  return (
    <>
      {!sessionUser ? (
        <LoginView
          lang={lang}
          onToggleLang={toggleLang}
          onOpenKillSwitch={() =>
            handleOpenKillSwitch(
              'This immediately freezes outgoing DuitNow transfers and opens a 997 NSRC case before you sign in.'
            )
          }
          onSignIn={handleSignIn}
          onSignUp={handleSignUp}
          onDemoSignIn={handleDemoSignIn}
          isFrozen={isFrozen}
          onResetFreeze={() => setPreAuthFrozen(false)}
        />
      ) : (
        <AppShell
          activeScreen={screen}
          userDisplayName={sessionUser.displayName}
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
          onSignOut={handleSignOut}
          isFrozen={isFrozen}
          gpsEnabled={gpsEnabled}
          onToggleGps={handleToggleGps}
        >
          {screen === 'tracker' && (
            <MoneyTrackerView
              lang={lang}
              policy={policy}
              onChangePolicy={handleChangePolicy}
              pockets={workspace.pockets}
              transactions={workspace.transactions}
              consents={workspace.consents}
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
              transactions={workspace.transactions}
              onSelectTransaction={setSelectedTx}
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
        pockets={workspace.pockets}
        defaultPocket={qrDefaultPocket}
        onClose={() => setQrModalOpen(false)}
        onSubmitPayment={handleDuitNowPayment}
        onOpenKillSwitch={() => handleOpenKillSwitch()}
      />

      <ManageConsentsModal
        open={consentsModalOpen}
        consents={workspace.consents}
        onClose={() => setConsentsModalOpen(false)}
        onToggleConsent={handleToggleConsent}
      />
    </>
  );
}
