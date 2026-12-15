import { useState, type ReactNode } from 'react';
import { useStore, type Account, type Txn } from '../../store/useStore';
import { ADDONS, PLANS, addOnById, planById, type AddOn } from '../../data/catalog';
import { CYCLE_DAYS } from '../../store/seed';
import { round2, TAX_RATE, withTax } from '../../lib/pricing';
import { latency, randomId } from '../../lib/sim';
import { money, shortDate } from '../../lib/format';
import { brandName } from '../../lib/cards';
import { Dialog } from '../../components/Dialog';
import { PlanCard } from '../../components/PlanCard';
import { CardFields, tokenize, useCardForm } from '../../components/CardFields';
import { Icon, Notice, Spinner } from '../../components/ui';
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
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <PageTitle docTitle={title}>{title}</PageTitle>
        {intro && <p className="mt-1 max-w-2xl text-muted">{intro}</p>}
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
      <p className="text-muted" aria-live="polite">
        Showing {from}–{to} of {total}
      </p>
      <div className="flex flex-wrap items-center gap-1">
        <span className="sr-only">
          Page {page} of {pages}
        </span>
        <button type="button" className="btn-ghost min-h-[38px] px-3 py-1" onClick={() => onPage(page - 1)} disabled={page <= 1} aria-label="Previous page">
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
            className={`min-h-[38px] min-w-[38px] rounded-lg text-sm font-semibold ${p === page ? 'bg-accent text-bg' : 'text-muted hover:bg-raised hover:text-ink'}`}
          >
            {p}
          </button>
        ))}
        <button type="button" className="btn-ghost min-h-[38px] px-3 py-1" onClick={() => onPage(page + 1)} disabled={page >= pages} aria-label="Next page">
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
  const toneCls = { ok: 'bg-ok/15 text-ok', warm: 'bg-warm/15 text-warm', bad: 'bg-bad/15 text-bad' }[tone];
  return (
    <section aria-labelledby="plan-banner" className="panel relative overflow-hidden p-5 sm:p-6">
      <div aria-hidden="true" className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-accent/10 blur-2xl" />
      <div className="relative flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 id="plan-banner" className="text-xl font-extrabold">
              {plan.name} plan
            </h2>
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide ${toneCls}`}>{label}</span>
          </div>
          <p className="mt-1 text-sm text-muted">
            {plan.trialDays ? `Free trial · ends ${bill.renewLabel}` : `${money(plan.price)}/mo · renews ${bill.renewLabel} (${bill.left} days)`} · {plan.dataGb ? `${plan.dataGb} GB` : 'Unlimited'} ·{' '}
            {plan.speed}
          </p>
          {account.status === 'payment_due' && <p className="mt-2 text-sm">Your renewal of {money(bill.due)} is due. Pay now to avoid a pause in service.</p>}
          {account.status === 'suspended' && <p className="mt-2 text-sm">Service is paused because a payment failed. Pay {money(bill.due)} to restore it right away.</p>}
        </div>
        {account.status !== 'active' && (
          <button type="button" className="btn-primary shrink-0" onClick={onPay} disabled={busy}>
            {busy && <Spinner />}
            Pay {money(bill.due)} now
          </button>
        )}
      </div>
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
  const account = useStore((s) => s.account)!;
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
      onDone(`You are on ${next.name} now. Charged ${money(withTax(prorated))} for the rest of this cycle.`);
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
  const account = useStore((s) => s.account)!;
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

export const ADDON_ICON: Record<AddOn['kind'], 'bolt' | 'globe' | 'swap'> = { data: 'bolt', intl: 'globe', roam: 'globe', hotspot: 'swap' };
export { ADDONS };
