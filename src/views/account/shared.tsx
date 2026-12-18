'use client';

import { useAccount } from './AccountContext';
import { useState, type ReactNode } from 'react';
import { useStore, type Account, type Txn } from '../../store/useStore';
import { ADDONS, PLANS, addOnById, planById, type AddOn } from '../../data/catalog';
import { CYCLE_DAYS } from '../../store/seed';
import { round2, TAX_RATE, withTax } from '../../lib/pricing';
import { latency, randomId } from '../../lib/sim';
import { accountDate, money, shortDate } from '../../lib/format';
import { brandName } from '../../lib/cards';
import { Dialog } from '../../components/Dialog';
import { PlanCard } from '../../components/PlanCard';
import { CardFields, tokenize, useCardForm } from '../../components/CardFields';
import { Amount, Icon, Notice, Spinner, type IconName } from '../../components/ui';
import { PageTitle } from '../../components/PageTitle';

const DAY = 86400000;

export function cycleInfo(a: Account) {
  const start = new Date(a.cycleStart).getTime();
  const renew = new Date(start + CYCLE_DAYS * DAY);
  const elapsed = Math.min(CYCLE_DAYS, Math.max(0, Math.floor((Date.now() - start) / DAY)));
  return { renew, renewLabel: shortDate(renew.toISOString()), elapsed, left: CYCLE_DAYS - elapsed };
}

export const cardLabel = (a: Account) => `${brandName[a.card.brand]} •••• ${a.card.last4}`;

export function txn(description: string, amount: number, method: string, prefix = 'TX-'): Txn {
  return { id: randomId(prefix, 8), date: new Date().toISOString(), description, amount: round2(amount), method };
}

export interface AddOnUsage {
  ownedId: string;
  addOn: AddOn;
  used: number;
  total: number;
  blocked: string | null;
}

/** Usage per owned add-on. Data beyond the plan spills into data top-ups. */
export function addOnUsage(a: Account): AddOnUsage[] {
  const plan = planById(a.planId)!;
  let dataOverflow = plan.dataGb === null ? 0 : Math.max(0, a.usage.dataGb - plan.dataGb);
  let hotspotOverflow = Math.max(0, a.usage.hotspotGb - plan.hotspotGb);
  const suspended = a.status === 'suspended';
  return a.addOns.map((o) => {
    const addOn = addOnById(o.addOnId)!;
    let used = o.used;
    if (addOn.kind === 'data') {
      used = Math.min(addOn.amount, dataOverflow);
      dataOverflow -= used;
    }
    if (addOn.kind === 'hotspot') {
      used = Math.min(addOn.amount, hotspotOverflow);
      hotspotOverflow -= used;
    }
    let blocked: string | null = null;
    if (suspended) blocked = 'Service is suspended, so add-ons are paused.';
    else if (addOn.kind === 'roam') blocked = 'Only works abroad. It starts the first time you connect outside the US.';
    else if (addOn.kind === 'data' && plan.dataGb === null) blocked = 'Not needed: your plan now has unlimited data.';
    return { ownedId: o.id, addOn, used: Math.round(used * 10) / 10, total: addOn.amount, blocked };
  });
}

export function dataAllowance(a: Account) {
  const plan = planById(a.planId)!;
  if (plan.dataGb === null) return null;
  const extra = a.addOns.reduce((s, o) => s + (addOnById(o.addOnId)?.kind === 'data' ? addOnById(o.addOnId)!.amount : 0), 0);
  return plan.dataGb + extra;
}

export function upcomingBill(a: Account) {
  const plan = planById(a.pendingPlanId ?? a.planId)!;
  const lines: { label: string; amount: number }[] = [];
  if (plan.trialDays) lines.push({ label: 'Free trial ends: pick a plan to keep your line', amount: 0 });
  else lines.push({ label: `${plan.name} plan${a.pendingPlanId ? ' (new)' : ''}`, amount: plan.price });
  if (a.protection) lines.push({ label: 'Nimbus Care', amount: 9 });
  if (a.device.monthly > 0) lines.push({ label: `${a.device.name} financing`, amount: a.device.monthly });
  for (const o of a.orders) if (o.stage < 3 && o.financing && o.monthlyDevice > 0) lines.push({ label: 'New phone financing', amount: o.monthlyDevice });
  const loyal = a.promos.find((p) => p.code === 'LOYAL5' && (p.remaining ?? 0) > 0);
  if (loyal) lines.push({ label: 'Promo LOYAL5', amount: -5 });
  const subtotal = round2(Math.max(0, lines.reduce((s, l) => s + l.amount, 0)));
  const tax = round2(subtotal * TAX_RATE);
  const total = round2(subtotal + tax);
  const fromBalance = round2(Math.min(a.balance, total));
  return { lines, subtotal, tax, total, fromBalance, due: round2(total - fromBalance), ...cycleInfo(a) };
}

