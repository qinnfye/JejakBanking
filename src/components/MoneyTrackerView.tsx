import React, { useMemo, useState } from 'react';
import {
  ConsentItem,
  Language,
  PocketItem,
  TracingPolicy,
  TransactionItem,
  TRANSLATIONS,
  formatRM,
} from '../data/jejakData';

interface MoneyTrackerViewProps {
  lang: Language;
  policy: TracingPolicy;
  onChangePolicy: (policy: TracingPolicy) => void;
  pockets: PocketItem[];
  transactions: TransactionItem[];
  consents: ConsentItem[];
  onSelectTransaction: (tx: TransactionItem) => void;
  onOpenQrScanner: (defaultPocket?: string) => void;
  onOpenConsentsModal: () => void;
  onViewAllHistory: () => void;
}

export const MoneyTrackerView: React.FC<MoneyTrackerViewProps> = ({
  lang,
  policy,
  onChangePolicy,
  pockets,
  transactions,
  consents,
  onSelectTransaction,
  onOpenQrScanner,
  onOpenConsentsModal,
  onViewAllHistory,
}) => {
  const t = TRANSLATIONS[lang];
  const [searchQuery, setSearchQuery] = useState('');
  const [railFilter, setRailFilter] = useState<'all' | 'DuitNow QR' | 'E-Wallet' | 'Payout'>('all');
  const [selectedPocket, setSelectedPocket] = useState<string | null>(null);

  // December cycle numbers matching Stitch baseline + live updates from new transactions
  const decTransactions = useMemo(
    () => transactions.filter((tx) => tx.cycle === 'December 2026'),
    [transactions]
  );

  // Baseline totals from Stitch: +RM 3,240.00 in, -RM 1,638.20 out, RM 3,488.20 Jejak Main & Pockets
  const jejakPocketsTotal = useMemo(
    () => pockets.reduce((acc, p) => acc + p.balance, 0),
    [pockets]
  );

  const maybankConsent = consents.find((c) => c.id === 'maybank');
  const tngConsent = consents.find((c) => c.id === 'tng');

  const linkedTotal =
    (maybankConsent?.status === 'Active' ? maybankConsent.balance : 0) +
    (tngConsent?.status === 'Active' ? tngConsent.balance : 0);

  const totalTraceableBalance = jejakPocketsTotal + linkedTotal;

  const decSummary = useMemo(() => {
    let totalIn = 0;
    let totalOut = 0;
    decTransactions.forEach((tx) => {
      if (tx.amount > 0) totalIn += tx.amount;
      else totalOut += Math.abs(tx.amount);
    });
    return {
      totalIn,
      totalOut,
      hopCount: decTransactions.length,
    };
  }, [decTransactions]);

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return decTransactions.filter((tx) => {
      const matchesRail = railFilter === 'all' || tx.rail === railFilter;
      const matchesPocket = !selectedPocket || tx.pocket === selectedPocket || tx.pocket === 'All';
      const matchesQuery =
        !q ||
        tx.merchant.toLowerCase().includes(q) ||
        tx.pocket.toLowerCase().includes(q) ||
        tx.id.toLowerCase().includes(q) ||
        tx.hop.toLowerCase().includes(q);
      return matchesRail && matchesPocket && matchesQuery;
    });
  }, [decTransactions, railFilter, selectedPocket, searchQuery]);

  const handlePocketClick = (pocketName: string) => {
    setSelectedPocket((prev) => (prev === pocketName ? null : pocketName));
  };

  const getPocketBarColor = (accent: PocketItem['accentColor']) => {
    if (accent === 'secondary') return 'bg-light-secondary';
    if (accent === 'tertiary') return 'bg-light-tertiary';
    return 'bg-light-primary';
  };

  const getPocketIconColor = (accent: PocketItem['accentColor']) => {
    if (accent === 'secondary') return 'text-light-secondary';
    if (accent === 'tertiary') return 'text-light-tertiary';
    return 'text-light-primary';
  };

  return (
    <main className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-gutter-md md:py-gutter-lg flex flex-col gap-gutter-md md:gap-gutter-lg">
      {/* Top Row: Split Balance + Quick-Trace Search */}
      <section id="overview" className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-stretch">
        {/* Balance & Net Flow Glass Card */}
        <article className="lg:col-span-7 p-gutter-md md:p-gutter-lg rounded-md bg-light-surface-container-lowest/75 backdrop-blur-xl border border-light-outline-variant/50 shadow-sm flex flex-col justify-between gap-gutter-sm md:gap-gutter-md">
          <header className="flex flex-wrap items-start justify-between gap-gutter-sm">
            <div>
              <div className="flex items-center justify-between gap-2">
                <p className="font-label text-label-sm md:text-label-lg text-light-on-surface-variant">
                  <span className="hidden md:inline">{t.balanceLabel}</span>
                  <span className="md:hidden">{t.balanceMobileLabel}</span>
                </p>
                <span className="md:hidden font-label text-label-sm px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container">
                  {policy} v1.2
                </span>
              </div>
              <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-light-on-surface tabular-nums mt-1">
                {formatRM(totalTraceableBalance)}
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-label text-label-sm px-2.5 md:px-3 py-0.5 md:py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container tabular-nums">
                +{formatRM(decSummary.totalIn)} in
              </span>
              <span className="font-label text-label-sm px-2.5 md:px-3 py-0.5 md:py-1 rounded-full bg-light-surface-container text-light-on-surface-variant tabular-nums">
                -{formatRM(decSummary.totalOut)} out
              </span>
            </div>
          </header>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm pt-gutter-sm md:pt-gutter-md border-t border-light-outline-variant/40">
            <div>
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Jejak Main &amp; Pockets
              </span>
              <p className="font-headline text-title-md text-light-on-surface tabular-nums">
                {formatRM(jejakPocketsTotal)}
              </p>
            </div>
            <div>
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Maybank MAE ({maybankConsent?.status === 'Active' ? 'Linked' : 'Paused'})
              </span>
              <p className="font-headline text-title-md text-light-on-surface tabular-nums">
                {maybankConsent?.status === 'Active' ? formatRM(maybankConsent.balance) : 'RM 0.00'}
              </p>
            </div>
            <div>
              <span className="font-label text-label-sm text-light-on-surface-variant">
                TnG eWallet ({tngConsent?.status === 'Active' ? 'Linked' : 'Paused'})
              </span>
              <p className="font-headline text-title-md text-light-on-surface tabular-nums">
                {tngConsent?.status === 'Active' ? formatRM(tngConsent.balance) : 'RM 0.00'}
              </p>
            </div>
          </div>
        </article>

        {/* Quick-Trace Search & Policy Switcher Card */}
        <article className="lg:col-span-5 p-gutter-md md:p-gutter-lg rounded-md bg-light-surface-container-lowest/75 backdrop-blur-xl border border-light-outline-variant/50 shadow-sm flex flex-col justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-title text-title-md text-light-on-surface">{t.quickTraceTitle}</h2>
              <span className="font-label text-label-sm text-light-secondary">≤ 3 taps to proof</span>
            </div>
            <div className="relative">
              <span
                className="material-symbols-outlined text-title-md text-light-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search merchant, DuitNow ref, or pocket..."
                aria-label="Search merchant, DuitNow reference, or pocket"
                className="w-full pl-10 pr-4 py-2.5 rounded-full bg-light-surface-container-low/80 border border-light-outline-variant/60 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant/40">
            <div className="flex items-center gap-2">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Tracing policy:
              </span>
              {(['FIFO', 'Pro-rata'] as TracingPolicy[]).map((p) => {
                const active = policy === p;
                return (
                  <button
                    key={p}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChangePolicy(p)}
                    className={`px-3 py-1 rounded-full text-label-sm font-label transition-colors duration-100 cursor-pointer ${
                      active
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-low text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {p}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => onOpenQrScanner(selectedPocket ?? undefined)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-light-secondary text-light-on-secondary shadow-sm hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary transition-colors duration-100 cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                qr_code_scanner
              </span>
              <span className="font-label text-label-lg whitespace-nowrap">DuitNow QR</span>
            </button>
          </div>
        </article>
      </section>

      {/* Middle Row: Money Flow Graph + Pocket Allocation Grid */}
      <section id="pockets" className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-stretch">
        {/* 3-Stage Money Flow Lineage Ribbon */}
        <article className="lg:col-span-5 p-gutter-md md:p-gutter-lg rounded-md bg-light-surface-container-lowest/75 backdrop-blur-xl border border-light-outline-variant/50 shadow-sm flex flex-col justify-between gap-gutter-md">
          <header className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface">{t.flowTitle}</h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Dec 2026 Payday Cycle · {policy} Policy v1.2
              </p>
            </div>
            <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
              hub
            </span>
          </header>

          <div className="flex flex-col gap-gutter-sm">
            {/* Stage 1: Inflows */}
            <button
              type="button"
              onClick={() => setRailFilter('Payout')}
              className="w-full text-left p-3 rounded-md bg-light-surface-container-low/80 border border-light-outline-variant/40 hover:border-light-secondary/60 flex items-center justify-between transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-light-secondary" aria-hidden="true">
                  south_west
                </span>
                <div>
                  <p className="font-label text-label-lg text-light-on-surface">1. Verified Inflows</p>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Grab Rider, Lalamove, Family
                  </p>
                </div>
              </div>
              <span className="font-headline text-title-md text-light-secondary tabular-nums">
                {formatRM(decSummary.totalIn)}
              </span>
            </button>

            <div className="flex justify-center text-light-on-surface-variant" aria-hidden="true">
              <span className="material-symbols-outlined text-title-md">arrow_downward</span>
            </div>

            {/* Stage 2: Pockets */}
            <button
              type="button"
              onClick={() => {
                setRailFilter('all');
                setSelectedPocket(null);
              }}
              className="w-full text-left p-3 rounded-md bg-light-surface-container-low/80 border border-light-outline-variant/40 hover:border-light-primary/60 flex items-center justify-between transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
                  workspaces
                </span>
                <div>
                  <p className="font-label text-label-lg text-light-on-surface">
                    2. Routed to 4 Pockets
                  </p>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {policy === 'FIFO' ? 'Auto-split on payday (FIFO)' : 'Weighted pool split (Pro-rata)'}
                  </p>
                </div>
              </div>
              <span className="font-headline text-title-md text-light-primary tabular-nums">
                {formatRM(decSummary.totalIn)}
              </span>
            </button>

            <div className="flex justify-center text-light-on-surface-variant" aria-hidden="true">
              <span className="material-symbols-outlined text-title-md">arrow_downward</span>
            </div>

            {/* Stage 3: Outflows */}
            <button
              type="button"
              onClick={() => setRailFilter('DuitNow QR')}
              className="w-full text-left p-3 rounded-md bg-light-surface-container-low/80 border border-light-outline-variant/40 hover:border-light-tertiary/60 flex items-center justify-between transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-light-tertiary" aria-hidden="true">
                  north_east
                </span>
                <div>
                  <p className="font-label text-label-lg text-light-on-surface">3. Enriched Spend</p>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {decSummary.hopCount} DuitNow QR &amp; e-wallet hops
                  </p>
                </div>
              </div>
              <span className="font-headline text-title-md text-light-on-surface tabular-nums">
                {formatRM(decSummary.totalOut)}
              </span>
            </button>
          </div>
        </article>

        {/* Pocket Allocation Grid (4 Interactive Pockets) */}
        <div className="lg:col-span-7 flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between md:hidden">
            <h2 className="font-title text-title-md text-light-on-surface">Pockets</h2>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              {selectedPocket ? `Filter: ${selectedPocket}` : 'Tap to trace'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-gutter-sm md:gap-gutter-md flex-1 items-stretch">
            {pockets.map((pocket) => {
              const pct = Math.min(100, Math.round((pocket.balance / pocket.budget) * 100));
              const isSelected = selectedPocket === pocket.name;
              return (
                <button
                  key={pocket.id}
                  type="button"
                  onClick={() => handlePocketClick(pocket.name)}
                  aria-pressed={isSelected}
                  className={`text-left p-3 md:p-gutter-md rounded-md bg-light-surface-container-lowest/75 backdrop-blur-xl border shadow-sm hover:bg-light-surface-container-lowest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-100 flex flex-col justify-between gap-1.5 md:gap-gutter-sm cursor-pointer ${
                    isSelected
                      ? 'border-light-primary ring-2 ring-light-primary/25'
                      : 'border-light-outline-variant/50 hover:border-light-primary/60'
                  }`}
                >
                  <div className="flex items-center justify-between w-full gap-1">
                    <span className="font-label md:font-title text-label-lg md:text-title-md text-light-on-surface truncate">
                      <span className="hidden md:inline">{pocket.name}</span>
                      <span className="md:hidden">{pocket.shortName}</span>
                    </span>
                    <span
                      className={`material-symbols-outlined text-body-lg md:text-title-md ${getPocketIconColor(
                        pocket.accentColor
                      )} shrink-0`}
                      aria-hidden="true"
                    >
                      {pocket.icon}
                    </span>
                  </div>
                  <div>
                    <p className="font-headline text-title-md md:text-headline-md text-light-on-surface tabular-nums">
                      {formatRM(pocket.balance)}
                    </p>
                    <p className="font-body text-label-sm md:text-body-md text-light-on-surface-variant">
                      {pocket.isProtected
                        ? pocket.subtitle
                        : `${pct}% of RM ${pocket.budget.toLocaleString()} budget`}
                    </p>
                  </div>
                  <div className="w-full h-1.5 md:h-2 rounded-full bg-light-surface-container-high overflow-hidden">
                    <div
                      className={`h-full rounded-full ${getPocketBarColor(pocket.accentColor)} transition-all duration-200`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom Row: Expandable Merchant Lineage Feed + Open Finance Consents */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-start">
        {/* Enriched DuitNow Ledger Feed */}
        <article className="lg:col-span-8 p-gutter-md md:p-gutter-lg rounded-md bg-light-surface-container-lowest/75 backdrop-blur-xl border border-light-outline-variant/50 shadow-sm flex flex-col gap-gutter-md">
          <header className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-title md:font-headline text-title-md md:text-headline-md text-light-on-surface">
                  {t.feedTitle}
                </h2>
                {selectedPocket && (
                  <button
                    type="button"
                    onClick={() => setSelectedPocket(null)}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-light-primary/10 text-light-primary font-label text-label-sm cursor-pointer hover:bg-light-primary/20"
                  >
                    <span>{selectedPocket}</span>
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                      close
                    </span>
                  </button>
                )}
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Tap any movement to inspect its ledger ID, tracing policy, or start a recall.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'DuitNow QR', label: 'DuitNow QR' },
                  { id: 'E-Wallet', label: 'E-Wallet' },
                  { id: 'Payout', label: 'Rider Payout' },
                ] as const
              ).map((chip) => {
                const active = railFilter === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setRailFilter(chip.id)}
                    className={`px-3.5 py-1.5 rounded-full text-label-sm font-label transition-colors cursor-pointer ${
                      active
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-low text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>
          </header>

          {filteredTransactions.length === 0 ? (
            <div className="py-8 text-center flex flex-col items-center gap-2">
              <span className="material-symbols-outlined text-headline-lg text-light-on-surface-variant">
                search_off
              </span>
              <p className="font-body text-body-md text-light-on-surface-variant">
                No ledger movements match your current filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setRailFilter('all');
                  setSelectedPocket(null);
                }}
                className="px-4 py-1.5 rounded-full bg-light-surface-container-low text-light-primary font-label text-label-sm hover:bg-light-surface-container cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="flex flex-col divide-y divide-light-outline-variant/40">
              {filteredTransactions.map((tx) => {
                const isInflow = tx.amount > 0;
                return (
                  <button
                    key={tx.id}
                    type="button"
                    onClick={() => onSelectTransaction(tx)}
                    className="w-full py-3.5 px-2 rounded-sm hover:bg-light-surface-container-low/70 flex items-center justify-between gap-gutter-md text-left transition-colors duration-100 cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                          isInflow
                            ? 'bg-light-secondary-container text-light-on-secondary-container'
                            : 'bg-light-surface-variant text-light-primary'
                        }`}
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          {tx.icon}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-label text-label-lg text-light-on-surface truncate">
                            {tx.merchant}
                          </p>
                          {tx.recalled && (
                            <span className="px-2 py-0.5 rounded-full bg-light-error-container text-light-on-error-container font-label text-label-sm">
                              Recall Requested
                            </span>
                          )}
                        </div>
                        <p className="font-body text-body-md text-light-on-surface-variant truncate">
                          {tx.pocket === 'All' ? 'Auto-split to 4 Pockets' : `${tx.pocket} · ${tx.rail}`} ·{' '}
                          {tx.dateLabel}, {tx.timeLabel}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p
                        className={`font-headline text-title-md tabular-nums ${
                          isInflow ? 'text-light-secondary' : 'text-light-on-surface'
                        }`}
                      >
                        {formatRM(tx.amount, isInflow)}
                      </p>
                      <span className="font-mono text-mono-md text-light-on-surface-variant">
                        {tx.shortId}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          <div className="pt-2 border-t border-light-outline-variant/40 flex justify-end">
            <button
              type="button"
              onClick={onViewAllHistory}
              className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-primary hover:underline cursor-pointer"
            >
              <span>View full Transaction History</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </div>
        </article>

        {/* Open Finance Consent & 997 Safety Card */}
        <aside id="consents" className="lg:col-span-4 flex flex-col gap-gutter-md">
          <article className="p-gutter-md md:p-gutter-lg rounded-md bg-light-surface-container-lowest/75 backdrop-blur-xl border border-light-outline-variant/50 shadow-sm flex flex-col gap-gutter-md">
            <header className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-title text-title-md text-light-on-surface">Open Finance Consents</h3>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  BNM Open Finance · Read-only
                </p>
              </div>
              <span className="material-symbols-outlined text-light-secondary" aria-hidden="true">
                verified_user
              </span>
            </header>

            <div className="flex flex-col gap-2">
              {consents.map((consent) => (
                <div
                  key={consent.id}
                  className="p-3 rounded-sm bg-light-surface-container-low/80 flex items-center justify-between gap-2"
                >
                  <div>
                    <p className="font-label text-label-lg text-light-on-surface">{consent.provider}</p>
                    <p className="font-label text-label-sm text-light-on-surface-variant">
                      {consent.expires}
                    </p>
                  </div>
                  <span
                    className={`font-label text-label-sm px-2.5 py-0.5 rounded-full shrink-0 ${
                      consent.status === 'Active'
                        ? 'bg-light-secondary-container text-light-on-secondary-container'
                        : 'bg-light-surface-container-high text-light-on-surface-variant'
                    }`}
                  >
                    {consent.status}
                  </span>
                </div>
              ))}
            </div>

            <footer className="flex items-center justify-end gap-2 pt-2 border-t border-light-outline-variant/40">
              <button
                type="button"
                onClick={onOpenConsentsModal}
                className="px-4 py-2 rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container transition-colors duration-100 cursor-pointer"
              >
                <span className="font-label text-label-lg">Manage Consents</span>
              </button>
            </footer>
          </article>
        </aside>
      </section>
    </main>
  );
};
