import React, { useEffect, useState } from 'react';
import {
  ConsentItem,
  PocketItem,
  TracingPolicy,
  TransactionItem,
  formatRM,
} from '../data/jejakData';

/* 1. Ringgit Lineage Trace Modal */
interface TraceLineageModalProps {
  transaction: TransactionItem | null;
  policy: TracingPolicy;
  onClose: () => void;
  onRecallTransfer: (txId: string) => void;
  onInspectMapPin?: (pinId: string) => void;
}

export const TraceLineageModal: React.FC<TraceLineageModalProps> = ({
  transaction,
  policy,
  onClose,
  onRecallTransfer,
  onInspectMapPin,
}) => {
  if (!transaction) return null;

  const isInflow = transaction.amount > 0;
  const sourceText =
    policy === 'FIFO' ? transaction.sourceFifo : transaction.sourceProRata;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-light-scrim/40 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="trace-modal-title"
      aria-describedby="trace-modal-desc"
    >
      <div className="w-full max-w-lg rounded-md bg-light-surface-container-lowest/95 backdrop-blur-2xl border border-light-outline-variant/60 p-gutter-lg shadow-xl text-light-on-surface">
        <header className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h2 id="trace-modal-title" className="font-title text-title-md text-light-on-surface">
              Ringgit Lineage Trace
            </h2>
            <p id="trace-modal-desc" className="font-mono text-mono-md text-light-on-surface-variant">
              {transaction.id} · {policy} Policy v1.2
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        <div className="flex flex-col gap-3 py-2">
          <div className="p-3 rounded-sm bg-light-surface-container-low">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Merchant &amp; Amount
            </span>
            <p className="font-headline text-title-md text-light-on-surface tabular-nums">
              {transaction.merchant} · {formatRM(transaction.amount, isInflow)}
            </p>
          </div>
          <div className="p-3 rounded-sm bg-light-surface-container-low">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Source Funding Lineage
            </span>
            <p className="font-body text-body-md text-light-on-surface">{sourceText}</p>
          </div>
          <div className="p-3 rounded-sm bg-light-surface-container-low">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Rail &amp; Visibility Boundary
            </span>
            <p className="font-body text-body-md text-light-on-surface">{transaction.hop}</p>
          </div>
          {transaction.recalled && (
            <div className="p-3 rounded-sm bg-light-error-container text-light-on-error-container">
              <p className="font-label text-label-sm">
                Recall Case #RCL-2026-991 opened with PayNet RPP. Receiving bank notified.
              </p>
            </div>
          )}
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 mt-6 pt-4 border-t border-light-outline-variant/40">
          <div>
            {transaction.geoPinId && onInspectMapPin && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onInspectMapPin(transaction.geoPinId!);
                }}
                className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-secondary hover:underline cursor-pointer"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  location_on
                </span>
                <span>View on Geo-Trace Map</span>
              </button>
            )}
          </div>
          <div className="flex items-center gap-3 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container font-label text-label-lg cursor-pointer"
            >
              Close
            </button>
            {!isInflow && (
              <button
                type="button"
                disabled={transaction.recalled}
                onClick={() => onRecallTransfer(transaction.id)}
                className="px-4 py-2 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg disabled:opacity-60 cursor-pointer"
              >
                {transaction.recalled ? 'Recall Sent' : 'Recall Transfer'}
              </button>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
};

/* 2. 997 Kill-Switch Alert Modal */
interface KillSwitchModalProps {
  open: boolean;
  isFrozen: boolean;
  contextMessage?: string;
  onClose: () => void;
  onConfirmFreeze: () => void;
  onLiftFreeze: () => void;
}

export const KillSwitchModal: React.FC<KillSwitchModalProps> = ({
  open,
  isFrozen,
  contextMessage,
  onClose,
  onConfirmFreeze,
  onLiftFreeze,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-light-scrim/50 backdrop-blur-sm p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="killswitch-title"
      aria-describedby="killswitch-body"
    >
      <div className="w-full max-w-md rounded-md bg-light-surface-container-lowest/95 backdrop-blur-2xl border border-light-error/30 p-gutter-lg shadow-xl text-light-on-surface">
        <header className="mb-3 flex items-center gap-2">
          <span className="material-symbols-outlined text-light-error" aria-hidden="true">
            shield_lock
          </span>
          <h2 id="killswitch-title" className="font-title text-title-md text-light-error">
            {isFrozen ? 'Kill-Switch (997) Active' : 'Activate Kill-Switch (997)?'}
          </h2>
        </header>

        <div id="killswitch-body">
          <p className="font-body text-body-md text-light-on-surface">
            {isFrozen
              ? 'Your outgoing DuitNow transfers and linked ATM terminals are currently frozen under NSRC Case #NSRC-997-204. Complete biometric verification to lift the freeze.'
              : contextMessage ||
                'This immediately freezes outgoing DuitNow transfers, places holds on identifiable downstream hops, and opens a 997 NSRC case within 15 minutes.'}
          </p>
        </div>

        <footer className="flex items-center justify-end gap-3 mt-6">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container font-label text-label-lg cursor-pointer"
          >
            Cancel
          </button>
          {isFrozen ? (
            <button
              type="button"
              onClick={onLiftFreeze}
              className="px-4 py-2 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg cursor-pointer"
            >
              Verify &amp; Lift Freeze
            </button>
          ) : (
            <button
              type="button"
              onClick={onConfirmFreeze}
              className="px-4 py-2 rounded-full bg-light-error text-light-on-error hover:opacity-90 font-label text-label-lg cursor-pointer"
            >
              Freeze Now
            </button>
          )}
        </footer>
      </div>
    </div>
  );
};

/* 3. DuitNow QR Payment Modal */
interface DuitNowQrModalProps {
  open: boolean;
  isFrozen: boolean;
  pockets: PocketItem[];
  defaultPocket?: string;
  onClose: () => void;
  onSubmitPayment: (merchant: string, amount: number, pocketName: string) => void;
  onOpenKillSwitch: () => void;
}

export const DuitNowQrModal: React.FC<DuitNowQrModalProps> = ({
  open,
  isFrozen,
  pockets,
  defaultPocket,
  onClose,
  onSubmitPayment,
  onOpenKillSwitch,
}) => {
  const spendablePockets = pockets.filter((p) => !p.isProtected);
  const [merchant, setMerchant] = useState('Zus Coffee SS15 Subang');
  const [amountStr, setAmountStr] = useState('12.90');
  const [pocketName, setPocketName] = useState(
    defaultPocket && !defaultPocket.includes('Tabung')
      ? defaultPocket
      : spendablePockets[1]?.name ?? 'Makan & Groceries'
  );
  const [error, setError] = useState('');

  useEffect(() => {
    if (defaultPocket && !defaultPocket.includes('Tabung')) {
      setPocketName(defaultPocket);
    }
  }, [defaultPocket]);

  if (!open) return null;

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number.parseFloat(amountStr);
    if (!merchant.trim() || Number.isNaN(amt) || amt <= 0) {
      setError('Enter a valid merchant name and RM amount.');
      return;
    }
    const chosen = pockets.find((p) => p.name === pocketName);
    if (chosen && amt > chosen.balance) {
      setError(`Insufficient balance in ${chosen.name} (${formatRM(chosen.balance)}).`);
      return;
    }
    setError('');
    onSubmitPayment(merchant.trim(), amt, pocketName);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-light-scrim/40 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
    >
      <div className="w-full max-w-md rounded-md bg-light-surface-container-lowest/95 backdrop-blur-2xl border border-light-outline-variant/60 p-gutter-lg shadow-xl text-light-on-surface">
        <header className="flex items-start justify-between gap-4 mb-4">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-md bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                qr_code_scanner
              </span>
            </span>
            <div>
              <h2 id="qr-modal-title" className="font-title text-title-md text-light-on-surface">
                Pay via DuitNow QR
              </h2>
              <p className="font-label text-label-sm text-light-on-surface-variant">
                Instant traceable hop · GPS matched (Subang Jaya)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="w-9 h-9 rounded-full bg-light-surface-container-low flex items-center justify-center hover:bg-light-surface-container cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md">close</span>
          </button>
        </header>

        {isFrozen ? (
          <div className="flex flex-col gap-4">
            <div className="p-3 rounded-md bg-light-error-container text-light-on-error-container">
              <p className="font-label text-label-lg">Outgoing Transfers Frozen (997)</p>
              <p className="font-body text-body-md mt-1">
                DuitNow QR payments are temporarily blocked while your 997 Kill-Switch is active.
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-full bg-light-surface-container-low font-label text-label-lg cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenKillSwitch();
                }}
                className="px-4 py-2 rounded-full bg-light-error text-light-on-error font-label text-label-lg cursor-pointer"
              >
                Manage 997 Case
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handlePay} className="flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-1">
              <label htmlFor="qr-merchant" className="font-label text-label-lg text-light-on-surface">
                Merchant (DuitNow QR)
              </label>
              <input
                id="qr-merchant"
                type="text"
                value={merchant}
                onChange={(e) => setMerchant(e.target.value)}
                className="w-full px-3.5 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant/60 text-body-md text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label htmlFor="qr-amount" className="font-label text-label-lg text-light-on-surface">
                  Amount (RM)
                </label>
                <input
                  id="qr-amount"
                  type="number"
                  step="0.01"
                  min="0.10"
                  value={amountStr}
                  onChange={(e) => setAmountStr(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant/60 text-body-md font-mono text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="qr-pocket" className="font-label text-label-lg text-light-on-surface">
                  Source Pocket
                </label>
                <select
                  id="qr-pocket"
                  value={pocketName}
                  onChange={(e) => setPocketName(e.target.value)}
                  className="w-full px-3 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant/60 text-body-md text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
                >
                  {spendablePockets.map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.shortName} ({formatRM(p.balance)})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {error && (
              <p className="font-body text-body-md text-light-error" role="alert">
                {error}
              </p>
            )}

            <footer className="flex justify-end gap-2 pt-3 border-t border-light-outline-variant/40">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container font-label text-label-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-full bg-light-secondary text-light-on-secondary hover:opacity-95 font-label text-label-lg cursor-pointer"
              >
                Pay &amp; Trace
              </button>
            </footer>
          </form>
        )}
      </div>
    </div>
  );
};

