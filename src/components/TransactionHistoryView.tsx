import React, { useMemo, useState } from 'react';
import {
  BillingCycle,
  INITIAL_TRANSACTIONS,
  Language,
  TracingPolicy,
  TransactionItem,
  TRANSLATIONS,
  formatRM,
} from '../data/jejakData';

interface TransactionHistoryViewProps {
  lang: Language;
  policy: TracingPolicy;
  transactions: TransactionItem[];
  onSelectTransaction: (tx: TransactionItem) => void;
  onImportArchive: () => Promise<void>;
}

type HistoryFilter = 'all' | 'Inflow' | 'DuitNow QR' | 'E-Wallet' | 'Transfer';

export const TransactionHistoryView: React.FC<TransactionHistoryViewProps> = ({
  lang,
  policy,
  transactions,
  onSelectTransaction,
  onImportArchive,
}) => {
  const t = TRANSLATIONS[lang];
  const [cycle, setCycle] = useState<BillingCycle>('December 2026');
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<HistoryFilter>('all');
  const [importing, setImporting] = useState(false);

  const hasMissingSampleDocs = useMemo(() => {
    const currentIds = new Set(transactions.map((tx) => tx.id));
    return INITIAL_TRANSACTIONS.some((tx) => !currentIds.has(tx.id));
  }, [transactions]);

  const cycleTransactions = useMemo(
    () => transactions.filter((tx) => tx.cycle === cycle),
    [transactions, cycle]
  );

  const summary = useMemo(() => {
    let inflows = 0;
    let outflows = 0;
    let inCount = 0;
    let outCount = 0;
    cycleTransactions.forEach((tx) => {
      if (tx.amount > 0) {
        inflows += tx.amount;
        inCount += 1;
      } else {
        outflows += Math.abs(tx.amount);
        outCount += 1;
      }
    });
    return { inflows, outflows, net: inflows - outflows, inCount, outCount };
  }, [cycleTransactions]);

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return cycleTransactions.filter((tx) => {
      const matchesFilter = filter === 'all' || tx.historyRail === filter;
      const matchesSearch =
        !q ||
        tx.merchant.toLowerCase().includes(q) ||
        tx.id.toLowerCase().includes(q) ||
        tx.shortId.toLowerCase().includes(q) ||
        tx.hop.toLowerCase().includes(q) ||
        tx.pocket.toLowerCase().includes(q);
      return matchesFilter && matchesSearch;
    });
  }, [cycleTransactions, filter, searchQuery]);

  const groupedTransactions = useMemo(() => {
    const groups: { dateGroup: string; items: TransactionItem[] }[] = [];
    const map = new Map<string, TransactionItem[]>();
    filteredTransactions.forEach((tx) => {
      if (!map.has(tx.dateGroup)) {
        const list: TransactionItem[] = [];
        map.set(tx.dateGroup, list);
        groups.push({ dateGroup: tx.dateGroup, items: list });
      }
      map.get(tx.dateGroup)!.push(tx);
    });
    return groups;
  }, [filteredTransactions]);

  const handleImport = async () => {
    setImporting(true);
    try {
      await onImportArchive();
    } finally {
      setImporting(false);
    }
  };

  return (
    <main
      id="history"
      className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-gutter-md md:py-gutter-lg flex flex-col gap-gutter-md md:gap-gutter-lg"
    >
      {/* Page Title & Period Summary Strip */}
      <section className="flex flex-col gap-gutter-sm md:gap-gutter-md">
        <div className="flex flex-wrap items-end justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
              {t.historyTitle}
            </h1>
            <p className="font-body text-body-md md:text-body-lg text-light-on-surface-variant hidden md:block">
              {lang === 'en'
                ? `Immutable double-entry ledger · ${cycle} Payday Cycle`
                : `Lejar catatan berganda kekal · Kitaran Gaji ${cycle}`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-sm">
            {hasMissingSampleDocs && (
              <button
                type="button"
                disabled={importing}
                onClick={handleImport}
                className="px-3.5 py-2 rounded-full bg-light-surface-container-lowest/80 border border-light-outline-variant/60 text-light-primary font-label text-label-sm hover:bg-light-surface-container-lowest transition-colors cursor-pointer disabled:opacity-60"
              >
                {importing ? 'Importing Q4 Archive...' : 'Load Full Q4 Sample Ledger'}
              </button>
            )}
            <select
              aria-label="Select billing cycle"
              value={cycle}
              onChange={(e) => setCycle(e.target.value as BillingCycle)}
              className="px-4 py-2 rounded-full bg-light-surface-container-lowest/80 backdrop-blur-md border border-light-outline-variant/60 text-label-sm md:text-label-lg font-label text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary cursor-pointer"
            >
              <option value="December 2026">December 2026</option>
              <option value="November 2026">November 2026</option>
              <option value="October 2026">October 2026</option>
            </select>
            <span className="hidden md:inline-block font-label text-label-sm px-3.5 py-2 rounded-full bg-light-secondary-container text-light-on-secondary-container">
              {policy} Policy v1.2
            </span>
          </div>
        </div>

        {/* 3-Card Summary Row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-gutter-sm md:gap-gutter-md items-stretch">
          <article className="p-3 md:p-gutter-md rounded-md bg-light-surface-container-lowest/75 backdrop-blur-xl border border-light-outline-variant/50 shadow-sm flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              <span className="hidden sm:inline">Total Inflows ({cycle.slice(0, 3)})</span>
              <span className="sm:hidden">Inflows</span>
            </span>
            <p className="font-headline text-title-md md:text-headline-md text-light-secondary tabular-nums">
              {formatRM(summary.inflows, true)}
            </p>
            <span className="hidden sm:inline font-body text-body-md text-light-on-surface-variant">
              {summary.inCount} verified {summary.inCount === 1 ? 'payout' : 'payouts'}
            </span>
          </article>

          <article className="p-3 md:p-gutter-md rounded-md bg-light-surface-container-lowest/75 backdrop-blur-xl border border-light-outline-variant/50 shadow-sm flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              <span className="hidden sm:inline">Total Outflows ({cycle.slice(0, 3)})</span>
              <span className="sm:hidden">Outflows</span>
            </span>
            <p className="font-headline text-title-md md:text-headline-md text-light-on-surface tabular-nums">
              -{formatRM(summary.outflows)}
            </p>
            <span className="hidden sm:inline font-body text-body-md text-light-on-surface-variant">
              {summary.outCount} DuitNow QR &amp; transfer hops
            </span>
          </article>

          <article className="col-span-2 sm:col-span-1 p-3 md:p-gutter-md rounded-md bg-light-surface-container-lowest/75 backdrop-blur-xl border border-light-outline-variant/50 shadow-sm flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Net Traceable Flow
            </span>
            <p className="font-headline text-title-md md:text-headline-md text-light-primary tabular-nums">
              {formatRM(summary.net, summary.net >= 0)}
            </p>
            <span className="hidden sm:inline font-body text-body-md text-light-on-surface-variant">
              Reconciled to the sen
            </span>
          </article>
        </div>
      </section>

      {/* Search & Filter Toolbar */}
      <section className="p-gutter-md rounded-md bg-light-surface-container-lowest/75 backdrop-blur-xl border border-light-outline-variant/50 shadow-sm flex flex-col gap-gutter-md">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-sm md:gap-gutter-md items-center">
          <div className="lg:col-span-6 relative">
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
              placeholder="Search merchant, #JJK ledger ID, or RPP reference..."
              aria-label="Search transaction history"
              className="w-full pl-10 pr-4 py-2.5 rounded-full bg-light-surface-container-low/80 border border-light-outline-variant/60 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-2 focus:ring-light-primary"
            />
          </div>

          <div className="lg:col-span-6 flex items-center justify-start lg:justify-end gap-2 overflow-x-auto pb-1 lg:pb-0">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'Inflow', label: 'Inflows' },
                { id: 'DuitNow QR', label: 'DuitNow QR' },
                { id: 'E-Wallet', label: 'E-Wallet' },
                { id: 'Transfer', label: 'Transfers' },
              ] as const
            ).map((chip) => {
              const active = filter === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(chip.id)}
                  className={`px-3.5 py-1.5 rounded-full text-label-sm font-label shrink-0 transition-colors cursor-pointer ${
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
        </div>
      </section>

      {/* Grouped Chronological Ledger */}
      <section className="p-gutter-md md:p-gutter-lg rounded-md bg-light-surface-container-lowest/75 backdrop-blur-xl border border-light-outline-variant/50 shadow-sm flex flex-col gap-gutter-lg">
        {groupedTransactions.length === 0 ? (
          <div className="py-10 text-center flex flex-col items-center gap-2">
            <span className="material-symbols-outlined text-headline-lg text-light-on-surface-variant">
              receipt_long
            </span>
            <p className="font-body text-body-md text-light-on-surface-variant">
              No movements found in {cycle} for your current filter.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 mt-1">
              {hasMissingSampleDocs && cycleTransactions.length === 0 && (
                <button
                  type="button"
                  disabled={importing}
                  onClick={handleImport}
                  className="px-4 py-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm cursor-pointer disabled:opacity-60"
                >
                  {importing ? 'Loading...' : 'Load Q4 Sample Statements'}
                </button>
              )}
              {(searchQuery || filter !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setFilter('all');
                  }}
                  className="px-4 py-1.5 rounded-full bg-light-surface-container-low text-light-primary font-label text-label-sm hover:bg-light-surface-container cursor-pointer"
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>
        ) : (
          groupedTransactions.map((group) => (
            <div key={group.dateGroup} className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between pb-2 border-b border-light-outline-variant/40">
                <h2 className="font-title text-title-md text-light-on-surface">{group.dateGroup}</h2>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {group.items.length} {group.items.length === 1 ? 'movement' : 'movements'}
                </span>
              </div>

              <div className="flex flex-col divide-y divide-light-outline-variant/40">
                {group.items.map((tx) => {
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
                            {tx.pocket === 'All'
                              ? 'Auto-split to 4 Pockets'
                              : `${tx.pocket} · ${tx.rail}`}{' '}
                            · {tx.timeLabel}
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
            </div>
          ))
        )}
      </section>
    </main>
  );
};
