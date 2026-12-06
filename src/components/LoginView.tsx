import React, { useMemo, useState } from 'react';
import { Language, TRANSLATIONS } from '../data/jejakData';
import { lookupSecurityPhrase } from '../services/authStorage';

interface LoginViewProps {
  lang: Language;
  onToggleLang: () => void;
  onOpenKillSwitch: () => void;
  onSignIn: (params: { email: string; password: string }) => Promise<void>;
  onSignUp: (params: {
    displayName: string;
    email: string;
    password: string;
    securityPhrase: string;
  }) => Promise<void>;
  onDemoSignIn: () => void;
  isFrozen: boolean;
  onResetFreeze: () => void;
}

export const LoginView: React.FC<LoginViewProps> = ({
  lang,
  onToggleLang,
  onOpenKillSwitch,
  onSignIn,
  onSignUp,
  onDemoSignIn,
  isFrozen,
  onResetFreeze,
}) => {
  const t = TRANSLATIONS[lang];
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [displayName, setDisplayName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [securityPhraseInput, setSecurityPhraseInput] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [infoModal, setInfoModal] = useState<'forgot' | 'ekyc' | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const displayedPhrase = useMemo(() => {
    if (mode === 'signup') {
      return securityPhraseInput.trim() || 'Pandan Hijau 26';
    }
    return lookupSecurityPhrase(identifier) || 'Pandan Hijau 26';
  }, [mode, securityPhraseInput, identifier]);

  const switchMode = (nextMode: 'signin' | 'signup') => {
    setMode(nextMode);
    setErrorMsg('');
    setPassword('');
    setConfirmPassword('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (mode === 'signup') {
      if (password !== confirmPassword) {
        setErrorMsg(
          lang === 'en'
            ? 'Passwords do not match. Please check and try again.'
            : 'Kata laluan tidak sepadan. Sila semak dan cuba lagi.'
        );
        return;
      }
      setSubmitting(true);
      try {
        await onSignUp({
          displayName,
          email: identifier,
          password,
          securityPhrase: securityPhraseInput,
        });
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Unable to create account.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    setSubmitting(true);
    try {
      await onSignIn({
        email: identifier,
        password,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setSubmitting(false);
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
        <article className="w-full max-w-md p-gutter-lg sm:p-gutter-xl rounded-lg bg-light-surface-container-lowest/75 backdrop-blur-2xl border border-light-outline-variant/50 shadow-lg flex flex-col gap-gutter-md">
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
                Verify &amp; Lift
              </button>
            </div>
          )}

          <header className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-light-on-surface">
              {mode === 'signin'
                ? t.loginTitle
                : lang === 'en'
                ? 'Create Jejak Account'
                : 'Daftar Akaun Jejak'}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant hidden sm:block">
              {mode === 'signin'
                ? t.loginSubtitle
                : lang === 'en'
                ? 'Set up your personal traceable ringgit ledger and security phrase.'
                : 'Sediakan lejar ringgit boleh jejak dan frasa keselamatan anda.'}
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant sm:hidden">
              {mode === 'signin'
                ? t.loginMobileSubtitle
                : lang === 'en'
                ? 'Register to trace every ringgit.'
                : 'Daftar untuk menjejak setiap ringgit.'}
            </p>
          </header>

          {/* Mode Toggle: Sign In / Sign Up */}
          <div
            role="tablist"
            aria-label={lang === 'en' ? 'Authentication mode' : 'Mod pengesahan'}
            className="grid grid-cols-2 p-1 rounded-full bg-light-surface-container-low/80 border border-light-outline-variant/50"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signin'}
              onClick={() => switchMode('signin')}
              className={`py-2 px-3 rounded-full font-label text-label-lg whitespace-nowrap transition-colors duration-100 cursor-pointer ${
                mode === 'signin'
                  ? 'bg-light-primary text-light-on-primary shadow-sm'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              {lang === 'en' ? 'Sign in' : 'Log Masuk'}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              onClick={() => switchMode('signup')}
              className={`py-2 px-3 rounded-full font-label text-label-lg whitespace-nowrap transition-colors duration-100 cursor-pointer ${
                mode === 'signup'
                  ? 'bg-light-primary text-light-on-primary shadow-sm'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              {lang === 'en' ? 'Sign up' : 'Daftar Akaun'}
            </button>
          </div>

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
                <p className="font-label text-label-lg text-light-on-secondary-container truncate">
                  {displayedPhrase}
                </p>
              </div>
            </div>
            <span className="font-label text-label-sm px-2.5 py-0.5 rounded-full bg-light-surface-container-lowest/80 text-light-on-secondary-container shrink-0 hidden sm:inline-block">
              RMiT Verified
            </span>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-sm sm:gap-gutter-md">
            {mode === 'signup' && (
              <div className="flex flex-col gap-1">
                <label htmlFor="jejak-name" className="font-label text-label-lg text-light-on-surface">
                  {lang === 'en' ? 'Full Name (as per MyKad)' : 'Nama Penuh (seperti MyKad)'}
                </label>
                <input
                  id="jejak-name"
                  type="text"
                  required
                  autoComplete="name"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g. Aisyah Binti Ahmad"
                  className="w-full px-4 py-2.5 rounded-md bg-light-surface-container-low/80 border border-light-outline-variant/60 text-body-lg text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </div>
            )}

            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <label htmlFor="jejak-id" className="font-label text-label-lg text-light-on-surface">
                  {lang === 'en' ? 'Email or Jejak ID' : 'E-mel atau ID Jejak'}
                </label>
                {mode === 'signin' && (
                  <button
                    type="button"
                    onClick={() => setInfoModal('forgot')}
                    className="font-label text-label-sm text-light-primary hover:underline cursor-pointer"
                  >
                    {t.forgot}
                  </button>
                )}
              </div>
              <input
                id="jejak-id"
                type="text"
                required
                autoComplete="username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="e.g. aisyah@jejak.my or +60 12-345 6789"
                className="w-full px-4 py-2.5 rounded-md bg-light-surface-container-low/80 border border-light-outline-variant/60 text-body-lg text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </div>

            {mode === 'signup' && (
              <div className="flex flex-col gap-1">
                <label htmlFor="jejak-phrase" className="font-label text-label-lg text-light-on-surface">
                  {lang === 'en' ? 'Personal Security Phrase' : 'Frasa Keselamatan Peribadi'}
                </label>
                <input
                  id="jejak-phrase"
                  type="text"
                  value={securityPhraseInput}
                  onChange={(e) => setSecurityPhraseInput(e.target.value)}
                  placeholder="e.g. Pandan Hijau 26"
                  className="w-full px-4 py-2.5 rounded-md bg-light-surface-container-low/80 border border-light-outline-variant/60 text-body-lg text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </div>
            )}

            <div className="flex flex-col gap-1">
              <label htmlFor="jejak-password" className="font-label text-label-lg text-light-on-surface">
                {t.pwLabel}
              </label>
              <div className="relative">
                <input
                  id="jejak-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={mode === 'signup' ? 8 : 1}
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    mode === 'signup'
                      ? lang === 'en'
                        ? 'Minimum 8 characters'
                        : 'Sekurang-kurangnya 8 aksara'
                      : lang === 'en'
                      ? 'Enter your password'
                      : 'Masukkan kata laluan anda'
                  }
                  className="w-full pl-4 pr-11 py-2.5 rounded-md bg-light-surface-container-low/80 border border-light-outline-variant/60 text-body-lg text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            {mode === 'signup' && (
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="jejak-confirm-password"
                  className="font-label text-label-lg text-light-on-surface"
                >
                  {lang === 'en' ? 'Confirm Password' : 'Sahkan Kata Laluan'}
                </label>
                <input
                  id="jejak-confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder={lang === 'en' ? 'Re-enter your password' : 'Masukkan semula kata laluan'}
                  className="w-full px-4 py-2.5 rounded-md bg-light-surface-container-low/80 border border-light-outline-variant/60 text-body-lg text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </div>
            )}

            {errorMsg && (
              <p className="font-body text-body-md text-light-error" role="alert">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-full bg-light-primary text-light-on-primary shadow-sm hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-100 disabled:opacity-75 cursor-pointer mt-1"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {mode === 'signin' ? 'login' : 'person_add'}
              </span>
              <span className="font-label text-label-lg">
                {submitting
                  ? mode === 'signin'
                    ? lang === 'en'
                      ? 'Verifying credentials...'
                      : 'Mengesahkan kelayakan...'
                    : lang === 'en'
                    ? 'Creating Jejak ledger...'
                    : 'Mencipta lejar Jejak...'
                  : mode === 'signin'
                  ? lang === 'en'
                    ? 'Sign in'
                    : 'Log Masuk'
                  : lang === 'en'
                  ? 'Create Account'
                  : 'Cipta Akaun'}
              </span>
            </button>

            {mode === 'signin' && (
              <button
                type="button"
                onClick={onDemoSignIn}
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-full bg-light-surface-container-lowest/75 backdrop-blur-md border border-light-outline-variant/60 text-light-on-surface hover:bg-light-surface-container-lowest transition-colors duration-100 disabled:opacity-75 cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md text-light-secondary" aria-hidden="true">
                  explore
                </span>
                <span className="font-label text-label-lg">
                  {lang === 'en' ? 'Try Demo Account (Aisyah)' : 'Cuba Akaun Demo (Aisyah)'}
                </span>
              </button>
            )}
          </form>

          <footer className="pt-gutter-sm border-t border-light-outline-variant/40 flex items-center justify-between gap-2 text-light-on-surface-variant">
            <span className="font-label text-label-sm">
              {mode === 'signin'
                ? lang === 'en'
                  ? 'New to Jejak?'
                  : 'Baharu di Jejak?'
                : lang === 'en'
                ? 'Already registered?'
                : 'Sudah mendaftar?'}
            </span>
            <div className="flex items-center gap-3">
              {mode === 'signin' ? (
                <>
                  <button
                    type="button"
                    onClick={() => setInfoModal('ekyc')}
                    className="font-label text-label-sm text-light-on-surface-variant hover:text-light-on-surface hover:underline cursor-pointer"
                  >
                    {lang === 'en' ? 'e-KYC Guide' : 'Panduan e-KYC'}
                  </button>
                  <button
                    type="button"
                    onClick={() => switchMode('signup')}
                    className="font-label text-label-lg text-light-primary hover:underline cursor-pointer"
                  >
                    {lang === 'en' ? 'Sign up now' : 'Daftar sekarang'}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => switchMode('signin')}
                  className="font-label text-label-lg text-light-primary hover:underline cursor-pointer"
                >
                  {lang === 'en' ? 'Sign in instead' : 'Log masuk'}
                </button>
              )}
            </div>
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
                  ? 'Password Reset & Security Phrase'
                  : 'Open Jejak Account (e-KYC Onboarding)'}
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
                Accounts created in this browser are protected locally with salted PBKDF2 hashing.
                Switch to the <strong>Sign up</strong> tab to register a new Jejak ID, or use{' '}
                <strong>Try Demo Account</strong> to preview immediately.
              </p>
            ) : (
              <div className="flex flex-col gap-2 text-body-md text-light-on-surface-variant mb-5">
                <p>1. Switch to Sign up and enter your name, email/Jejak ID, and password.</p>
                <p>2. Set a personal Security Phrase to verify genuine Jejak login screens.</p>
                <p>3. Manage your Pockets, DuitNow QR hops, and BNM Open Finance consents.</p>
              </div>
            )}
            <div className="flex justify-end gap-2">
              {infoModal === 'ekyc' && (
                <button
                  type="button"
                  onClick={() => {
                    setInfoModal(null);
                    switchMode('signup');
                  }}
                  className="px-4 py-2 rounded-full bg-light-secondary text-light-on-secondary font-label text-label-lg cursor-pointer"
                >
                  Go to Sign up
                </button>
              )}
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