/* 4. Manage Open Finance Consents Modal */
interface ManageConsentsModalProps {
  open: boolean;
  consents: ConsentItem[];
  onClose: () => void;
  onToggleConsent: (id: string) => void;
}

export const ManageConsentsModal: React.FC<ManageConsentsModalProps> = ({
  open,
  consents,
  onClose,
  onToggleConsent,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-light-scrim/40 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="consents-modal-title"
    >
      <div className="w-full max-w-lg rounded-md bg-light-surface-container-lowest/95 backdrop-blur-2xl border border-light-outline-variant/60 p-gutter-lg shadow-xl text-light-on-surface">
        <header className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h2 id="consents-modal-title" className="font-title text-title-md text-light-on-surface">
              BNM Open Finance Consents
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Read-only ledger aggregation · Revoke or pause anytime
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="w-9 h-9 rounded-full bg-light-surface-container-low flex items-center justify-center hover:bg-light-surface-container cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md">close</span>
          </button>
        </header>

        <div className="flex flex-col gap-3">
          {consents.map((consent) => {
            const isActive = consent.status === 'Active';
            return (
              <div
                key={consent.id}
                className="p-3.5 rounded-md bg-light-surface-container-low border border-light-outline-variant/40 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-label text-label-lg text-light-on-surface">
                      {consent.provider}
                    </p>
                    <span
                      className={`font-label text-label-sm px-2 py-0.5 rounded-full ${
                        isActive
                          ? 'bg-light-secondary-container text-light-on-secondary-container'
                          : 'bg-light-surface-container-high text-light-on-surface-variant'
                      }`}
                    >
                      {consent.status}
                    </span>
                  </div>
                  <p className="font-body text-label-sm text-light-on-surface-variant mt-0.5">
                    {consent.scope}
                  </p>
                  <p className="font-mono text-mono-md text-light-on-surface mt-1 tabular-nums">
                    {formatRM(consent.balance)} · {consent.expires}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleConsent(consent.id)}
                  className={`px-3.5 py-1.5 rounded-full font-label text-label-sm shrink-0 cursor-pointer transition-colors ${
                    isActive
                      ? 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container'
                      : 'bg-light-secondary text-light-on-secondary'
                  }`}
                >
                  {isActive ? 'Pause' : 'Reconnect'}
                </button>
              </div>
            );
          })}
        </div>

        <footer className="flex justify-end mt-6 pt-4 border-t border-light-outline-variant/40">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg cursor-pointer"
          >
            Done
          </button>
        </footer>
      </div>
    </div>
  );
};