/** Suggests a better-fitting plan from this cycle's pace of data use. */
export function savingsTip(a: Account) {
  const plan = planById(a.planId)!;
  const { elapsed } = cycleInfo(a);
  const projected = elapsed > 0 ? (a.usage.dataGb / elapsed) * CYCLE_DAYS : a.usage.dataGb;
  const paid = PLANS.filter((p) => !p.trialDays);
  if (plan.trialDays) {
    const fit = paid.find((p) => p.dataGb === null || p.dataGb >= projected * 1.1) ?? paid[paid.length - 1];
    return { plan: fit, kind: 'trial' as const, projected, text: `Your free trial ends soon. At your pace (about ${projected.toFixed(1)} GB a month), ${fit.name} fits best.` };
  }
  const cheaper = paid.filter((p) => p.price < plan.price && (p.dataGb === null || p.dataGb >= projected * 1.15)).sort((x, y) => x.price - y.price)[0];
  if (cheaper) return { plan: cheaper, kind: 'save' as const, projected, text: `You are on pace for about ${projected.toFixed(0)} GB this month. ${cheaper.name} covers that and saves you ${money(plan.price - cheaper.price)} a month.` };
  const top = dataAllowance(a);
  const bigger = paid.find((p) => p.price > plan.price);
  const topUpSpend = a.addOns.filter((o) => addOnById(o.addOnId)?.kind === 'data').reduce((s, o) => s + addOnById(o.addOnId)!.price, 0);
  if (bigger && top !== null && projected > top * 0.9)
    return {
      plan: bigger,
      kind: 'upgrade' as const,
      projected,
      text: `You are on pace to run out of data${topUpSpend ? ` and spent ${money(topUpSpend)} on top-ups` : ''}. ${bigger.name} has ${bigger.dataGb ?? 'unlimited'}${bigger.dataGb ? ' GB' : ''} for ${money(bigger.price - plan.price)} more a month.`,
    };
  return null;
}

/* ---------- UI pieces ---------- */

export function SectionHeader({ title, intro, action }: { title: string; intro?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <PageTitle docTitle={title} className="sm:!text-[36px]">{title}</PageTitle>
        {intro && <p className="mt-1 max-w-[34rem] text-muted">{intro}</p>}
      </div>
      {action}
    </div>
  );
}

export function Pagination({ page, pages, total, perPage, onPage, label }: { page: number; pages: number; total: number; perPage: number; onPage: (p: number) => void; label: string }) {
  if (total === 0) return null;
  const from = (page - 1) * perPage + 1;
  const to = Math.min(total, page * perPage);
  return (
    <nav aria-label={label} className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
      <p className="num text-muted" aria-live="polite">
        Showing {from}–{to} of {total}
      </p>
      <div className="flex flex-wrap items-center gap-1">
        <span className="sr-only">
          Page {page} of {pages}
        </span>
        <button type="button" className="btn h-11 w-11 px-0 text-muted hover:bg-raised hover:text-ink" onClick={() => onPage(page - 1)} disabled={page <= 1} aria-label="Previous page">
          <Icon name="arrowLeft" className="h-4 w-4" />
        </button>
        {Array.from({ length: pages }, (_, i) => i + 1)
          .filter((p) => Math.abs(p - page) <= 1 || (page <= 2 && p <= 3) || (page >= pages - 1 && p >= pages - 2))
          .map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPage(p)}
            aria-current={p === page ? 'page' : undefined}
            aria-label={`Page ${p}`}
            className={`num h-11 min-w-[44px] rounded-pill text-sm font-semibold transition-colors duration-fast ${p === page ? 'bg-brand text-on-brand' : 'text-muted hover:bg-raised hover:text-ink'}`}
          >
            {p}
          </button>
        ))}
        <button type="button" className="btn h-11 w-11 px-0 text-muted hover:bg-raised hover:text-ink" onClick={() => onPage(page + 1)} disabled={page >= pages} aria-label="Next page">
          <Icon name="arrowRight" className="h-4 w-4" />
        </button>
      </div>
    </nav>
  );
}

