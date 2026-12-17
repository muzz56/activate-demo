'use client';

import { useAccount } from './AccountContext';
import { useState } from 'react';
import { useStore } from '../../store/useStore';
import { Dialog } from '../../components/Dialog';
import { Amount, Icon, Spinner, Toggle } from '../../components/ui';
import { planById } from '../../data/catalog';
import { money, shortDate } from '../../lib/format';
import { round2, withTax } from '../../lib/pricing';
import { latency } from '../../lib/sim';
import { ManageCardDialog, Pagination, PlanDialog, SectionHeader, StatusBanner, cardLabel, txn, upcomingBill, useFlash, usePaged, usePayNow } from './shared';

export function BillingPage() {
  const account = useAccount();
  const updateAccount = useStore((s) => s.updateAccount);
  const { flash, node } = useFlash();
  const { pay, busy: paying } = usePayNow();
  const [cardOpen, setCardOpen] = useState(false);
  const [fundsOpen, setFundsOpen] = useState(false);
  const [planOpen, setPlanOpen] = useState(false);
  const [autopayBusy, setAutopayBusy] = useState(false);
  const bill = upcomingBill(account);
  const pending = planById(account.pendingPlanId);
  const history = [...account.transactions].reverse();
  const paged = usePaged(history, 6);

  const toggleAutopay = async (next: boolean) => {
    setAutopayBusy(true);
    await latency(400, 800);
    updateAccount((a) => ({ ...a, autopay: next }));
    setAutopayBusy(false);
    flash(next ? 'Auto-pay is on.' : "Auto-pay is off. We'll remind you before renewal.");
  };

  return (
    <div className="space-y-6">
      <SectionHeader title="Billing and payments" intro="Your balance, next bill, auto-pay and every payment so far." />
      {node}
      {account.status !== 'active' && <StatusBanner account={account} onPay={() => pay(flash)} busy={paying} />}

      <div className="grid gap-6 md:grid-cols-2">
        <section aria-labelledby="b-funds" className="panel p-5 sm:p-6">
          <h2 id="b-funds" className="text-h3">
            Available funds
          </h2>
          <p className="mt-2"><Amount value={account.balance} size="lg" /></p>
          <p className="text-sm text-muted">Applied to your bill before your card is charged.</p>
          <button type="button" className="btn-primary mt-4" onClick={() => setFundsOpen(true)}>
            <Icon name="plus" className="h-4 w-4" />
            Add funds
          </button>
        </section>

        <section aria-labelledby="b-bill" className="panel p-5 sm:p-6">
          <h2 id="b-bill" className="text-h3">
            Upcoming bill
          </h2>
          <p className="text-sm text-muted">Due {bill.renewLabel}</p>
          <dl className="mt-3 space-y-1.5 text-sm">
            {bill.lines.map((l) => (
              <div key={l.label} className="flex justify-between gap-3">
                <dt className={l.amount < 0 ? 'text-success' : ''}>{l.label}</dt>
                <dd className={`num ${l.amount < 0 ? 'text-success' : ''}`}>{l.amount < 0 ? `−${money(-l.amount)}` : money(l.amount)}</dd>
              </div>
            ))}
            <div className="flex justify-between text-muted">
              <dt>Tax (7%)</dt>
              <dd className="num">{money(bill.tax)}</dd>
            </div>
            {bill.fromBalance > 0 && (
              <div className="flex justify-between text-success">
                <dt>From your balance</dt>
                <dd className="num">−{money(bill.fromBalance)}</dd>
              </div>
            )}
            <div className="flex items-end justify-between border-t border-line pt-3">
              <dt className="pb-1 font-semibold">Amount due</dt>
              <dd>
                <Amount value={bill.due} size="sm" />
              </dd>
            </div>
          </dl>
          {pending && <p className="mt-2 text-caption text-muted">Switching to {pending.name} at renewal.</p>}
          <button type="button" className="btn-secondary mt-4" onClick={() => setPlanOpen(true)}>
            Change plan
          </button>
        </section>
      </div>

      <section aria-labelledby="b-auto" className="panel p-5 sm:p-6">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="max-w-md">
            <h2 id="b-auto" className="text-h3">
              Auto-pay
            </h2>
            <p className="mt-1 text-sm text-muted">Never worry about future payments. We renew your plan on time with your card on file, after using any available funds.</p>
          </div>
          <div className="w-full max-w-sm space-y-4">
            <Toggle
              checked={account.autopay}
              disabled={autopayBusy}
              onChange={toggleAutopay}
              label="Auto-pay"
              description={account.autopay ? `Next: ${money(bill.due)} on ${bill.renewLabel}` : 'Off: pay manually before renewal'}
            />
            <div className="flex items-center justify-between gap-3 rounded-md bg-raised py-2 pl-3 pr-2">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-12 items-center justify-center rounded-xs border border-line-strong bg-surface text-muted">
                  <Icon name="card" className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold">{cardLabel(account)}</p>
                  <p className="num text-caption text-muted">Expires {account.card.expiry.replace(/\s/g, '')}</p>
                </div>
              </div>
              <button type="button" className="btn-quiet" onClick={() => setCardOpen(true)}>
                Manage card
              </button>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="b-hist" className="panel p-5 sm:p-6">
        <h2 id="b-hist" className="text-h3">
          Payment history
        </h2>
        <div className="mt-3 overflow-x-auto rounded-xs focus-visible:shadow-focus focus-visible:outline-none" tabIndex={0} role="region" aria-labelledby="b-hist">
          <table className="w-full min-w-[520px] text-left text-sm">
            <caption className="sr-only">Payments and credits, newest first</caption>
            <thead className="text-caption text-muted">
              <tr className="border-b border-line">
                <th scope="col" className="py-2 pr-3 font-semibold">Date</th>
                <th scope="col" className="py-2 pr-3 font-semibold">Description</th>
                <th scope="col" className="py-2 pr-3 font-semibold">Paid with</th>
                <th scope="col" className="py-2 text-right font-semibold">Amount</th>
              </tr>
            </thead>
            <tbody>
              {paged.rows.map((t) => (
                <tr key={t.id} className="border-b border-line last:border-0">
                  <td className="whitespace-nowrap py-3 pr-3 text-muted">{shortDate(t.date)}</td>
                  <td className="py-3 pr-3">
                    <span className="font-medium">{t.description}</span>
                    <span className="block num text-caption text-subtle">{t.id}</span>
                  </td>
                  <td className="py-3 pr-3 text-muted">{t.method}</td>
                  <td className={`py-3 text-right num font-medium ${t.amount < 0 ? 'text-success' : ''}`}>{t.amount < 0 ? `+${money(-t.amount)}` : money(t.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination label="Payment history pages" page={paged.page} pages={paged.pages} total={paged.total} perPage={paged.perPage} onPage={paged.setPage} />
      </section>

      <ManageCardDialog open={cardOpen} onClose={() => setCardOpen(false)} onDone={flash} />
      <PlanDialog open={planOpen} onClose={() => setPlanOpen(false)} onDone={flash} />
      <AddFundsDialog open={fundsOpen} onClose={() => setFundsOpen(false)} onDone={flash} />
    </div>
  );
}

function AddFundsDialog({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone: (m: string) => void }) {
  const account = useAccount();
  const updateAccount = useStore((s) => s.updateAccount);
  const [amount, setAmount] = useState(25);
  const [busy, setBusy] = useState(false);
  const add = async () => {
    setBusy(true);
    await latency(700, 1200);
    updateAccount((a) => ({ ...a, balance: round2(a.balance + amount), transactions: [...a.transactions, txn('Added funds', amount, cardLabel(a), 'FD-')] }));
    setBusy(false);
    onDone(`${money(amount)} added to your balance.`);
    onClose();
  };
  return (
    <Dialog
      open={open}
      onClose={() => !busy && onClose()}
      title="Add funds"
      footer={
        <>
          <button type="button" className="btn-ghost" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="button" className="btn-primary" onClick={add} disabled={busy}>
            {busy && <Spinner />}
            Add {money(amount)}
          </button>
        </>
      }
    >
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">Amount</legend>
        <div className="grid grid-cols-3 gap-2">
          {[10, 25, 50].map((v) => (
            <label key={v} className="choice items-center px-3 py-3">
              <input type="radio" name="funds" className="sr-only" checked={amount === v} onChange={() => setAmount(v)} />
              <span className="num text-lg font-semibold">{money(v).replace('.00', '')}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <p className="mt-4 text-sm text-muted">
        Charged to {cardLabel(account)} (test card). Funds have no tax; tax applies when they are spent. Example: a {money(35)} renewal costs {money(withTax(35))}.
      </p>
    </Dialog>
  );
}
