import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useStore, type Account } from '../store/useStore';
import { PageTitle } from '../components/PageTitle';
import { Gauge } from '../components/Gauge';
import { Dialog } from '../components/Dialog';
import { PlanCard } from '../components/PlanCard';
import { Icon, LiveRegion, Notice, Spinner, Toggle } from '../components/ui';
import { ADDONS, PLANS, planById, type AddOn } from '../data/catalog';
import { brandName } from '../lib/cards';
import { formatPhone, money, shortDate } from '../lib/format';
import { latency, randomId } from '../lib/sim';
import { TAX_RATE } from '../lib/pricing';

const CYCLE_DAYS = 30;
const withTax = (n: number) => Math.round(n * (1 + TAX_RATE) * 100) / 100;

function cycleInfo(a: Account) {
  const start = new Date(a.cycleStart);
  const renew = new Date(start.getTime() + CYCLE_DAYS * 86400000);
  const elapsed = Math.min(CYCLE_DAYS, Math.max(0, Math.floor((Date.now() - start.getTime()) / 86400000)));
  return { renew, elapsed, left: CYCLE_DAYS - elapsed };
}

export function Dashboard() {
  const account = useStore((s) => s.account);
  const payment = useStore((s) => s.payment);
  const updateAccount = useStore((s) => s.updateAccount);
  const [toast, setToast] = useState('');
  const [autopayBusy, setAutopayBusy] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [planOpen, setPlanOpen] = useState(false);
  const [addOn, setAddOn] = useState<AddOn | null>(null);

  if (!account || !payment) return <Navigate to="/" replace />;

  const plan = planById(account.planId)!;
  const pending = planById(account.pendingPlanId);
  const { renew, elapsed, left } = cycleInfo(account);
  const extraGb = account.addOns.reduce((sum, o) => sum + (ADDONS.find((a) => a.id === o.addOnId)?.dataGb ?? 0), 0);
  const intlMax = account.addOns.reduce((sum, o) => sum + (ADDONS.find((a) => a.id === o.addOnId)?.intlMinutes ?? 0), 0);
  const dataMax = plan.dataGb === null ? null : plan.dataGb + extraGb;
  const firstName = account.holderName.split(' ')[0];

  const flash = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((t) => (t === msg ? '' : t)), 4000);
  };

  const toggleAutopay = async (next: boolean) => {
    setAutopayBusy(true);
    await latency(400, 800);
    updateAccount((a) => ({ ...a, autopay: next }));
    setAutopayBusy(false);
    flash(next ? 'Auto-pay is on.' : 'Auto-pay is off. We will remind you before renewal.');
  };

  const refreshUsage = async () => {
    setRefreshing(true);
    await latency(600, 1000);
    updateAccount((a) => ({
      ...a,
      usage: {
        dataGb: Math.round((a.usage.dataGb + 0.3 + Math.random() * 1.6) * 10) / 10,
        minutes: a.usage.minutes + Math.floor(Math.random() * 25),
        texts: a.usage.texts + Math.floor(Math.random() * 40),
        intlMinutes: Math.min(intlMax, a.usage.intlMinutes + (intlMax ? Math.floor(Math.random() * 30) : 0)),
      },
    }));
    setRefreshing(false);
    flash('Usage updated.');
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">My account</p>
          <PageTitle docTitle="My account" className="mt-1">
            Hi {firstName}
          </PageTitle>
          <p className="mt-1 text-muted">
            <span className="font-mono text-ink">{formatPhone(account.number)}</span> · {plan.name} plan · renews {shortDate(renew.toISOString())}
          </p>
        </div>
        <button type="button" className="btn-ghost self-start sm:self-auto" onClick={refreshUsage} disabled={refreshing}>
          {refreshing ? <Spinner /> : <Icon name="refresh" className="h-4 w-4" />}
          {refreshing ? 'Refreshing…' : 'Refresh usage'}
        </button>
      </div>

      <div role="status" aria-live="polite" className="mt-4 min-h-0">
        {toast && <Notice tone="ok">{toast}</Notice>}
      </div>
      <LiveRegion message={refreshing ? 'Refreshing usage' : ''} />

      <section aria-labelledby="usage-title" className="panel mt-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="usage-title" className="text-lg font-bold">
            Usage this cycle
          </h2>
          <p className="text-sm text-muted">Demo data, simulated</p>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-8 xs:grid-cols-2 lg:grid-cols-3">
          {dataMax === null ? (
            <Gauge value={account.usage.dataGb} max={0} label="Data" center={`${account.usage.dataGb} GB`} centerSub="used" sub={`${account.usage.dataGb} GB used, unlimited`} />
          ) : (
            <Gauge
              value={account.usage.dataGb}
              max={dataMax}
              label="Data"
              centerSub="left"
              center={`${Math.max(0, Math.round((dataMax - account.usage.dataGb) * 10) / 10)} GB`}
              sub={`${account.usage.dataGb} of ${dataMax} GB used${extraGb ? ` (incl. ${extraGb} GB top-up)` : ''}`}
            />
          )}
          <Gauge value={elapsed} max={CYCLE_DAYS} tone="sky" label="Billing cycle" center={`${left} days`} centerSub="left"  sub={`Day ${elapsed} of ${CYCLE_DAYS}`} />
          <Gauge
            value={account.usage.intlMinutes}
            max={intlMax}
            tone="warm"
            label="World calling"
            centerSub={intlMax ? 'left' : 'none yet'}
            center={intlMax ? `${intlMax - account.usage.intlMinutes} min` : '0 min'}
            sub={intlMax ? `${account.usage.intlMinutes} of ${intlMax} min used` : 'Add World calling below'}
          />
        </div>
        <p className="mt-6 border-t border-line pt-4 text-sm text-muted">
          Talk <span className="font-semibold text-ink">{account.usage.minutes} min</span> · Text{' '}
          <span className="font-semibold text-ink">{account.usage.texts}</span> · both unlimited
        </p>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="plan-title" className="panel p-5 sm:p-6">
          <h2 id="plan-title" className="text-lg font-bold">
            Plan
          </h2>
          <div className="mt-3 flex items-baseline justify-between gap-3">
            <div>
              <p className="text-2xl font-extrabold">{plan.name}</p>
              <p className="text-sm text-muted">{plan.dataGb ? `${plan.dataGb} GB high-speed data` : 'Unlimited high-speed data'}</p>
            </div>
            <p className="font-mono text-lg">{money(plan.price)}/mo</p>
          </div>
          {pending && (
            <div className="mt-3">
              <Notice tone="info" title={`Switching to ${pending.name} on ${shortDate(renew.toISOString())}`}>
                You keep {plan.name} until then.{' '}
                <button type="button" className="font-semibold text-accent underline underline-offset-4" onClick={() => updateAccount((a) => ({ ...a, pendingPlanId: null }))}>
                  Cancel change
                </button>
              </Notice>
            </div>
          )}
          <button type="button" className="btn-ghost mt-4" onClick={() => setPlanOpen(true)}>
            Change plan
          </button>
        </section>

        <section aria-labelledby="pay-title" className="panel p-5 sm:p-6">
          <h2 id="pay-title" className="text-lg font-bold">
            Payments
          </h2>
          <div className="mt-3 flex items-center gap-3 rounded-xl border border-line bg-bg/40 p-3">
            <span className="flex h-10 w-14 items-center justify-center rounded-lg bg-raised font-mono text-[11px] font-bold uppercase">
              {payment.brand === 'mastercard' ? 'MC' : payment.brand}
            </span>
            <div className="min-w-0">
              <p className="font-semibold">
                {brandName[payment.brand]} •••• {payment.last4}
              </p>
              <p className="text-sm text-muted">Expires {payment.expiry.replace(/\s/g, '')} · test card</p>
            </div>
          </div>
          <div className="mt-5">
            <Toggle
              checked={account.autopay}
              disabled={autopayBusy}
              onChange={toggleAutopay}
              label="Auto-pay"
              description={account.autopay ? `Next charge ${money(withTax((pending ?? plan).price))} on ${shortDate(renew.toISOString())}` : 'Off: pay manually before renewal'}
            />
          </div>
        </section>
      </div>

      <section aria-labelledby="addons-title" className="mt-6">
        <h2 id="addons-title" className="text-lg font-bold">
          Add-ons
        </h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ADDONS.map((a) => {
            const owned = account.addOns.filter((o) => o.addOnId === a.id).length;
            return (
              <li key={a.id} className="panel flex flex-col p-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/15 text-accent">
                  <Icon name={a.dataGb ? 'bolt' : 'globe'} className="h-5 w-5" />
                </span>
                <h3 className="mt-3 font-bold">{a.name}</h3>
                <p className="mt-1 flex-1 text-sm text-muted">{a.description}</p>
                <div className="mt-4 flex items-center justify-between gap-2">
                  <span className="font-mono">{money(a.price)}</span>
                  <button type="button" className="btn-ghost min-h-[40px] px-3.5 py-1.5 text-sm" onClick={() => setAddOn(a)} aria-label={`Buy ${a.name} for ${money(a.price)}`}>
                    <Icon name="plus" className="h-4 w-4" />
                    Buy
                  </button>
                </div>
                {owned > 0 && <p className="mt-2 text-xs font-semibold text-ok">Added {owned > 1 ? `${owned} times` : ''} this cycle</p>}
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="history-title" className="panel mt-6 p-5 sm:p-6">
        <h2 id="history-title" className="text-lg font-bold">
          Billing history
        </h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[420px] text-left text-sm">
            <caption className="sr-only">Charges to your test card, newest first</caption>
            <thead className="text-muted">
              <tr className="border-b border-line">
                <th scope="col" className="py-2 pr-3 font-semibold">
                  Date
                </th>
                <th scope="col" className="py-2 pr-3 font-semibold">
                  Description
                </th>
                <th scope="col" className="py-2 pr-3 font-semibold">
                  Reference
                </th>
                <th scope="col" className="py-2 text-right font-semibold">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody>
              {[...account.charges].reverse().map((c) => (
                <tr key={c.id} className="border-b border-line/60 last:border-0">
                  <td className="py-2.5 pr-3 whitespace-nowrap">{shortDate(c.date)}</td>
                  <td className="py-2.5 pr-3">{c.description}</td>
                  <td className="py-2.5 pr-3 font-mono text-xs text-muted">{c.id}</td>
                  <td className="py-2.5 text-right font-mono">{money(c.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <PlanDialog open={planOpen} onClose={() => setPlanOpen(false)} account={account} onDone={flash} />
      <AddOnDialog addOn={addOn} onClose={() => setAddOn(null)} onDone={flash} />
    </div>
  );
}

function PlanDialog({ open, onClose, account, onDone }: { open: boolean; onClose: () => void; account: Account; onDone: (m: string) => void }) {
  const updateAccount = useStore((s) => s.updateAccount);
  const [choice, setChoice] = useState(account.planId);
  const [busy, setBusy] = useState(false);
  const current = planById(account.planId)!;
  const next = planById(choice)!;
  const { renew, left } = cycleInfo(account);
  const upgrade = next.price > current.price;
  const prorated = Math.round(((next.price - current.price) * left) / CYCLE_DAYS * 100) / 100;

  const confirm = async () => {
    setBusy(true);
    await latency();
    if (choice === account.planId) {
      updateAccount((a) => ({ ...a, pendingPlanId: null }));
    } else if (upgrade) {
      const id = randomId('CH-', 8);
      updateAccount((a) => ({
        ...a,
        planId: choice,
        pendingPlanId: null,
        charges: [...a.charges, { id, date: new Date().toISOString(), description: `Upgrade to ${next.name} (prorated)`, amount: withTax(prorated) }],
      }));
      onDone(`You are on ${next.name} now. Charged ${money(withTax(prorated))} for the rest of this cycle.`);
    } else {
      updateAccount((a) => ({ ...a, pendingPlanId: choice }));
      onDone(`${next.name} starts on ${shortDate(renew.toISOString())}.`);
    }
    setBusy(false);
    onClose();
  };

  return (
    <Dialog
      open={open}
      wide
      onClose={() => {
        if (!busy) {
          setChoice(account.planId);
          onClose();
        }
      }}
      title="Change plan"
      footer={
        <>
          <button type="button" className="btn-ghost" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="button" className="btn-primary" onClick={confirm} disabled={busy || choice === account.planId}>
            {busy && <Spinner />}
            {busy ? 'Updating…' : upgrade ? `Upgrade for ${money(withTax(prorated))} today` : choice === account.planId ? 'Choose a new plan' : `Switch on ${shortDate(renew.toISOString())}`}
          </button>
        </>
      }
    >
      <fieldset>
        <legend className="sr-only">Plans</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {PLANS.map((p) => (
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

function AddOnDialog({ addOn, onClose, onDone }: { addOn: AddOn | null; onClose: () => void; onDone: (m: string) => void }) {
  const payment = useStore((s) => s.payment);
  const updateAccount = useStore((s) => s.updateAccount);
  const [busy, setBusy] = useState(false);

  const buy = async () => {
    if (!addOn) return;
    setBusy(true);
    await latency(700, 1300);
    const id = randomId('AO-', 8);
    const now = new Date().toISOString();
    updateAccount((a) => ({
      ...a,
      addOns: [...a.addOns, { id, addOnId: addOn.id, purchasedAt: now }],
      charges: [...a.charges, { id, date: now, description: addOn.name, amount: withTax(addOn.price) }],
    }));
    setBusy(false);
    onDone(`${addOn.name} added.`);
    onClose();
  };

  return (
    <Dialog
      open={!!addOn}
      onClose={() => !busy && onClose()}
      title={addOn ? `Buy ${addOn.name}?` : ''}
      footer={
        <>
          <button type="button" className="btn-ghost" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="button" className="btn-primary" onClick={buy} disabled={busy}>
            {busy && <Spinner />}
            {busy ? 'Charging…' : `Pay ${money(withTax(addOn?.price ?? 0))}`}
          </button>
        </>
      }
    >
      {addOn && payment && (
        <div className="space-y-3">
          <p className="text-muted">{addOn.description}</p>
          <dl className="space-y-1.5 rounded-xl border border-line bg-bg/40 p-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Price</dt>
              <dd className="font-mono">{money(addOn.price)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Tax (7%)</dt>
              <dd className="font-mono">{money(withTax(addOn.price) - addOn.price)}</dd>
            </div>
            <div className="flex justify-between font-semibold">
              <dt>Total</dt>
              <dd className="font-mono">{money(withTax(addOn.price))}</dd>
            </div>
          </dl>
          <p className="text-sm text-muted">
            Charged to {brandName[payment.brand]} •••• {payment.last4} (test card).
          </p>
        </div>
      )}
    </Dialog>
  );
}