export function usePaged<T>(items: T[], perPage: number) {
  const [page, setPage] = useState(1);
  const pages = Math.max(1, Math.ceil(items.length / perPage));
  const safe = Math.min(page, pages);
  return { rows: items.slice((safe - 1) * perPage, safe * perPage), page: safe, pages, setPage, total: items.length, perPage };
}

export function useFlash() {
  const [msg, setMsg] = useState('');
  const flash = (m: string) => {
    setMsg(m);
    window.setTimeout(() => setMsg((cur) => (cur === m ? '' : cur)), 4500);
  };
  const node = (
    <div role="status" aria-live="polite">
      {msg && (
        <div className="mb-4">
          <Notice tone="ok">{msg}</Notice>
        </div>
      )}
    </div>
  );
  return { flash, node };
}

export function StatusBanner({ account, onPay, busy }: { account: Account; onPay: () => void; busy: boolean }) {
  const plan = planById(account.planId)!;
  const bill = upcomingBill(account);
  const tone = account.status === 'active' ? 'ok' : account.status === 'payment_due' ? 'warm' : 'bad';
  const label = { active: 'Active', payment_due: 'Payment due', suspended: 'Suspended' }[account.status];
  const toneCls = { ok: 'bg-success-soft text-success', warm: 'bg-warning-soft text-warning', bad: 'bg-danger-soft text-danger' }[tone];
  const facts = [
    { k: plan.trialDays ? 'Trial ends' : 'Renews', v: accountDate(bill.renew, { month: 'short', day: 'numeric' }), sub: `in ${bill.left} days` },
    { k: 'Data', v: plan.dataGb ? `${plan.dataGb} GB` : 'Unlimited', sub: `${plan.hotspotGb ? `${plan.hotspotGb} GB hotspot` : 'No hotspot'}` },
    { k: 'Network', v: plan.network, sub: plan.speed },
  ];
  return (
    <section aria-labelledby="plan-banner" className="panel overflow-hidden p-0">
      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 id="plan-banner" className="text-h2">
              {plan.name} plan
            </h2>
            <span className={`badge font-semibold ${toneCls}`}>{label}</span>
          </div>
          <p className="mt-1 text-sm text-muted">{plan.tagline}</p>
        </div>
        <div className="sm:text-right">
          {plan.trialDays ? (
            <p className="font-display text-[22px] font-bold leading-7">Free</p>
          ) : (
            <Amount value={plan.price} per="/mo" size="sm" />
          )}
          {account.pendingPlanId && <p className="text-caption text-muted">Switching to {planById(account.pendingPlanId)?.name} on {bill.renewLabel}</p>}
        </div>
      </div>
      <dl className="grid grid-cols-3 divide-x divide-line border-t border-line">
        {facts.map((f) => (
          <div key={f.k} className="min-w-0 px-3 py-3.5 xs:px-4 sm:px-6">
            <dt className="text-caption text-muted">{f.k}</dt>
            <dd className="num mt-0.5 font-semibold">{f.v}</dd>
            <dd className="num text-caption text-subtle">{f.sub}</dd>
          </div>
        ))}
      </dl>
      {account.status !== 'active' && (
        <div className={`flex flex-col gap-3 border-t border-line p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6 ${tone === 'warm' ? 'bg-warning-soft' : 'bg-danger-soft'}`}>
          <p className="flex items-start gap-2.5 text-sm">
            <Icon name="alert" className={`mt-0.5 h-4 w-4 shrink-0 ${tone === 'warm' ? 'text-warning' : 'text-danger'}`} />
            {account.status === 'payment_due' ? (
              <span>
                <span className="font-semibold">Your {money(bill.due)} renewal is due.</span> Pay now so your service doesn't pause.
              </span>
            ) : (
              <span>
                <span className="font-semibold">Service is paused because a payment failed.</span> Pay {money(bill.due)} to turn it back on right away.
              </span>
            )}
          </p>
          <button type="button" className="btn-primary shrink-0" onClick={onPay} disabled={busy}>
            {busy && <Spinner />}
            Pay {money(bill.due)} now
          </button>
        </div>
      )}
    </section>
  );
}

/** Pay the upcoming bill now and bring the account back to active. */
export function usePayNow() {
  const updateAccount = useStore((s) => s.updateAccount);
  const [busy, setBusy] = useState(false);
  const pay = async (onDone?: (m: string) => void) => {
    setBusy(true);
    await latency(700, 1200);
    updateAccount((a) => {
      const bill = upcomingBill(a);
      const t = [...a.transactions];
      if (bill.fromBalance > 0) t.push(txn('Bill payment from balance', bill.fromBalance, 'Balance'));
      if (bill.due > 0) t.push(txn('Bill payment', bill.due, cardLabel(a)));
      return { ...a, status: 'active', balance: round2(a.balance - bill.fromBalance), transactions: t };
    });
    setBusy(false);
    onDone?.('Payment received. Your line is active.');
  };
  return { pay, busy };
}

