import React from 'react';
import { AppScreen, Language, TRANSLATIONS } from '../data/jejakData';

interface AppShellProps {
  activeScreen: Exclude<AppScreen, 'login'>;
  userDisplayName: string;
  onNavigate: (screen: Exclude<AppScreen, 'login'>, sectionId?: string) => void;
  lang: Language;
  onToggleLang: () => void;
  onOpenKillSwitch: () => void;
  onOpenQrScanner: () => void;
  onSignOut: () => void;
  isFrozen: boolean;
  gpsEnabled: boolean;
  onToggleGps: () => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  activeScreen,
  userDisplayName,
  onNavigate,
  lang,
  onToggleLang,
  onOpenKillSwitch,
  onOpenQrScanner,
  onSignOut,
  isFrozen,
  gpsEnabled,
  onToggleGps,
  children,
}) => {
  const t = TRANSLATIONS[lang];
  const shortName = userDisplayName.split(' ')[0] || 'Aisyah';

  return (
    <div className="relative min-h-screen overflow-x-hidden pb-24 md:pb-10">
      {/* Subtle daylight atmospheric refraction layer for glassmorphism */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-light-primary/10 blur-3xl" />
        <div className="absolute top-1/3 -right-24 w-96 h-96 rounded-full bg-light-secondary/10 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 w-80 h-80 rounded-full bg-light-surface-variant/60 blur-3xl" />
      </div>

      {/* Sticky Frosted Glass Header */}
      <header className="sticky top-0 z-30 bg-light-surface/80 backdrop-blur-2xl border-b border-light-outline-variant/50">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-3 flex items-center justify-between gap-gutter-sm md:gap-gutter-md">
          {/* Brand Zone */}
          <div className="flex items-center gap-2.5 md:gap-gutter-md min-w-0">
            <button
              type="button"
              onClick={() => onNavigate('tracker')}
              className="w-9 h-9 md:w-10 md:h-10 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center shadow-sm shrink-0 cursor-pointer"
              aria-label="Go to Jejak Money Flow"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                route
              </span>
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-title text-title-md text-light-on-surface">Jejak</span>
                <span
                  className={`hidden md:inline-block font-label text-label-sm px-2.5 py-0.5 rounded-full ${
                    isFrozen
                      ? 'bg-light-error-container text-light-on-error-container'
                      : 'bg-light-secondary-container text-light-on-secondary-container'
                  }`}
                >
                  {isFrozen ? '997 Freeze Active' : 'MYR · Ledger Verified'}
                </span>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant hidden md:block truncate">
                {lang === 'en' ? `Every ringgit traced · ${userDisplayName}` : `Setiap ringgit dijejaki · ${userDisplayName}`}
              </p>
              <p className="font-label text-label-sm text-light-on-surface-variant md:hidden truncate">
                {activeScreen === 'map'
                  ? `${shortName} · Geo-Trace`
                  : lang === 'en'
                  ? `${shortName} · MYR Traced`
                  : `${shortName} · MYR Dijejaki`}
              </p>
            </div>
          </div>

          {/* Desktop Primary Nav Pill */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-1 p-1 rounded-full bg-light-surface-container-low/80 backdrop-blur-md border border-light-outline-variant/40 shrink-0"
          >
            <button
              type="button"
              onClick={() => onNavigate('tracker')}
              className={`font-label text-label-lg px-4 py-1.5 rounded-full whitespace-nowrap transition-colors duration-100 cursor-pointer ${
                activeScreen === 'tracker'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              {t.navMoneyFlow}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className={`font-label text-label-lg px-4 py-1.5 rounded-full whitespace-nowrap transition-colors duration-100 cursor-pointer ${
                activeScreen === 'history'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              {t.navHistory}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('map')}
              className={`font-label text-label-lg px-4 py-1.5 rounded-full whitespace-nowrap transition-colors duration-100 cursor-pointer ${
                activeScreen === 'map'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              {t.navLocation}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('tracker', 'pockets')}
              className="font-label text-label-lg px-4 py-1.5 rounded-full text-light-on-surface-variant hover:text-light-on-surface whitespace-nowrap transition-colors duration-100 cursor-pointer"
            >
              {t.navPockets}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('tracker', 'consents')}
              className="font-label text-label-lg px-4 py-1.5 rounded-full text-light-on-surface-variant hover:text-light-on-surface whitespace-nowrap transition-colors duration-100 cursor-pointer"
            >
              {t.navOpenFinance}
            </button>
          </nav>

          {/* Actions Zone */}
          <div className="flex items-center gap-2 md:gap-gutter-sm shrink-0">
            {activeScreen === 'map' && (
              <button
                type="button"
                onClick={onToggleGps}
                className={`md:hidden inline-flex items-center gap-1 px-3 py-1.5 rounded-full shrink-0 cursor-pointer ${
                  gpsEnabled
                    ? 'bg-light-secondary-container text-light-on-secondary-container'
                    : 'bg-light-surface-container-low text-light-on-surface-variant'
                }`}
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  my_location
                </span>
                <span className="font-label text-label-sm">{gpsEnabled ? 'GPS On' : 'Paused'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onToggleLang}
              className={`inline-flex items-center gap-1 md:gap-1.5 px-3 md:px-3.5 py-1.5 rounded-full bg-light-surface-container-lowest/80 backdrop-blur-md border border-light-outline-variant/60 text-light-on-surface hover:bg-light-surface-container-lowest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-100 shrink-0 cursor-pointer ${
                activeScreen === 'map' ? 'hidden sm:inline-flex' : 'inline-flex'
              }`}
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
              className="inline-flex items-center justify-center gap-1 md:gap-2 px-3 md:px-4 py-1.5 md:py-2 rounded-full bg-light-error text-light-on-error shadow-sm hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-error transition-colors duration-100 shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-body-md md:text-title-md" aria-hidden="true">
                shield_lock
              </span>
              <span className="font-label text-label-lg hidden md:inline whitespace-nowrap">
                {t.killswitch}
              </span>
              <span className="font-label text-label-sm md:hidden whitespace-nowrap">997</span>
            </button>

            <button
              type="button"
              onClick={onSignOut}
              title={lang === 'en' ? 'Sign out' : 'Log keluar'}
              aria-label={lang === 'en' ? 'Sign out' : 'Log keluar'}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-lowest/80 border border-light-outline-variant/60 text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-lowest transition-colors cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                logout
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Active Freeze Banner if 997 triggered */}
      {isFrozen && (
        <div className="bg-light-error-container border-b border-light-error/30 text-light-on-error-container">
          <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                gpp_maybe
              </span>
              <span className="font-label text-label-lg">
                {lang === 'en'
                  ? 'Emergency 997 Kill-Switch Active: Outgoing DuitNow transfers & ATM terminals frozen.'
                  : 'Sekat Segera 997 Aktif: Pemindahan DuitNow keluar & terminal ATM disekat.'}
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenKillSwitch}
              className="px-3 py-1 rounded-full bg-light-error text-light-on-error font-label text-label-sm cursor-pointer"
            >
              {lang === 'en' ? 'Manage 997 Case' : 'Urus Kes 997'}
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      {children}

      {/* Bottom Frosted Glass Navigation Bar (Mobile) */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-light-surface/85 backdrop-blur-2xl border-t border-light-outline-variant/50 px-gutter-md py-2 flex items-center justify-around"
      >
        <button
          type="button"
          onClick={() => onNavigate('tracker')}
          className={`flex flex-col items-center gap-0.5 min-w-[44px] cursor-pointer ${
            activeScreen === 'tracker' ? 'text-light-primary' : 'text-light-on-surface-variant'
          }`}
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            hub
          </span>
          <span className="font-label text-label-sm">Flow</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('map')}
          className={`flex flex-col items-center gap-0.5 min-w-[44px] cursor-pointer ${
            activeScreen === 'map' ? 'text-light-primary' : 'text-light-on-surface-variant'
          }`}
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            location_on
          </span>
          <span className="font-label text-label-sm">Map</span>
        </button>

        <button
          type="button"
          onClick={onOpenQrScanner}
          className="w-12 h-12 -mt-6 rounded-full bg-light-primary text-light-on-primary shadow-md flex items-center justify-center cursor-pointer"
          aria-label="Scan DuitNow QR"
        >
          <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
            qr_code_scanner
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('history')}
          className={`flex flex-col items-center gap-0.5 min-w-[44px] cursor-pointer ${
            activeScreen === 'history' ? 'text-light-primary' : 'text-light-on-surface-variant'
          }`}
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            receipt_long
          </span>
          <span className="font-label text-label-sm">Ledger</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('tracker', 'consents')}
          className="flex flex-col items-center gap-0.5 min-w-[44px] text-light-on-surface-variant cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            verified_user
          </span>
          <span className="font-label text-label-sm">Consent</span>
        </button>
      </nav>
    </div>
  );
};
