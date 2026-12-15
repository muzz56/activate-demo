import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { useStore, type Address, type PhoneOrder } from '../../store/useStore';
import { Stepper } from '../../components/Stepper';
import { PlanCard } from '../../components/PlanCard';
import { AddressForm, emptyAddress } from '../../components/AddressForm';
import { CardFields, useCardForm } from '../../components/CardFields';
import { PhoneRender } from '../../components/PhoneRender';
import { Amount, Icon, LiveRegion, Notice, Skeleton, Spinner, Toggle } from '../../components/ui';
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
import { getSource, type UpgradeTotals } from '../../data';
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
  const forcedLocal = useStore((s) => s.dev.upgradeEligible);
  // On the live API the server decides; the demo override only applies offline.
  const server = account.upgradeCheck;
  const forced = server ? false : forcedLocal;
  const local = eligibility(account.joinedAt, forced);
  const { months, eligibleOn } = local;
  const eligible = server ? server.eligible : local.eligible;
  const openOrder = account.orders.find((o) => o.stage < 3);
  return (
    <div>
      <SectionHeader title="Upgrade your phone" intro="Check your eligibility, trade in your current phone and spread the cost at 0% APR." />
      <section aria-labelledby="el-title" className="panel p-5 sm:p-6">
        <h2 id="el-title" className="text-h3">
          Your eligibility
        </h2>
        <dl className="mt-4 grid overflow-hidden rounded-md border border-line sm:grid-cols-3 sm:divide-x sm:divide-line [&>div+div]:border-t [&>div+div]:border-line sm:[&>div+div]:border-t-0">
          <div className="p-4">
            <dt className="text-sm text-muted">Current phone</dt>
            <dd className="mt-1 font-semibold">{account.device.name}</dd>
            {account.device.detail && <dd className="text-sm text-muted">{account.device.detail}</dd>}
          </div>
          <div className="p-4">
            <dt className="text-sm text-muted">Time with Nimbus</dt>
            <dd className="mt-1 font-semibold">
              {months} month{months === 1 ? '' : 's'}
            </dd>
            <dd className="text-sm text-muted">Since {shortDate(account.joinedAt)}</dd>
          </div>
          <div className="p-4">
            <dt className="text-sm text-muted">Phone balance owing</dt>
            <dd className="num mt-1 font-semibold">{money(account.device.financingLeft)}</dd>
          </div>
        </dl>
        <div className="mt-5" role="status">
          {eligible ? (
            <Notice tone="ok" title="You're eligible for an upgrade">
              {forced && months < 12 ? 'Eligibility forced on from Demo controls. ' : ''}Get 0% APR financing over {FINANCE_MONTHS} months and an instant trade-in credit.
            </Notice>
          ) : (
            <Notice tone="warm" title={server ? 'Not eligible right now' : `Not yet eligible. Eligible on ${shortDate(eligibleOn.toISOString())}`}>
              {server
                ? `${server.reason ?? 'Upgrades open after 12 months with Nimbus.'} Use Reset demo to start this account's story over.`
                : 'Upgrades open after 12 months with Nimbus. To try this journey now, turn on "Force upgrade eligibility" in Demo controls.'}
            </Notice>
          )}
        </div>
        {openOrder && (
          <p className="mt-4 text-sm">
            You have a phone order in progress.{' '}
            <Link to={`/account/orders/${openOrder.id}`} className="link">
              Track order {openOrder.number ?? openOrder.id}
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
  return account.upgradeCheck ? account.upgradeCheck.eligible : eligibility(account.joinedAt, forced).eligible;
}

function Swatches({ colors, size = 'sm' }: { colors: { id: string; name: string; hex: string }[]; size?: 'sm' }) {
  return (
    <span className="flex items-center gap-1.5" aria-label={`${colors.length} colours`}>
      {colors.map((c) => (
        <span key={c.id} className={`${size === 'sm' ? 'h-3.5 w-3.5' : ''} rounded-full border border-line-strong`} style={{ background: c.hex }} title={c.name} />
      ))}
    </span>
  );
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
      <SectionHeader title="Choose your next phone" intro={`Every phone is unlocked, eSIM ready and 0% APR over ${FINANCE_MONTHS} months.`} />
      <form className="flex flex-col gap-4 border-b border-line pb-5 md:flex-row md:items-end md:justify-between" onSubmit={(e) => e.preventDefault()} aria-label="Filter phones">
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Brand</legend>
          <div className="flex flex-wrap gap-2">
            {BRANDS.map((b) => (
              <label
                key={b}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-pill border border-line-strong px-3.5 text-sm font-medium transition-colors duration-fast hover:bg-raised has-[:checked]:border-selected has-[:checked]:bg-brand-soft has-[:focus-visible]:shadow-focus"
              >
                <input
                  type="checkbox"
                  className="check h-4 w-4 bg-[length:11px]"
                  checked={brands.includes(b)}
                  onChange={(e) => setBrands((x) => (e.target.checked ? [...x, b] : x.filter((y) => y !== b)))}
                />
                {b}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="md:w-48">
          <label htmlFor="max-price" className="label">
            Price
          </label>
          <select id="max-price" className="input min-h-[40px]" value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))}>
            <option value={0}>Any price</option>
            <option value={400}>Under $400</option>
            <option value={700}>Under $700</option>
            <option value={1000}>Under $1,000</option>
          </select>
        </div>
      </form>
      <p className="num mb-4 mt-4 text-sm text-muted" role="status">
        {list.length} phone{list.length === 1 ? '' : 's'}
      </p>
      {list.length === 0 ? (
        <div className="panel flex flex-col items-start gap-3 p-6">
          <p className="text-h3">No phones match those filters</p>
          <p className="text-sm text-muted">Try another brand or a higher price.</p>
          <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={() => {
              setBrands([]);
              setMaxPrice(0);
            }}
          >
            Clear filters
          </button>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((d) => (
            <li key={d.id}>
              <Link
                to={`/account/upgrade/phones/${d.id}`}
                className="group flex h-full flex-col overflow-hidden rounded-lg border border-line bg-surface shadow-1 transition-[border-color,transform] duration-base ease-out hover:-translate-y-0.5 hover:border-line-strong"
              >
                <span className="flex justify-center bg-sunken pb-2 pt-6">
                  <PhoneRender deviceId={d.id} color={d.colors[0].hex} fold={d.fold} className="h-40 w-auto transition-transform duration-slow ease-out group-hover:scale-[1.03]" />
                </span>
                <span className="flex flex-1 flex-col p-5">
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-caption text-muted">{d.maker}</span>
                    <Swatches colors={d.colors} />
                  </span>
                  <span className="mt-1 text-h3">{d.name}</span>
                  <span className="mt-1 flex-1 text-sm text-muted">{d.blurb}</span>
                  <span className="mt-4 flex items-end justify-between gap-2 border-t border-line pt-4">
                    <Amount value={d.basePrice / FINANCE_MONTHS} per="/mo" size="sm" />
                    <span className="num pb-1 text-caption text-muted">or {money(d.basePrice)}</span>
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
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
      <Link to="/account/upgrade/phones" className="-ml-1 mb-3 inline-flex min-h-[44px] items-center gap-1.5 rounded-xs px-1 text-sm font-semibold text-muted transition-colors duration-fast hover:text-ink">
        <Icon name="arrowLeft" className="h-4 w-4" />
        All phones
      </Link>
      <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12">
        <div className="md:sticky md:top-8 md:self-start">
          <div className="flex aspect-[4/5] max-h-[520px] w-full items-center justify-center rounded-xl bg-sunken">
            <PhoneRender key={color.id} deviceId={device.id} color={color.hex} fold={device.fold} className="h-[78%] w-auto motion-safe:animate-fade" />
          </div>
          <p className="mt-3 text-center text-caption text-subtle">Illustration of the {color.name.toLowerCase()} finish</p>
        </div>
        <div>
          <p className="text-sm font-medium text-muted">{device.maker}</p>
          <SectionHeader title={device.name} intro={device.blurb} />
          <div className="flex flex-wrap items-end gap-x-4 gap-y-1">
            <Amount value={price / FINANCE_MONTHS} per="/mo" size="lg" />
            <p className="num pb-1.5 text-sm text-muted">
              for {FINANCE_MONTHS} months at 0% APR, or {money(price)}
            </p>
          </div>

          <fieldset className="mt-8">
            <legend className="mb-3 text-sm font-semibold">
              Colour <span className="ml-1 font-normal text-muted">{color.name}</span>
            </legend>
            <div className="flex flex-wrap gap-3">
              {device.colors.map((c) => (
                <label key={c.id} className="relative cursor-pointer" title={c.name}>
                  <input type="radio" name="up-color" className="peer sr-only" checked={colorId === c.id} onChange={() => setColorId(c.id)} />
                  <span className="sr-only">{c.name}</span>
                  <span
                    aria-hidden="true"
                    className="block h-11 w-11 rounded-full border border-line-strong ring-offset-[3px] ring-offset-bg transition-shadow duration-fast peer-checked:ring-2 peer-checked:ring-selected peer-focus-visible:shadow-focus"
                    style={{ background: c.hex }}
                  />
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-6">
            <legend className="mb-3 text-sm font-semibold">Storage</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {device.storage.map((st) => (
                <label key={st.gb} className="choice px-4 py-3">
                  <input type="radio" name="up-storage" className="sr-only" checked={storageGb === st.gb} onChange={() => setStorageGb(st.gb)} />
                  <span className="font-semibold">{storageLabel(st.gb)}</span>
                  <span className="num text-caption text-muted">{money(devicePrice(device, st.gb) / FINANCE_MONTHS)}/mo</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="mt-8">
            <button type="button" className="btn-primary w-full sm:w-auto" onClick={next}>
              Continue to trade-in
              <Icon name="arrowRight" className="h-[18px] w-[18px]" />
            </button>
            <p className="mt-3 flex items-center gap-2 text-sm text-muted">
              <Icon name="truck" className="h-4 w-4" />
              Free delivery in 2 days, or pick up in store
            </p>
          </div>

          <section aria-labelledby="specs-title" className="mt-10 border-t border-line pt-6">
            <h2 id="specs-title" className="text-h3">
              Highlights
            </h2>
            <ul className="mt-3 divide-y divide-line text-sm">
              {device.specs.map((s) => (
                <li key={s} className="flex items-center gap-3 py-3">
                  <Icon name="check" className="h-4 w-4 shrink-0 text-success" />
                  {s}
                </li>
              ))}
            </ul>
          </section>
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
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!draft.deviceId) return <Navigate to="/account/upgrade/phones" replace />;
  const credit = tradeInCredit(modelId, condition);

  const next = async () => {
    if (!want) {
      setUpgrade({ tradeIn: null, tradeInDone: true, downPayment: 0 });
      navigate('/account/upgrade/pay');
      return;
    }
    // The data source issues the binding quote; the estimate above is a preview.
    setBusy(true);
    setError(null);
    const r = await (await getSource()).tradeInQuote(modelId, condition);
    setBusy(false);
    if (!r.ok) {
      setError(r.error);
      return;
    }
    setUpgrade({ tradeIn: { modelId, condition, credit: r.value.credit, quoteId: r.value.quoteId }, tradeInDone: true, downPayment: 0 });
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
                    <span className="text-caption text-muted">{CONDITIONS[c].detail}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="flex items-center justify-between gap-4 rounded-md bg-success-soft px-5 py-4" role="status" aria-live="polite">
              <span>
                <span className="block font-semibold">Instant estimate</span>
                <span className="block text-caption text-muted">Comes off your new phone today</span>
              </span>
              <Amount value={credit} size="md" className="text-success" />
            </div>
          </>
        )}
      </div>
      {error && (
        <div className="mt-5">
          <Notice tone="bad" title="We couldn't lock in your trade-in" role="alert">
            {error} Use Continue to try again.
          </Notice>
        </div>
      )}
      <div className="mt-8 flex justify-end border-t border-line pt-6">
        <button type="button" className="btn-primary w-full xs:w-auto" onClick={() => void next()} disabled={busy}>
          {busy && <Spinner />}
          {busy ? 'Getting your quote…' : 'Continue to payment options'}
          {!busy && <Icon name="arrowRight" className="h-4 w-4" />}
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
            <span className="flex items-start justify-between gap-3">
              <span>
                <span className="block text-h3">Monthly, 0% APR</span>
                <span className="block text-sm text-muted">{FINANCE_MONTHS} equal payments, no interest</span>
              </span>
              <span className="radio-dot mt-0.5" aria-hidden="true" />
            </span>
          </label>
          <label className="choice p-5">
            <input type="radio" name="up-pay" className="sr-only" checked={!draft.financing} onChange={() => setUpgrade({ financing: false })} />
            <span className="flex items-start justify-between gap-3">
              <span>
                <span className="block text-h3">Pay in full</span>
                <span className="num block text-sm text-muted">{money(q.afterCredit)} today</span>
              </span>
              <span className="radio-dot mt-0.5" aria-hidden="true" />
            </span>
          </label>
        </div>
      </fieldset>
      {draft.financing && (
        <div className="panel mt-5 p-5 sm:p-6">
          <label htmlFor="down" className="label">
            Down payment (optional) <span className="num ml-1 font-display text-lg font-bold text-ink">{money(q.down)}</span>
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
            className="range mt-2 w-full"
            style={{ ['--fill' as string]: `${maxDown ? (Math.min(draft.downPayment, maxDown) / maxDown) * 100 : 0}%` }}
          />
          <div className="num mt-1 flex justify-between text-caption text-muted">
            <span>$0</span>
            <span>{money(maxDown)}</span>
          </div>
          <p className="mt-2 text-sm text-muted">A bigger down payment lowers your monthly phone payment.</p>
        </div>
      )}
      <dl className="panel mt-5 space-y-2.5 p-5 text-sm sm:p-6">
        <div className="flex justify-between">
          <dt>Phone{draft.financing ? ` (${money(q.financed)} over ${FINANCE_MONTHS} mo)` : ''}</dt>
          <dd className="num">{draft.financing ? `${money(q.monthlyDevice)}/mo` : money(q.afterCredit)}</dd>
        </div>
        <div className="flex justify-between">
          <dt>{q.plan.name} plan</dt>
          <dd className="num">{money(q.plan.trialDays ? 0 : q.plan.price)}/mo</dd>
        </div>
        <div className="flex items-end justify-between border-t border-line pt-3">
          <dt className="pb-1 font-semibold">Monthly total with your plan</dt>
          <dd>
            <Amount value={q.monthlyTotal} per="/mo" size="sm" />
          </dd>
        </div>
        <div className="flex justify-between text-muted">
          <dt>Due today</dt>
          <dd className="num">{money(q.dueToday)} incl. tax</dd>
        </div>
      </dl>
      <p className="mt-2 text-caption text-subtle">APR and terms are made up for this demo.</p>
      <div className="mt-8 flex justify-end border-t border-line pt-6">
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
      <div className="mt-8 flex flex-col gap-3 border-t border-line pt-6 xs:flex-row xs:items-center xs:justify-between">
        <p className="text-sm text-muted">
          New monthly total <span className="num font-semibold text-ink">{money(q.monthlyTotal)}</span> + tax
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
  const setAccount = useStore((s) => s.setAccount);
  const navigate = useNavigate();
  const [idempotencyKey] = useState(() => (typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`));
  const [server, setServer] = useState<UpgradeTotals | null>(null);
  const [pricing, setPricing] = useState<'loading' | 'ready' | 'error'>('loading');
  const [pricingError, setPricingError] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  const [delivery, setDelivery] = useState<'ship' | 'pickup'>('ship');
  const [address, setAddress] = useState<Address | null>(account.address);
  const [editing, setEditing] = useState(!account.address);
  const [storeId, setStoreId] = useState(STORES[0].id);
  const [useNewCard, setUseNewCard] = useState(false);
  const form = useCardForm();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const local = upgradeQuote(draft, account.planId);

  // The data source prices the order (the live API taxes the device up front); show its numbers.
  useEffect(() => {
    if (!draft.deviceId) return;
    let live = true;
    setPricing('loading');
    void getSource()
      .then((s) => s.upgradeTotals(draft, { price: local.price, credit: local.credit, down: local.down, monthlyDevice: local.monthlyDevice, dueToday: local.dueToday, tax: local.tax }))
      .then((r) => {
        if (!live) return;
        if (r.ok) {
          setServer(r.value);
          setPricing('ready');
        } else {
          setPricingError(r.error);
          setPricing('error');
        }
      });
    return () => {
      live = false;
    };
    // Re-price when the order itself changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft.deviceId, draft.colorId, draft.storageGb, draft.financing, draft.downPayment, draft.tradeIn?.quoteId, round]);

  if (!draft.planDone || !draft.deviceId) return <Navigate to="/account/upgrade/plan" replace />;
  const t = server ?? { price: local.price, credit: local.credit, down: local.down, monthlyDevice: local.monthlyDevice, dueToday: local.dueToday, tax: local.tax };
  const q = { ...local, ...t, monthlyTotal: round2((local.plan.trialDays ? 0 : local.plan.price) + t.monthlyDevice + (draft.protection ? PROTECTION.price : 0)) };
  const priced = pricing === 'ready';
  const color = q.device!.colors.find((c) => c.id === draft.colorId);
  const figure = (node: React.ReactNode, w = 'w-16') => (priced ? node : <Skeleton className={`inline-block h-4 ${w} align-middle`} />);

  const place = async () => {
    setError(null);
    if (delivery === 'ship' && (!address || editing)) {
      setError('Save a delivery address first.');
      return;
    }
    if (useNewCard && !form.validate()) return;
    setBusy(true);
    const deliveryChoice: PhoneOrder['delivery'] = delivery === 'ship' ? { kind: 'ship', address: address! } : { kind: 'pickup', storeId };
    const result = await (await getSource()).placeUpgrade({
      account,
      draft,
      totals: { price: q.price, credit: q.credit, down: q.down, monthlyDevice: q.monthlyDevice, dueToday: q.dueToday, tax: q.tax },
      delivery: deliveryChoice,
      newCard: useNewCard ? form.values : null,
      idempotencyKey,
    });
    if (!result.ok) {
      setBusy(false);
      setError(result.error);
      return;
    }
    const { order, card, account: fresh } = result.value;
    const id = order.id;
    if (fresh) {
      // Live API: the account comes back from the server, with the new order in it.
      const orders = fresh.orders.some((o) => o.id === id) ? fresh.orders.map((o) => (o.id === id ? { ...o, delivery: deliveryChoice, tradeIn: draft.tradeIn } : o)) : [...fresh.orders, order];
      setAccount({ ...fresh, orders, address: delivery === 'ship' && address ? address : fresh.address ?? account.address });
      navigate(`/account/orders/${id}`);
      return;
    }
    updateAccount((a) => ({
      ...a,
      card,
      address: delivery === 'ship' && address ? address : a.address,
      planId: draft.planId ?? a.planId,
      protection: a.protection || draft.protection,
      transactions: q.dueToday > 0 ? [...a.transactions, txn(`${q.device!.name} order ${id}`, q.dueToday, `${brandName[card.brand]} •••• ${card.last4}`, 'PO-')] : a.transactions,
      orders: [...a.orders, order],
    }));
    // The order page clears the draft once this screen has unmounted.
    navigate(`/account/orders/${id}`);
  };

  return (
    <div>
      <UpgradeStepper current="review" />
      <SectionHeader title="Review and checkout" />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-5">
          <section aria-labelledby="rv-del" className="panel p-5 sm:p-6">
            <h2 id="rv-del" className="text-h3">
              Delivery
            </h2>
            <fieldset className="mt-3">
              <legend className="sr-only">Delivery method</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                <label className="choice px-4 py-3">
                  <input type="radio" name="rv-del" className="sr-only" checked={delivery === 'ship'} onChange={() => setDelivery('ship')} />
                  <span className="font-semibold">Ship to me</span>
                  <span className="text-caption text-muted">Free, 2 to 3 business days</span>
                </label>
                <label className="choice px-4 py-3">
                  <input type="radio" name="rv-del" className="sr-only" checked={delivery === 'pickup'} onChange={() => setDelivery('pickup')} />
                  <span className="font-semibold">Pick up in store</span>
                  <span className="text-caption text-muted">Ready in about 2 hours</span>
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
                  <div className="flex items-start justify-between gap-3 rounded-md bg-sunken px-4 py-3 text-sm">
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
                        <span className="text-caption text-muted">
                          {s.address} · {s.hours}
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}
            </div>
          </section>

          <section aria-labelledby="rv-pay" className="panel p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 id="rv-pay" className="text-h3">
                Payment
              </h2>
              <span className="badge bg-warning-soft font-semibold text-warning">Test cards only</span>
            </div>
            <fieldset className="mt-3">
              <legend className="sr-only">Card</legend>
              <div className="grid gap-2">
                <label className="choice px-4 py-3">
                  <input type="radio" name="rv-card" className="sr-only" checked={!useNewCard} onChange={() => setUseNewCard(false)} />
                  <span className="font-semibold">{cardLabel(account)}</span>
                  <span className="text-caption text-muted">Card on file</span>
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
            <Notice tone="bad" title="We couldn't place the order" role="alert">
              {error}
            </Notice>
          )}
        </div>

        <aside aria-label="Upgrade summary" className="lg:sticky lg:top-8 lg:self-start">
          <div className="panel p-5">
            <div className="flex items-center gap-4">
              <span className="flex h-20 w-16 shrink-0 items-center justify-center rounded-md bg-sunken">
                <PhoneRender deviceId={q.device!.id} color={color?.hex ?? q.device!.colors[0].hex} fold={q.device!.fold} className="h-16 w-auto" />
              </span>
              <h2 className="text-h3">Your upgrade</h2>
            </div>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between gap-3">
                <dt>
                  {q.device!.name}
                  <span className="block text-caption text-muted">
                    {color?.name}, {storageLabel(draft.storageGb)}
                  </span>
                </dt>
                <dd className="num">{figure(money(q.price))}</dd>
              </div>
              {q.credit > 0 && (
                <div className="flex justify-between text-success">
                  <dt>Trade-in credit</dt>
                  <dd className="num">{figure(`−${money(q.credit)}`)}</dd>
                </div>
              )}
              {draft.financing && (
                <div className="flex justify-between">
                  <dt>Financed, 0% APR</dt>
                  <dd className="num">{figure(`${money(q.monthlyDevice)}/mo`)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt>{q.plan.name} plan</dt>
                <dd className="num">{money(q.plan.price)}/mo</dd>
              </div>
              {draft.protection && (
                <div className="flex justify-between">
                  <dt>{PROTECTION.name}</dt>
                  <dd className="num">{money(PROTECTION.price)}/mo</dd>
                </div>
              )}
              <div className="flex justify-between border-t border-line pt-2 font-semibold">
                <dt>Monthly total</dt>
                <dd className="num">{figure(money(q.monthlyTotal))}</dd>
              </div>
              <div className="flex justify-between text-muted">
                <dt>Tax due today</dt>
                <dd className="num">{figure(money(q.tax), 'w-12')}</dd>
              </div>
              <div className="flex items-end justify-between pt-1">
                <dt className="pb-1 font-semibold">Due today</dt>
                <dd>{priced ? <Amount value={q.dueToday} size="md" /> : <Skeleton className="h-8 w-28" />}</dd>
              </div>
            </dl>
            {pricing === 'error' && (
              <div className="mt-4">
                <Notice tone="bad" title="We couldn't price this order" role="alert">
                  {pricingError}{' '}
                  <button type="button" className="link" onClick={() => setRound((r) => r + 1)}>
                    Try again
                  </button>
                </Notice>
              </div>
            )}
            <button type="button" className="btn-primary mt-5 w-full" onClick={place} disabled={busy || !priced}>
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