export function PlanDialog({ open, onClose, initial, onDone }: { open: boolean; onClose: () => void; initial?: string; onDone: (m: string) => void }) {
  const account = useAccount();
  const updateAccount = useStore((s) => s.updateAccount);
  const [choice, setChoice] = useState(initial ?? account.planId);
  const [busy, setBusy] = useState(false);
  const [lastInitial, setLastInitial] = useState(initial);
  if (initial !== lastInitial) {
    setLastInitial(initial);
    setChoice(initial ?? account.planId);
  }
  const current = planById(account.planId)!;
  const next = planById(choice)!;
  const { renewLabel, left } = cycleInfo(account);
  const upgrade = next.price > current.price;
  const prorated = round2(((next.price - current.price) * left) / CYCLE_DAYS);

  const confirm = async () => {
    setBusy(true);
    await latency();
    if (upgrade) {
      updateAccount((a) => ({ ...a, planId: choice, pendingPlanId: null, transactions: [...a.transactions, txn(`Change to ${next.name} (prorated)`, withTax(prorated), cardLabel(a), 'CH-')] }));
      onDone(`You're on ${next.name} now. Charged ${money(withTax(prorated))} for the rest of this cycle.`);
    } else {
      updateAccount((a) => ({ ...a, pendingPlanId: choice }));
      onDone(`${next.name} starts on ${renewLabel}.`);
    }
    setBusy(false);
    onClose();
  };

  return (
    <Dialog
      open={open}
      wide
      onClose={() => !busy && onClose()}
      title="Change plan"
      footer={
        <>
          <button type="button" className="btn-ghost" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="button" className="btn-primary" onClick={confirm} disabled={busy || choice === account.planId}>
            {busy && <Spinner />}
            {choice === account.planId ? 'Choose a new plan' : upgrade ? `Switch now for ${money(withTax(prorated))}` : `Switch on ${renewLabel}`}
          </button>
        </>
      }
    >
      <fieldset>
        <legend className="sr-only">Plans</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {PLANS.filter((p) => !p.trialDays || p.id === account.planId).map((p) => (
            <PlanCard key={p.id} name="change-plan" plan={p} checked={choice === p.id} current={p.id === account.planId} onSelect={() => setChoice(p.id)} />
          ))}
        </div>
      </fieldset>
      {choice !== account.planId && (
        <div className="mt-4" role="status">
          <Notice tone="info">
            {upgrade
              ? `Upgrades start now. You pay the difference for the ${left} days left in this cycle, then ${money(next.price)}/mo.`
              : `Downgrades start at your next renewal so you keep what you paid for. From then on, ${money(next.price)}/mo.`}
          </Notice>
        </div>
      )}
    </Dialog>
  );
}

export function ManageCardDialog({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone: (m: string) => void }) {
  const account = useAccount();
  const updateAccount = useStore((s) => s.updateAccount);
  const form = useCardForm();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const save = async () => {
    setError(null);
    if (!form.validate()) return;
    setBusy(true);
    const r = await tokenize(form.values);
    setBusy(false);
    if (!r.ok) {
      setError(r.error);
      return;
    }
    updateAccount((a) => ({ ...a, card: r.payment }));
    onDone(`Card updated to ${brandName[r.payment.brand]} •••• ${r.payment.last4}.`);
    onClose();
  };
  return (
    <Dialog
      open={open}
      onClose={() => !busy && onClose()}
      title="Manage card"
      footer={
        <>
          <button type="button" className="btn-ghost" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="button" className="btn-primary" onClick={save} disabled={busy}>
            {busy && <Spinner />}
            Save card
          </button>
        </>
      }
    >
      <p className="mb-4 text-sm text-muted">
        Current card: <span className="text-ink">{cardLabel(account)}</span>, expires {account.card.expiry.replace(/\s/g, '')}. Test cards only.
      </p>
      <CardFields form={form} />
      {error && (
        <div className="mt-4">
          <Notice tone="bad" role="alert">
            {error}
          </Notice>
        </div>
      )}
    </Dialog>
  );
}

export const ADDON_ICON: Record<AddOn['kind'], IconName> = { data: 'data', intl: 'globe', roam: 'plane', hotspot: 'hotspot' };
export { ADDONS };
