import React from 'react';
import { Language, MapPinItem, TRANSLATIONS } from '../data/jejakData';

interface LocationTraceMapViewProps {
  lang: Language;
  pins: MapPinItem[];
  selectedPinId: string;
  onSelectPin: (pinId: string) => void;
  gpsEnabled: boolean;
  onToggleGps: () => void;
  onConfirmWasMe: (pinId: string) => void;
  onOpenKillSwitch: () => void;
}

export const LocationTraceMapView: React.FC<LocationTraceMapViewProps> = ({
  lang,
  pins,
  selectedPinId,
  onSelectPin,
  gpsEnabled,
  onToggleGps,
  onConfirmWasMe,
  onOpenKillSwitch,
}) => {
  const t = TRANSLATIONS[lang];
  const selectedPin = pins.find((p) => p.id === selectedPinId) ?? pins[1];
  const recentHops = pins.filter((p) => p.timeLabel);

  const isAlertStatus = selectedPin.status === 'Distance Alert';

  return (
    <main
      id="location-map"
      className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-gutter-md md:py-gutter-lg flex flex-col gap-gutter-md md:gap-gutter-lg"
    >
      {/* Top Header & Live User Location Status Strip */}
      <section className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
            <span className="hidden md:inline">{t.mapTitle}</span>
            <span className="md:hidden">{t.mapMobileTitle}</span>
          </h1>
          <p className="font-body text-body-md md:text-body-lg text-light-on-surface-variant hidden md:block">
            {t.mapDesc}
          </p>
          <p className="font-body text-body-md text-light-on-surface-variant md:hidden">
            Connected: Subang Jaya SS15 (3.0738° N, 101.5883° E)
          </p>
        </div>

        {/* User Live Location & Consent Pill (Desktop) */}
        <div className="hidden md:flex p-3 rounded-md bg-light-surface-container-lowest/80 backdrop-blur-xl border border-light-outline-variant/50 shadow-sm flex-wrap items-center gap-gutter-md">
          <div className="flex items-center gap-2.5">
            <span
              className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                gpsEnabled
                  ? 'bg-light-secondary-container text-light-on-secondary-container'
                  : 'bg-light-surface-container-high text-light-on-surface-variant'
              }`}
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                my_location
              </span>
            </span>
            <div>
              <p className="font-label text-label-lg text-light-on-surface">
                Subang Jaya SS15, Selangor
              </p>
              <p className="font-mono text-mono-md text-light-on-surface-variant">
                3.0738° N, 101.5883° E · {gpsEnabled ? 'GPS Connected' : 'GPS Paused'}
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-pressed={gpsEnabled}
            onClick={onToggleGps}
            className={`px-3.5 py-1.5 rounded-full text-label-sm font-label transition-colors duration-100 cursor-pointer ${
              gpsEnabled
                ? 'bg-light-secondary text-light-on-secondary'
                : 'bg-light-surface-container-low text-light-on-surface-variant'
            }`}
          >
            {gpsEnabled ? 'Location Trace: ON' : 'Location Trace: PAUSED'}
          </button>
        </div>
      </section>

      {/* Main Split: Interactive Malaysia Map (8 cols) + Connected Geo-Events & Inspector (4 cols) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-stretch">
        {/* Interactive Malaysia Map Glass Panel */}
        <article className="lg:col-span-8 p-3 md:p-gutter-lg rounded-md bg-light-surface-container-lowest/75 backdrop-blur-xl border border-light-outline-variant/50 shadow-sm flex flex-col justify-between gap-gutter-md">
          <header className="hidden sm:flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
                map
              </span>
              <h2 className="font-title text-title-md text-light-on-surface">
                Malaysia Money &amp; User Location Network
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container text-label-sm font-label">
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  person_pin_circle
                </span>
                Your Location
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-error-container text-light-on-error-container text-label-sm font-label">
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  warning
                </span>
                Distance Alert
              </span>
            </div>
          </header>

          {/* Self-Contained Interactive Malaysia Map SVG */}
          <div className="relative w-full rounded-sm md:rounded-md bg-light-surface-container-low/90 border border-light-outline-variant/40 overflow-hidden p-2 md:p-4">
            <svg
              viewBox="0 0 800 420"
              className="w-full h-auto block"
              role="img"
              aria-label="Interactive map of Malaysia showing user live location in Subang Jaya connected to transaction terminals across Peninsular and East Malaysia"
            >
              {/* Subtle coordinate grid */}
              <g className="stroke-light-outline-variant/30" strokeWidth="1" strokeDasharray="4 4">
                <line x1="0" y1="105" x2="800" y2="105" />
                <line x1="0" y1="210" x2="800" y2="210" />
                <line x1="0" y1="315" x2="800" y2="315" />
                <line x1="200" y1="0" x2="200" y2="420" />
                <line x1="400" y1="0" x2="400" y2="420" />
                <line x1="600" y1="0" x2="600" y2="420" />
              </g>

              {/* Peninsular Malaysia Stylized Landmass */}
              <path
                d="M115,65 L145,55 L178,70 L205,112 L228,155 L242,205 L268,255 L292,308 L280,342 L255,348 L225,320 L195,280 L165,245 L142,200 L125,155 L108,110 Z"
                className="fill-light-surface-container-lowest stroke-light-outline-variant"
                strokeWidth="2"
              />

              {/* East Malaysia (Sarawak & Sabah) Stylized Landmass */}
              <path
                d="M425,295 L475,275 L540,255 L595,215 L645,165 L690,130 L735,140 L748,175 L715,210 L665,235 L615,270 L555,310 L485,335 L435,330 Z"
                className="fill-light-surface-container-lowest stroke-light-outline-variant"
                strokeWidth="2"
              />

              {/* Region Labels */}
              <text x="165" y="380" className="fill-light-on-surface-variant font-label text-label-sm">
                Peninsular Malaysia
              </text>
              <text x="545" y="365" className="fill-light-on-surface-variant font-label text-label-sm">
                Sabah &amp; Sarawak
              </text>

              {/* Geo-Lineage Connection Arcs from User Location */}
              {pins.map((pin) => {
                if (!pin.arcDesktop) return null;
                const isAlertArc = pin.status === 'Distance Alert';
                const strokeClass = isAlertArc
                  ? 'stroke-light-error'
                  : pin.id === 'pin-pg'
                  ? 'stroke-light-secondary'
                  : pin.id === 'pin-kch'
                  ? 'stroke-light-primary/60'
                  : 'stroke-light-primary';
                const dash =
                  isAlertArc
                    ? '6 4'
                    : pin.id === 'pin-pg'
                    ? '5 4'
                    : pin.id === 'pin-kch'
                    ? '4 4'
                    : undefined;
                return (
                  <path
                    key={`arc-${pin.id}`}
                    d={pin.arcDesktop}
                    fill="none"
                    className={`${strokeClass} ${gpsEnabled ? 'opacity-100' : 'opacity-40'} transition-opacity`}
                    strokeWidth={selectedPinId === pin.id ? 3 : 2}
                    strokeDasharray={dash}
                  />
                );
              })}

              {/* Interactive Map Pins */}
              {pins.map((pin) => {
                const isSelected = selectedPinId === pin.id;
                const isPinAlert = pin.status === 'Distance Alert';
                return (
                  <g
                    key={pin.id}
                    className="cursor-pointer"
                    onClick={() => onSelectPin(pin.id)}
                    role="button"
                    tabIndex={0}
                    aria-label={pin.title}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectPin(pin.id);
                      }
                    }}
                  >
                    {(pin.isUser || isPinAlert || isSelected) && (
                      <circle
                        cx={pin.desktopPos.x}
                        cy={pin.desktopPos.y}
                        r={isSelected ? 18 : 15}
                        className={
                          isPinAlert
                            ? 'fill-light-error/20'
                            : pin.isUser
                            ? 'fill-light-secondary/20'
                            : 'fill-light-primary/15'
                        }
                      />
                    )}
                    <circle
                      cx={pin.desktopPos.x}
                      cy={pin.desktopPos.y}
                      r={pin.isUser ? 8 : isPinAlert ? 7 : 6}
                      className={
                        isPinAlert
                          ? 'fill-light-error stroke-light-on-error'
                          : pin.isUser || pin.id === 'pin-pg' || pin.status === 'Verified by You'
                          ? 'fill-light-secondary stroke-light-on-secondary'
                          : pin.id === 'pin-kk'
                          ? 'fill-light-outline stroke-light-surface'
                          : 'fill-light-primary stroke-light-on-primary'
                      }
                      strokeWidth={isSelected ? 2.5 : 2}
                    />
                    <text
                      x={pin.desktopPos.textX}
                      y={pin.desktopPos.textY}
                      className={`font-label text-label-sm select-none ${
                        isPinAlert
                          ? 'fill-light-error'
                          : pin.id === 'pin-kk'
                          ? 'fill-light-on-surface-variant'
                          : 'fill-light-on-surface'
                      }`}
                    >
                      {pin.labelDesktop}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </article>

        {/* Right Column: Selected Pin Inspector & Geo-Tagged Feed */}
        <aside className="lg:col-span-4 flex flex-col gap-gutter-md">
          {/* Selected Geo-Trace Detail Card */}
          <article
            className={`p-gutter-md md:p-gutter-lg rounded-md bg-light-surface-container-lowest/75 backdrop-blur-xl border shadow-sm flex flex-col gap-gutter-sm ${
              isAlertStatus ? 'border-light-error/30' : 'border-light-outline-variant/50'
            }`}
          >
            <header className="flex items-start justify-between gap-2">
              <div>
                <span
                  className={`font-label text-label-sm px-2.5 py-0.5 rounded-full inline-block ${
                    isAlertStatus
                      ? 'bg-light-error-container text-light-on-error-container'
                      : 'bg-light-secondary-container text-light-on-secondary-container'
                  }`}
                >
                  {selectedPin.status}
                </span>
                <h3 className="font-title text-title-md text-light-on-surface mt-2">
                  {selectedPin.title}
                </h3>
              </div>
              <span
                className={`material-symbols-outlined ${
                  isAlertStatus ? 'text-light-error' : 'text-light-secondary'
                }`}
                aria-hidden="true"
              >
                {isAlertStatus ? 'location_searching' : 'verified_user'}
              </span>
            </header>

            <div className="flex flex-col gap-2 pt-2 border-t border-light-outline-variant/40">
              <div>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Coordinates &amp; Distance
                </span>
                <p className="font-mono text-mono-md text-light-on-surface">{selectedPin.coords}</p>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {selectedPin.distance}
                </p>
              </div>
              <div>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Ledger Reference
                </span>
                <p className="font-mono text-mono-md text-light-on-surface">
                  {selectedPin.ledgerRef}
                </p>
              </div>
            </div>

            <footer className="flex items-center gap-2 pt-3 border-t border-light-outline-variant/40">
              <button
                type="button"
                onClick={onOpenKillSwitch}
                className="flex-1 px-4 py-2 rounded-full bg-light-error text-light-on-error hover:opacity-90 font-label text-label-lg cursor-pointer"
              >
                Freeze via 997
              </button>
              {isAlertStatus && (
                <button
                  type="button"
                  onClick={() => onConfirmWasMe(selectedPin.id)}
                  className="px-4 py-2 rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container font-label text-label-lg cursor-pointer"
                >
                  It was me
                </button>
              )}
            </footer>
          </article>

          {/* Recent Geo-Tagged Movements List */}
          <article className="p-gutter-md md:p-gutter-lg rounded-md bg-light-surface-container-lowest/75 backdrop-blur-xl border border-light-outline-variant/50 shadow-sm flex flex-col gap-gutter-sm">
            <h3 className="font-title text-title-md text-light-on-surface">
              Recent Geo-Tagged Hops
            </h3>
            <div className="flex flex-col divide-y divide-light-outline-variant/40">
              {recentHops.map((hop) => {
                const hopIsAlert = hop.status === 'Distance Alert';
                const active = selectedPinId === hop.id;
                return (
                  <button
                    key={hop.id}
                    type="button"
                    onClick={() => onSelectPin(hop.id)}
                    className={`py-2.5 text-left flex items-center justify-between gap-2 px-2 rounded-sm transition-colors cursor-pointer ${
                      active ? 'bg-light-surface-container-low' : 'hover:bg-light-surface-container-low/60'
                    }`}
                  >
                    <div>
                      <p
                        className={`font-label text-label-lg ${
                          hopIsAlert ? 'text-light-error' : 'text-light-on-surface'
                        }`}
                      >
                        {hop.shortTitle}
                      </p>
                      <p className="font-label text-label-sm text-light-on-surface-variant">
                        {hop.timeLabel}
                      </p>
                    </div>
                    <span
                      className={`material-symbols-outlined ${
                        hopIsAlert ? 'text-light-error' : 'text-light-secondary'
                      }`}
                      aria-hidden="true"
                    >
                      {hopIsAlert ? 'warning' : 'check_circle'}
                    </span>
                  </button>
                );
              })}
            </div>
          </article>
        </aside>
      </section>
    </main>
  );
};
