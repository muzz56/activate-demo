import { useMemo, useState } from 'react';
import { Link, Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { useStore, type Address } from '../../store/useStore';
import { Stepper } from '../../components/Stepper';
import { PlanCard } from '../../components/PlanCard';
import { AddressForm, emptyAddress } from '../../components/AddressForm';
import { CardFields, tokenize, useCardForm } from '../../components/CardFields';
import { PhoneArt } from '../steps/DeviceStep';
import { Icon, LiveRegion, Notice, Spinner, Toggle } from '../../components/ui';
import {
  BRANDS,
  CONDITIONS,
  DEVICES,
  PLANS,
  PROTECTION,
  STORES,
  TRADE_IN_MODELS,
  deviceById,
  devicePrice,
  planById,
  storageLabel,
  tradeInCredit,
  type Condition,
} from '../../data/catalog';
import { FINANCE_MONTHS, TAX_RATE, round2 } from '../../lib/pricing';
import { latency, randomId } from '../../lib/sim';
import { money, shortDate } from '../../lib/format';
import { brandName } from '../../lib/cards';
import { SectionHeader, cardLabel, txn } from './shared';

const DAY = 86400000;

export function eligibility(joinedAt: string, forced: boolean) {
  const joined = new Date(joinedAt).getTime();
  const months = Math.floor((Date.now() - joined) / (30 * DAY));
  const eligibleOn = new Date(joined + 360 * DAY);
  return { months, eligible: forced || months >= 12, eligibleOn };
}

/** Totals for the upgrade draft. */
export function upgradeQuote(d: ReturnType<typeof useStore.getState>['upgrade'], currentPlanId: string) {
  const device = deviceById(d.deviceId);
  const price = device ? devicePrice(device, d.storageGb) : 0;
  const credit = d.tradeIn?.credit ?? 0;
  const afterCredit = Math.max(0, price - credit);
  const down = d.financing ? Math.min(d.downPayment, afterCredit) : afterCredit;
  const financed = d.financing ? afterCredit - down : 0;
  const monthlyDevice = round2(financed / FINANCE_MONTHS);
  const plan = planById(d.planId ?? currentPlanId)!;
  const planPrice = plan.trialDays ? 0 : plan.price;
  const monthlyTotal = round2(planPrice + monthlyDevice + (d.protection ? PROTECTION.price : 0));
  const tax = round2(down * TAX_RATE);
  return { device, price, credit, afterCredit, down, financed, monthlyDevice, plan, monthlyTotal, dueToday: round2(down + tax), tax };
}

function UpgradeStepper({ current }: { current: string }) {
  const d = useStore((s) => s.upgrade);
  const steps = [
    { id: 'phone', label: 'Phone', title: 'Choose a phone', done: !!d.deviceId, to: d.deviceId ? `/account/upgrade/phones/${d.deviceId}` : '/account/upgrade/phones' },
    { id: 'trade', label: 'Trade-in', title: 'Trade-in', done: d.tradeInDone, to: '/account/upgrade/trade-in' },
    { id: 'pay', label: 'Pay', title: 'How to pay', done: d.payDone, to: '/account/upgrade/pay' },
    { id: 'plan', label: 'Plan', title: 'Plan and protection', done: d.planDone, to: '/account/upgrade/plan' },
    { id: 'review', label: 'Review', title: 'Review and checkout', done: false, to: '/account/upgrade/review' },
  ];
  const items = steps.map((s, i) => ({ ...s, reachable: steps.slice(0, i).every((p) => p.done) }));
  return (
    <div className="mb-6">
      <Stepper items={items} current={current} label="Upgrade progress" />
    </div>
  );
}

export function UpgradeRoutes() {
  return (
    <Routes>
      <Route index element={<Eligibility />} />
      <Route path="phones" element={<Browse />} />
      <Route path="phones/:id" element={<PhoneDetail />} />
      <Route path="trade-in" element={<TradeIn />} />
      <Route path="pay" element={<HowToPay />} />
      <Route path="plan" element={<PlanChoice />} />
      <Route path="review" element={<Review />} />
      <Route path="*" element={<Navigate to="/account/upgrade" replace />} />
    </Routes>
  );
}

function Eligibility() {
  const account = useStore((s) => s.account)!;
  const forced = useStore((s) => s.dev.upgradeEligible);
  const { months, eligible, eligibleOn } = eligibility(account.joinedAt, forced);
  const openOrder = account.orders.find((o) => o.stage < 3);
  return (
    <div>
      <SectionHeader title="Upgrade your phone" intro="Check your eligibility, trade in your current phone and spread the cost at 0% APR." />
      <section aria-labelledby="el-title" className="panel p-5 sm:p-6">
        <h2 id="el-title" className="text-lg font-bold">
          Your eligibility
        </h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-line bg-bg/40 p-4">
            <dt className="text-sm text-muted">Current phone</dt>
            <dd className="mt-1 font-semibold">{account.device.name}</dd>
            {account.device.detail && <dd className="text-sm text-muted">{account.device.detail}</dd>}
          </div>
          <div className="rounded-xl border border-line bg-bg/40 p-4">
            <dt className="text-sm text-muted">Time with Nimbus</dt>
            <dd className="mt-1 font-semibold">
              {months} month{months === 1 ? '' : 's'}
            </dd>
            <dd className="text-sm text-muted">Since {shortDate(account.joinedAt)}</dd>
          </div>
          <div className="rounded-xl border border-line bg-bg/40 p-4">
            <dt className="text-sm text-muted">Phone balance owing</dt>
            <dd className="mt-1 font-semibold">{money(account.device.financingLeft)}</dd>
          </div>
        </dl>
        <div className="mt-5" role="status">
          {eligible ? (
            <Notice tone="ok" title="You are eligible for an upgrade">
              {forced && months < 12 ? 'Eligibility forced on from Demo controls. ' : ''}Get 0% APR financing over {FINANCE_MONTHS} months and an instant trade-in credit.
            </Notice>
          ) : (
            <Notice tone="warm" title={`Not yet eligible. Eligible on ${shortDate(eligibleOn.toISOString())}`}>
              Upgrades open after 12 months with Nimbus. To try this journey now, turn on "Force upgrade eligibility" in Demo controls.
            </Notice>
          )}
        </div>
        {openOrder && (
          <p className="mt-4 text-sm">
            You have a phone order in progress.{' '}
            <Link to={`/account/orders/${openOrder.id}`} className="font-semibold text-accent underline underline-offset-4">
              Track order {openOrder.id}
            </Link>
          </p>
        )}
        <div className="mt-6">
          {eligible ? (
            <Link to="/account/upgrade/phones" className="btn-primary">
              Browse phones
              <Icon name="arrowRight" className="h-4 w-4" />
            </Link>
          ) : (
            <button type="button" className="btn-primary" disabled>
              Browse phones
            </button>
          )}
        </div>
      </section>
    </div>
  );
}

function useEligibleGuard() {
  const account = useStore((s) => s.account)!;
  const forced = useStore((s) => s.dev.upgradeEligible);
  return eligibility(account.joinedAt, forced).eligible;
}

function Browse() {
  const eligible = useEligibleGuard();
  const [brands, setBrands] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState(0);
  const list = useMemo(() => DEVICES.filter((d) => (brands.length === 0 || brands.includes(d.maker)) && (maxPrice === 0 || d.basePrice <= maxPrice)), [brands, maxPrice]);
  if (!eligible) return <Navigate to="/account/upgrade" replace />;
  return (
    <div>
      <UpgradeStepper current="phone" />
      <SectionHeader title="Browse phones" intro={`All phones are unlocked, eSIM ready and available at 0% APR over ${FINANCE_MONTHS} months.`} />
      <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
        <form className="panel h-fit space-y-5 p-5" onSubmit={(e) => e.preventDefault()} aria-label="Filter phones">
          <fieldset>
            <legend className="mb-2 text-sm font-semibold">Brand</legend>
            <div className="flex flex-wrap gap-2 lg:flex-col">
              {BRANDS.map((b) => (
                <label key={b} className="flex min-h-[36px] items-center gap-2 text-sm">
                  <input type="checkbox" className="h-4 w-4 accent-accent" checked={brands.includes(b)} onChange={(e) => setBrands((x) => (e.target.checked ? [...x, b] : x.filter((y) => y !== b)))} />
                  {b}
                </label>
              ))}
            </div>
          </fieldset>
          <div>
            <label htmlFor="max-price" className="label">
              Price
            </label>
            <select id="max-price" className="input" value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))}>
              <option value={0}>Any price</option>
              <option value={400}>Under $400</option>
              <option value={700}>Under $700</option>
              <option value={1000}>Under $1,000</option>
            </select>
          </div>
        </form>
        <div>
          <p className="mb-3 text-sm text-muted" role="status">
            {list.length} phone{list.length === 1 ? '' : 's'}
          </p>
          {list.length === 0 ? (
            <div className="panel p-6 text-center text-muted">No phones match. Try another brand or price.</div>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {list.map((d) => (
                <li key={d.id}>
                  <Link to={`/account/upgrade/phones/${d.id}`} className="panel flex h-full flex-col p-5 hover:border-accent/60">
                    <PhoneArt color={d.colors[0].hex} fold={d.fold} />
                    <span className="mt-3 text-xs font-semibold uppercase tracking-wide text-muted">{d.maker}</span>
                    <span className="font-bold">{d.name}</span>
                    <span className="mt-1 flex-1 text-sm text-muted">{d.blurb}</span>
                    <span className="mt-3 text-sm">
                      <span className="font-mono font-semibold">{money(d.basePrice / FINANCE_MONTHS)}/mo</span>
                      <span className="text-muted"> or {money(d.basePrice)}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function PhoneDetail() {
  const { id } = useParams();
  const eligible = useEligibleGuard();
  const draft = useStore((s) => s.upgrade);
  const setUpgrade = useStore((s) => s.setUpgrade);
  const navigate = useNavigate();
  const device = deviceById(id);
  const sameDevice = draft.deviceId === id;
  const [colorId, setColorId] = useState(sameDevice ? draft.colorId : device?.colors[0].id ?? '');
  const [storageGb, setStorageGb] = useState(sameDevice ? draft.storageGb : device?.storage[0].gb ?? 0);
  if (!eligible) return <Navigate to="/account/upgrade" replace />;
  if (!device) return <Navigate to="/account/upgrade/phones" replace />;
  const color = device.colors.find((c) => c.id === colorId) ?? device.colors[0];
  const price = devicePrice(device, storageGb);

  const next = () => {
    setUpgrade({ deviceId: device.id, colorId, storageGb, ...(sameDevice ? {} : { payDone: false, downPayment: 0 }) });
    navigate('/account/upgrade/trade-in');
  };

  return (
    <div>
      <UpgradeStepper current="phone" />
      <Link to="/account/upgrade/phones" className="btn-quiet -ml-2.5 mb-2">
        <Icon name="arrowLeft" className="h-4 w-4" />
        All phones
      </Link>
      <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <div className="panel flex items-center justify-center p-8">
          <svg viewBox="0 0 120 80" className="h-56 w-full" aria-hidden="true">
            <rect x={device.fold ? 30 : 42} y="2" width={device.fold ? 60 : 36} height="76" rx="8" fill={color.hex} stroke="#ffffff33" />
            <rect x={device.fold ? 34 : 45} y="7" width={device.fold ? 52 : 30} height="66" rx="5" fill="#121433" opacity=".85" />
          </svg>
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-muted">{device.maker}</p>
          <SectionHeader title={device.name} intro={device.blurb} />
          <ul className="mb-5 grid grid-cols-2 gap-2 text-sm">
            {device.specs.map((s) => (
              <li key={s} className="flex gap-2">
                <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-ok" />
                {s}
              </li>
            ))}
          </ul>
          <fieldset className="mb-5">
            <legend className="mb-2 text-sm font-semibold">
              Colour: <span className="font-normal text-muted">{color.name}</span>
            </legend>
            <div className="flex flex-wrap gap-3">
              {device.colors.map((c) => (
                <label key={c.id} className="relative cursor-pointer" title={c.name}>
                  <input type="radio" name="up-color" className="peer sr-only" checked={colorId === c.id} onChange={() => setColorId(c.id)} />
                  <span className="sr-only">{c.name}</span>
                  <span
                    aria-hidden="true"
                    className="block h-10 w-10 rounded-full border-2 border-line ring-offset-2 ring-offset-bg peer-checked:border-transparent peer-checked:ring-2 peer-checked:ring-accent peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-warm"
                    style={{ background: c.hex }}
                  />
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset className="mb-6">
            <legend className="mb-2 text-sm font-semibold">Storage</legend>
            <div className="flex flex-wrap gap-2">
              {device.storage.map((st) => (
                <label key={st.gb} className="choice min-w-[104px] px-3 py-2.5">
                  <input type="radio" name="up-storage" className="sr-only" checked={storageGb === st.gb} onChange={() => setStorageGb(st.gb)} />
                  <span className="font-semibold">{storageLabel(st.gb)}</span>
                  <span className="text-xs text-muted">{money(devicePrice(device, st.gb))}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="flex flex-col gap-3 border-t border-line pt-5 xs:flex-row xs:items-center xs:justify-between">
            <p>
              <span className="text-2xl font-extrabold">{money(price / FINANCE_MONTHS)}/mo</span>
              <span className="block text-sm text-muted">or {money(price)} · 0% APR, {FINANCE_MONTHS} months</span>
            </p>
            <button type="button" className="btn-primary" onClick={next}>
              Continue to trade-in
              <Icon name="arrowRight" className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function TradeIn() {
  const draft = useStore((s) => s.upgrade);
  const setUpgrade = useStore((s) => s.setUpgrade);
  const navigate = useNavigate();
  const [want, setWant] = useState<boolean>(draft.tradeInDone ? !!draft.tradeIn : true);
  const [modelId, setModelId] = useState(draft.tradeIn?.modelId ?? TRADE_IN_MODELS[0].id);
  const [condition, setCondition] = useState<Condition>(draft.tradeIn?.condition ?? 'good');
  if (!draft.deviceId) return <Navigate to="/account/upgrade/phones" replace />;
  const credit = tradeInCredit(modelId, condition);

  const next = () => {
    setUpgrade({ tradeIn: want ? { modelId, condition, credit } : null, tradeInDone: true, downPayment: 0 });
    navigate('/account/upgrade/pay');
  };

  return (
    <div>
      <UpgradeStepper current="trade" />
      <SectionHeader title="Trade in your old phone" intro="Get an instant estimate. We confirm the condition when it arrives, and the credit comes off your new phone today." />
      <div className="panel space-y-5 p-5 sm:p-6">
        <Toggle checked={want} onChange={setWant} label="Trade in a phone" description="Turn off if you want to keep your current phone." />
        {want && (
          <>
            <div>
              <label htmlFor="ti-model" className="label">
                Your current model
              </label>
              <select id="ti-model" className="input" value={modelId} onChange={(e) => setModelId(e.target.value)}>
                {TRADE_IN_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <fieldset>
              <legend className="mb-2 text-sm font-semibold">Condition</legend>
              <div className="grid gap-2 md:grid-cols-3">
                {(Object.keys(CONDITIONS) as Condition[]).map((c) => (
                  <label key={c} className="choice px-4 py-3">
                    <input type="radio" name="ti-cond" className="sr-only" checked={condition === c} onChange={() => setCondition(c)} />
                    <span className="font-semibold">{CONDITIONS[c].label}</span>
                    <span className="text-xs text-muted">{CONDITIONS[c].detail}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="flex items-center justify-between rounded-xl border border-ok/40 bg-ok/10 p-4" role="status" aria-live="polite">
              <span className="font-semibold">Instant estimate</span>
              <span className="text-2xl font-extrabold text-ok">{money(credit)}</span>
            </div>
          </>
        )}
      </div>
      <div className="mt-6 flex justify-end">
        <button type="button" className="btn-primary" onClick={next}>
          Continue to payment options
          <Icon name="arrowRight" className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function HowToPay() {
  const account = useStore((s) => s.account)!;
  const draft = useStore((s) => s.upgrade);
  const setUpgrade = useStore((s) => s.setUpgrade);
  const navigate = useNavigate();
  if (!draft.tradeInDone) return <Navigate to="/account/upgrade/trade-in" replace />;
  const q = upgradeQuote(draft, account.planId);
  const maxDown = Math.floor(q.afterCredit / 25) * 25;

  return (
    <div>
      <UpgradeStepper current="pay" />
      <SectionHeader title="How do you want to pay?" intro={`${q.device?.name}: ${money(q.price)}${q.credit ? `, minus ${money(q.credit)} trade-in credit` : ''}.`} />
      <fieldset>
        <legend className="sr-only">Payment option</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="choice p-5">
            <input type="radio" name="up-pay" className="sr-only" checked={draft.financing} onChange={() => setUpgrade({ financing: true })} />
            <span className="font-bold">Monthly, 0% APR</span>
            <span className="text-sm text-muted">{FINANCE_MONTHS} equal payments, no interest</span>
          </label>
          <label className="choice p-5">
            <input type="radio" name="up-pay" className="sr-only" checked={!draft.financing} onChange={() => setUpgrade({ financing: false })} />
            <span className="font-bold">Pay in full</span>
            <span className="text-sm text-muted">{money(q.afterCredit)} today</span>
          </label>
        </div>
      </fieldset>
      {draft.financing && (
        <div className="panel mt-5 p-5 sm:p-6">
          <label htmlFor="down" className="label">
            Down payment (optional): <span className="font-mono text-accent">{money(q.down)}</span>
          </label>
          <input
            id="down"
            type="range"
            min={0}
            max={maxDown}
            step={25}
            value={Math.min(draft.downPayment, maxDown)}
            onChange={(e) => setUpgrade({ downPayment: Number(e.target.value) })}
            aria-valuetext={money(q.down)}
            className="w-full accent-accent"
          />
          <div className="flex justify-between text-xs text-muted">
            <span>$0</span>
            <span>{money(maxDown)}</span>
          </div>
          <p className="mt-2 text-sm text-muted">A bigger down payment lowers your monthly phone payment.</p>
        </div>
      )}
      <dl className="panel mt-5 space-y-2 p-5 text-sm sm:p-6">
        <div className="flex justify-between">
          <dt>Phone{draft.financing ? ` (${money(q.financed)} over ${FINANCE_MONTHS} mo)` : ''}</dt>
          <dd className="font-mono">{draft.financing ? `${money(q.monthlyDevice)}/mo` : money(q.afterCredit)}</dd>
        </div>
        <div className="flex justify-between">
          <dt>{q.plan.name} plan</dt>
          <dd className="font-mono">{money(q.plan.trialDays ? 0 : q.plan.price)}/mo</dd>
        </div>
        <div className="flex justify-between border-t border-line pt-2 text-base font-bold">
          <dt>Monthly total with your plan</dt>
          <dd className="font-mono">{money(q.monthlyTotal)}/mo</dd>
        </div>
        <div className="flex justify-between text-muted">
          <dt>Due today</dt>
          <dd className="font-mono">{money(q.dueToday)} incl. tax</dd>
        </div>
      </dl>
      <p className="mt-2 text-xs text-muted">APR and terms are made up for this demo.</p>
      <div className="mt-6 flex justify-end">
        <button
          type="button"
          className="btn-primary"
          onClick={() => {
            setUpgrade({ payDone: true, planId: draft.planId ?? account.planId });
            navigate('/account/upgrade/plan');
          }}
        >
          Continue to plan
          <Icon name="arrowRight" className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function PlanChoice() {
  const account = useStore((s) => s.account)!;
  const draft = useStore((s) => s.upgrade);
  const setUpgrade = useStore((s) => s.setUpgrade);
  const navigate = useNavigate();
  if (!draft.payDone) return <Navigate to="/account/upgrade/pay" replace />;
  const planId = draft.planId ?? account.planId;
  const q = upgradeQuote(draft, account.planId);
  return (
    <div>
      <UpgradeStepper current="plan" />
      <SectionHeader title="Keep your plan or switch" intro="A new phone is a good moment to review your plan. Changes start when your new phone is activated." />
      <fieldset>
        <legend className="sr-only">Plan</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {PLANS.filter((p) => !p.trialDays).map((p) => (
            <PlanCard key={p.id} name="up-plan" plan={p} current={p.id === account.planId} checked={planId === p.id} onSelect={() => setUpgrade({ planId: p.id })} />
          ))}
        </div>
      </fieldset>
      <div className="panel mt-5 p-5 sm:p-6">
        <Toggle checked={draft.protection} onChange={(v) => setUpgrade({ protection: v })} label={`Add ${PROTECTION.name} for ${money(PROTECTION.price)}/mo`} description={PROTECTION.detail} />
      </div>
      <div className="mt-5 flex flex-col gap-3 xs:flex-row xs:items-center xs:justify-between">
        <p className="text-sm text-muted">
          New monthly total <span className="font-mono font-semibold text-ink">{money(q.monthlyTotal)}</span> + tax
        </p>
        <button
          type="button"
          className="btn-primary"
          onClick={() => {
            setUpgrade({ planDone: true, planId });
            navigate('/account/upgrade/review');
          }}
        >
          Review order
          <Icon name="arrowRight" className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function Review() {
  const account = useStore((s) => s.account)!;
  const draft = useStore((s) => s.upgrade);
  const updateAccount = useStore((s) => s.updateAccount);
  const navigate = useNavigate();
  const [delivery, setDelivery] = useState<'ship' | 'pickup'>('ship');
  const [address, setAddress] = useState<Address | null>(account.address);
  const [editing, setEditing] = useState(!account.address);
  const [storeId, setStoreId] = useState(STORES[0].id);
  const [useNewCard, setUseNewCard] = useState(false);
  const form = useCardForm();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!draft.planDone || !draft.deviceId) return <Navigate to="/account/upgrade/plan" replace />;
  const q = upgradeQuote(draft, account.planId);
  const color = q.device!.colors.find((c) => c.id === draft.colorId);

  const place = async () => {
    setError(null);
    if (delivery === 'ship' && (!address || editing)) {
      setError('Save a delivery address first.');
      return;
    }
    if (useNewCard && !form.validate()) return;
    setBusy(true);
    let card = account.card;
    if (useNewCard) {
      const r = await tokenize(form.values);
      if (!r.ok) {
        setBusy(false);
        setError(r.error);
        return;
      }
      card = r.payment;
    } else {
      await latency(900, 1400);
    }
    const id = randomId('PO-', 8);
    updateAccount((a) => ({
      ...a,
      card,
      address: delivery === 'ship' && address ? address : a.address,
      planId: draft.planId ?? a.planId,
      protection: a.protection || draft.protection,
      transactions: q.dueToday > 0 ? [...a.transactions, txn(`${q.device!.name} order ${id}`, q.dueToday, `${brandName[card.brand]} •••• ${card.last4}`, 'PO-')] : a.transactions,
      orders: [
        ...a.orders,
        {
          id,
          placedAt: new Date().toISOString(),
          deviceId: draft.deviceId!,
          colorId: draft.colorId,
          storageGb: draft.storageGb,
          financing: draft.financing,
          downPayment: q.down,
          monthlyDevice: q.monthlyDevice,
          dueToday: q.dueToday,
          tradeIn: draft.tradeIn,
          planId: draft.planId ?? a.planId,
          protection: draft.protection,
          delivery: delivery === 'ship' ? { kind: 'ship', address: address! } : { kind: 'pickup', storeId },
          stage: 0,
          transfer: 'idle',
        },
      ],
    }));
    // The order page clears the draft once this screen has unmounted.
    navigate(`/account/orders/${id}`);
  };

  return (
    <div>
      <UpgradeStepper current="review" />
      <SectionHeader title="Review and checkout" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-5">
          <section aria-labelledby="rv-del" className="panel p-5 sm:p-6">
            <h2 id="rv-del" className="text-lg font-bold">
              Delivery
            </h2>
            <fieldset className="mt-3">
              <legend className="sr-only">Delivery method</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                <label className="choice px-4 py-3">
                  <input type="radio" name="rv-del" className="sr-only" checked={delivery === 'ship'} onChange={() => setDelivery('ship')} />
                  <span className="font-semibold">Ship to me</span>
                  <span className="text-xs text-muted">Free, 2 to 3 business days</span>
                </label>
                <label className="choice px-4 py-3">
                  <input type="radio" name="rv-del" className="sr-only" checked={delivery === 'pickup'} onChange={() => setDelivery('pickup')} />
                  <span className="font-semibold">Pick up in store</span>
                  <span className="text-xs text-muted">Ready in about 2 hours</span>
                </label>
              </div>
            </fieldset>
            <div className="mt-4">
              {delivery === 'ship' ? (
                editing || !address ? (
                  <AddressForm
                    idPrefix="rv"
                    initial={address ?? { ...emptyAddress, name: account.holderName }}
                    submitLabel="Use this address"
                    onSubmit={(a) => {
                      setAddress(a);
                      setEditing(false);
                    }}
                  />
                ) : (
                  <div className="flex items-start justify-between gap-3 rounded-xl border border-line bg-bg/40 p-3 text-sm">
                    <p>
                      {address.name}
                      <br />
                      {address.line1}
                      {address.line2 ? `, ${address.line2}` : ''}
                      <br />
                      {address.city}, {address.state} {address.zip}
                    </p>
                    <button type="button" className="btn-quiet" onClick={() => setEditing(true)}>
                      Edit
                    </button>
                  </div>
                )
              ) : (
                <fieldset>
                  <legend className="mb-2 text-sm font-semibold">Choose a store</legend>
                  <div className="grid gap-2">
                    {STORES.map((s) => (
                      <label key={s.id} className="choice px-4 py-3">
                        <input type="radio" name="rv-store" className="sr-only" checked={storeId === s.id} onChange={() => setStoreId(s.id)} />
                        <span className="font-semibold">{s.name}</span>
                        <span className="text-xs text-muted">
                          {s.address} · {s.hours}
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}
            </div>
          </section>

          <section aria-labelledby="rv-pay" className="panel relative overflow-hidden p-5 sm:p-6">
            <div aria-hidden="true" className="pointer-events-none absolute -right-11 top-5 rotate-45 bg-warm px-12 py-1 text-center font-mono text-[11px] font-bold uppercase tracking-widest text-bg shadow">
              Test mode
            </div>
            <h2 id="rv-pay" className="pr-14 text-lg font-bold">
              Payment
            </h2>
            <fieldset className="mt-3">
              <legend className="sr-only">Card</legend>
              <div className="grid gap-2">
                <label className="choice px-4 py-3">
                  <input type="radio" name="rv-card" className="sr-only" checked={!useNewCard} onChange={() => setUseNewCard(false)} />
                  <span className="font-semibold">{cardLabel(account)}</span>
                  <span className="text-xs text-muted">Card on file</span>
                </label>
                <label className="choice px-4 py-3">
                  <input type="radio" name="rv-card" className="sr-only" checked={useNewCard} onChange={() => setUseNewCard(true)} />
                  <span className="font-semibold">Use a different test card</span>
                </label>
              </div>
            </fieldset>
            {useNewCard && (
              <div className="mt-4">
                <CardFields form={form} />
              </div>
            )}
          </section>
          {error && (
            <Notice tone="bad" title="Could not place the order" role="alert">
              {error}
            </Notice>
          )}
        </div>

        <aside aria-label="Upgrade summary" className="lg:sticky lg:top-6 lg:self-start">
          <div className="panel p-5">
            <h2 className="font-bold">Your upgrade</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between gap-3">
                <dt>
                  {q.device!.name}
                  <span className="block text-xs text-muted">
                    {color?.name}, {storageLabel(draft.storageGb)}
                  </span>
                </dt>
                <dd className="font-mono">{money(q.price)}</dd>
              </div>
              {q.credit > 0 && (
                <div className="flex justify-between text-ok">
                  <dt>Trade-in credit</dt>
                  <dd className="font-mono">−{money(q.credit)}</dd>
                </div>
              )}
              {draft.financing && (
                <div className="flex justify-between">
                  <dt>Financed, 0% APR</dt>
                  <dd className="font-mono">{money(q.monthlyDevice)}/mo</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt>{q.plan.name} plan</dt>
                <dd className="font-mono">{money(q.plan.price)}/mo</dd>
              </div>
              {draft.protection && (
                <div className="flex justify-between">
                  <dt>{PROTECTION.name}</dt>
                  <dd className="font-mono">{money(PROTECTION.price)}/mo</dd>
                </div>
              )}
              <div className="flex justify-between border-t border-line pt-2 font-semibold">
                <dt>Monthly total</dt>
                <dd className="font-mono">{money(q.monthlyTotal)}</dd>
              </div>
              <div className="flex justify-between text-muted">
                <dt>Tax on today's payment</dt>
                <dd className="font-mono">{money(q.tax)}</dd>
              </div>
              <div className="flex justify-between text-base font-bold">
                <dt>Due today</dt>
                <dd className="font-mono">{money(q.dueToday)}</dd>
              </div>
            </dl>
            <button type="button" className="btn-primary mt-5 w-full" onClick={place} disabled={busy}>
              {busy ? <Spinner /> : <Icon name="lock" className="h-4 w-4" />}
              {busy ? 'Placing order…' : `Place order${q.dueToday ? ` · ${money(q.dueToday)}` : ''}`}
            </button>
            <LiveRegion message={busy ? 'Placing your order' : ''} />
          </div>
        </aside>
      </div>
    </div>
  );
}
