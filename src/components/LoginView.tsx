import React, { useState } from 'react';
import { Language, TRANSLATIONS } from '../data/jejakData';

interface LoginViewProps {
  lang: Language;
  onToggleLang: () => void;
  onOpenKillSwitch: () => void;
  onGoogleSignIn: () => Promise<void>;
  isLoadingAuth: boolean;
  isFrozen: boolean;
  onResetFreeze: () => void;
}

export const LoginView: React.FC<LoginViewProps> = ({
  lang,
  onToggleLang,
  onOpenKillSwitch,
  onGoogleSignIn,
  isLoadingAuth,
  isFrozen,
  onResetFreeze,
}) => {
  const t = TRANSLATIONS[lang];
  const [jejakId, setJejakId] = useState('aisyah.ahmad@jejak.my');
  const [authStatus, setAuthStatus] = useState<'idle' | 'signing_in'>('idle');
  const [infoModal, setInfoModal] = useState<'forgot' | 'ekyc' | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSignIn = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg('');
    setAuthStatus('signing_in');
    try {
      await onGoogleSignIn();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in failed.';
      if (msg.includes('popup-closed-by-user')) {
        setErrorMsg(
          lang === 'en'
            ? 'Google sign-in popup was closed before completing authentication.'
            : 'Tetingkap log masuk Google ditutup sebelum pengesahan selesai.'
        );
      } else if (msg.includes('popup-blocked')) {
        setErrorMsg(
          lang === 'en'
            ? 'Popup was blocked by your browser. Please allow popups for this site and try again.'
            : 'Tetingkap disekat oleh pelayar anda. Sila benarkan tetingkap timbul dan cuba lagi.'
        );
      } else {
        setErrorMsg(msg);
      }
    } finally {
      setAuthStatus('idle');
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col justify-between overflow-x-hidden">
      {/* Subtle daylight atmospheric refraction layer for glassmorphism */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-light-primary/15 blur-3xl" />
        <div className="absolute top-1/2 -right-24 w-96 h-96 rounded-full bg-light-secondary/15 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 w-80 h-80 rounded-full bg-light-surface-variant/60 blur-3xl" />
      </div>

      {/* Minimal Auth Header */}
      <header className="w-full max-w-5xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-md sm:py-gutter-lg flex items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center shadow-sm shrink-0">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              route
            </span>
          </div>
          <div>
            <span className="font-title text-title-md text-light-on-surface block leading-tight">
              Jejak
            </span>
            <p className="font-label text-label-sm text-light-on-surface-variant hidden sm:block">
              {t.brandTag}
            </p>
            <p className="font-label text-label-sm text-light-on-surface-variant sm:hidden">
              MYR · RMiT Secured
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-gutter-sm shrink-0">
          <button
            type="button"
            onClick={onToggleLang}
            className="inline-flex items-center gap-1 sm:gap-1.5 px-3 sm:px-3.5 py-1.5 min-h-[40px] rounded-full bg-light-surface-container-lowest/80 backdrop-blur-md border border-light-outline-variant/60 text-light-on-surface hover:bg-light-surface-container-lowest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-100 shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-body-md text-light-secondary" aria-hidden="true">
              translate
            </span>
            <span className="font-label text-label-sm whitespace-nowrap">
              {lang === 'en' ? 'EN / BM' : 'BM / EN'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenKillSwitch}
            className="inline-flex items-center justify-center gap-1 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 min-h-[40px] rounded-full bg-light-error text-light-on-error shadow-sm hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-error transition-colors duration-100 shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-body-md sm:text-title-md" aria-hidden="true">
              shield_lock
            </span>
            <span className="font-label text-label-lg hidden sm:inline whitespace-nowrap">
              {t.killswitch}
            </span>
            <span className="font-label text-label-sm sm:hidden whitespace-nowrap">997</span>
          </button>
        </div>
      </header>

      {/* Centered Frosted Glass Auth Card */}
      <main className="flex-1 flex items-center justify-center px-gutter-md sm:px-gutter-lg py-gutter-md">
        <article className="w-full max-w-md p-gutter-lg sm:p-gutter-xl rounded-lg bg-light-surface-container-lowest/75 backdrop-blur-2xl border border-light-outline-variant/50 shadow-lg flex flex-col gap-gutter-md sm:gap-gutter-lg">
          {isFrozen && (
            <div className="p-3 rounded-md bg-light-error-container border border-light-error/30 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-light-on-error-container min-w-0">
                <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                  gpp_maybe
                </span>
                <div className="min-w-0">
                  <p className="font-label text-label-lg leading-tight">Kill-Switch (997) Active</p>
                  <p className="font-body text-label-sm">
                    Outgoing DuitNow transfers frozen · Case #NSRC-997-204
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onResetFreeze}
                className="px-3 py-1.5 rounded-full bg-light-surface-container-lowest text-light-error font-label text-label-sm shrink-0 hover:bg-light-surface-container-low cursor-pointer"
              >
                Verify & Lift
              </button>
            </div>
          )}

          <header className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-light-on-surface">
              {t.loginTitle}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant hidden sm:block">
              {t.loginSubtitle}
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant sm:hidden">
              {t.loginMobileSubtitle}
            </p>
          </header>

          {/* Malaysian Banking Anti-Phishing Security Phrase Confirmation */}
          <div className="p-3 rounded-md bg-light-secondary-container/60 border border-light-secondary/20 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="material-symbols-outlined text-title-md text-light-on-secondary-container shrink-0"
                aria-hidden="true"
              >
                verified_user
              </span>
              <div className="min-w-0">
                <span className="font-label text-label-sm text-light-on-secondary-container block">
                  {t.phraseLabel}
                </span>
                <p className="font-label text-label-lg text-light-on-secondary-container">
                  Pandan Hijau 26
                </p>
              </div>
            </div>
            <span className="font-label text-label-sm px-2.5 py-0.5 rounded-full bg-light-surface-container-lowest/80 text-light-on-secondary-container shrink-0 hidden sm:inline-block">
              RMiT Verified
            </span>
          </div>

          <form onSubmit={handleSignIn} className="flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="jejak-id" className="font-label text-label-lg text-light-on-surface">
                  {t.idLabel}
                </label>
                <button
                  type="button"
                  onClick={() => setInfoModal('forgot')}
                  className="font-label text-label-sm text-light-primary hover:underline cursor-pointer"
                >
                  {t.forgot}
                </button>
              </div>
              <input
                id="jejak-id"
                type="text"
                value={jejakId}
                onChange={(e) => setJejakId(e.target.value)}
                placeholder="e.g. +60 12-345 6789"
                className="w-full px-4 py-2.5 rounded-md bg-light-surface-container-low/80 border border-light-outline-variant/60 text-body-lg text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </div>

            {errorMsg && (
              <p className="font-body text-body-md text-light-error" role="alert">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={authStatus !== 'idle' || isLoadingAuth}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-full bg-light-primary text-light-on-primary shadow-sm hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-100 disabled:opacity-75 cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                verified_user
              </span>
              <span className="font-label text-label-lg">
                {authStatus === 'signing_in' || isLoadingAuth
                  ? lang === 'en'
                    ? 'Connecting Google SecureApprove...'
                    : 'Menghubungkan Google SecureApprove...'
                  : lang === 'en'
                  ? 'Continue with Google (SecureApprove)'
                  : 'Teruskan dengan Google (SecureApprove)'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleSignIn()}
              disabled={authStatus !== 'idle' || isLoadingAuth}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-full bg-light-surface-container-lowest/75 backdrop-blur-md border border-light-outline-variant/60 text-light-on-surface hover:bg-light-surface-container-lowest transition-colors duration-100 disabled:opacity-75 cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                fingerprint
              </span>
              <span className="font-label text-label-lg">{t.biometricBtn}</span>
            </button>
          </form>

          <footer className="pt-gutter-sm border-t border-light-outline-variant/40 flex items-center justify-between text-light-on-surface-variant">
            <span className="font-label text-label-sm">
              {lang === 'en' ? 'New to Jejak?' : 'Baharu di Jejak?'}
            </span>
            <button
              type="button"
              onClick={() => setInfoModal('ekyc')}
              className="font-label text-label-lg text-light-primary hover:underline cursor-pointer"
            >
              {lang === 'en' ? 'Open an Account (e-KYC)' : 'Buka Akaun (e-KYC)'}
            </button>
          </footer>
        </article>
      </main>

      <footer className="w-full max-w-5xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-2 text-light-on-surface-variant">
        <span className="font-label text-label-sm hidden sm:inline">
          Licensed under FSA / IFSA Malaysia · Data hosted in Malaysia
        </span>
        <span className="font-label text-label-sm sm:hidden mx-auto">
          FSA / IFSA Malaysia · NSRC 997
        </span>
        <span className="font-label text-label-sm hidden sm:inline">NSRC Scam Hotline: 997</span>
      </footer>

      {/* Helper Dialog for Recovery / e-KYC */}
      {infoModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-light-scrim/40 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-md bg-light-surface-container-lowest/95 backdrop-blur-2xl border border-light-outline-variant/60 p-gutter-lg shadow-xl text-light-on-surface">
            <div className="flex items-start justify-between gap-3 mb-3">
              <h2 className="font-title text-title-md text-light-on-surface">
                {infoModal === 'forgot'
                  ? 'Account Recovery via Google SecureApprove'
                  : 'Open Jejak Account (MyKad e-KYC)'}
              </h2>
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                aria-label="Close dialog"
                className="w-8 h-8 rounded-full bg-light-surface-container-low flex items-center justify-center text-light-on-surface hover:bg-light-surface-container cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md">close</span>
              </button>
            </div>
            {infoModal === 'forgot' ? (
              <p className="font-body text-body-md text-light-on-surface-variant mb-5">
                Under BNM RMiT guidelines, access is verified through your Google-authenticated
                device and matching Security Phrase (<strong>Pandan Hijau 26</strong>).
              </p>
            ) : (
              <div className="flex flex-col gap-2 text-body-md text-light-on-surface-variant mb-5">
                <p>1. Sign in with your Google account to initialize your encrypted ledger.</p>
                <p>2. Verify your MyKad &amp; live biometric liveness check.</p>
                <p>3. Link Maybank MAE or Touch &apos;n Go eWallet via BNM Open Finance.</p>
              </div>
            )}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                className="px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
