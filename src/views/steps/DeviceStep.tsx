'use client';

import { useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from '../../lib/router';
import { needsShipping, useStore, type Flow } from '../../store/useStore';
import { StepActions, StepLayout } from '../../components/StepLayout';
import { Field, Icon, LiveRegion, Notice, Spinner } from '../../components/ui';
import { DEVICES, SAMPLE_TACS, devicePrice, storageLabel, type Device } from '../../data/catalog';
import { digitsOnly, imeiFromTac, luhnValid } from '../../lib/luhn';
import { useSource } from '../../data/useSource';
import { money } from '../../lib/format';
import { FINANCE_MONTHS } from '../../lib/pricing';
import { PhoneRender } from '../../components/PhoneRender';

export function validateImei(raw: string): string | null {
  const d = digitsOnly(raw);
  if (!d) return 'Enter your 15-digit IMEI. Dial *#06# on the phone to see it.';
  if (d.length !== 15) return `An IMEI is 15 digits. You entered ${d.length}.`;
  if (!luhnValid(d)) return "That IMEI doesn't look right. Check for a typo.";
  return null;
}

export { lookupImei } from '../../lib/imei';

function useDevice() {
  const device = useStore((s) => s.flow.device);
  const setFlow = useStore((s) => s.setFlow);
  const setDevice = (patch: Partial<Flow['device']>) => setFlow((f) => ({ device: { ...f.device, ...patch } }));
  return [device, setDevice] as const;
}

export function DeviceStep() {
  const [device, setDevice] = useDevice();
  const flow = useStore((s) => s.flow);
  const setFlow = useStore((s) => s.setFlow);
  const navigate = useNavigate();
  const source = useSource();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const shipping = needsShipping(flow);

  // The phone (or no phone) goes on the quote, so the price and shipping step match.
  const next = async () => {
    if (!source || !flow.quote) return;
    setSaving(true);
    setError(null);
    const r = await source.setDevice(flow.quote, device.mode === 'buy' ? device.purchase : null);
    setSaving(false);
    if (!r.ok) return setError(r.error);
    setFlow({ quote: r.value });
    navigate(shipping ? '/activate/address' : '/activate/payment');
  };

  const choose = (mode: 'byod' | 'buy' | 'skip') => {
    if (mode === device.mode) return;
    setDevice({ mode, done: mode === 'skip', imeiResult: null, purchase: null });
  };

  return (
    <StepLayout step="device" title="Which phone will you use?" intro="Optional: check that your phone works, or buy a new one with your plan.">
      <fieldset>
        <legend className="sr-only">Phone option</legend>
        <div className="grid gap-3 md:grid-cols-3">
          <label className="choice">
            <input type="radio" name="devmode" className="sr-only" checked={device.mode === 'byod'} onChange={() => choose('byod')} />
            <span className="flex items-center gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-raised text-ink">
                <Icon name="phone" className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-h3">Bring my phone</span>
                <span className="block text-sm text-muted">Check it works in seconds</span>
              </span>
            </span>
          </label>
          <label className="choice">
            <input type="radio" name="devmode" className="sr-only" checked={device.mode === 'buy'} onChange={() => choose('buy')} />
            <span className="flex items-center gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-raised text-ink">
                <Icon name="bag" className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-h3">Buy a phone</span>
                <span className="block text-sm text-muted">Pay now or 0% over {FINANCE_MONTHS} months</span>
              </span>
            </span>
          </label>
          <label className="choice">
            <input type="radio" name="devmode" className="sr-only" checked={device.mode === 'skip'} onChange={() => choose('skip')} />
            <span className="flex items-center gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-raised text-ink">
                <Icon name="clock" className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-h3">Skip for now</span>
                <span className="block text-sm text-muted">I'll use my current phone</span>
              </span>
            </span>
          </label>
        </div>
      </fieldset>

      <div className="mt-6">
        {device.mode === 'byod' && <ByodPanel />}
        {device.mode === 'buy' && <BuyPanel />}
      </div>

      {error && (
        <div className="mt-5">
          <Notice tone="bad" title="We couldn't save your phone choice" role="alert">
            {error} Your choice is still selected, so use Continue to try again.
          </Notice>
        </div>
      )}
      <StepActions>
        <button type="button" className="btn-primary" disabled={!device.done || saving || !source} onClick={() => void next()}>
          {saving && <Spinner />}
          {saving ? 'Saving…' : shipping ? 'Continue to shipping' : 'Continue to payment'}
          {!saving && <Icon name="arrowRight" className="h-4 w-4" />}
        </button>
      </StepActions>
    </StepLayout>
  );
}

function ByodPanel() {
  const [device, setDevice] = useDevice();
  const simType = useStore((s) => s.flow.sim.option);
  const [value, setValue] = useState(device.imeiResult?.imei ?? '');
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const result = device.imeiResult;
  const source = useSource();

  const check = async (raw: string) => {
    const problem = validateImei(raw);
    setError(problem);
    if (problem) {
      inputRef.current?.focus();
      return;
    }
    if (!source) return;
    setChecking(true);
    setDevice({ imeiResult: null, done: false });
    const res = await source.checkDevice(digitsOnly(raw));
    if (!res.ok) {
      setChecking(false);
      setError(res.error);
      inputRef.current?.focus();
      return;
    }
    const r = res.value;
    const ok = r.compatible && (simType !== 'esim' || r.esim);
    setDevice({ imeiResult: r, done: ok });
    setChecking(false);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    void check(value);
  };

  const samples: [string, string][] = [
    ['Compatible', SAMPLE_TACS.compatible],
    ['No eSIM', SAMPLE_TACS.noEsim],
    ['Unsupported', SAMPLE_TACS.incompatible],
    ['Locked', SAMPLE_TACS.locked],
  ];

  return (
    <form className="panel p-5 sm:p-6" onSubmit={submit} noValidate>
      <h2 className="text-h3">Check your phone</h2>
      <p className="mt-1 text-sm text-muted">
        Dial <span className="num text-ink">*#06#</span> to see your IMEI, or find it in Settings › About.
      </p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start">
        <Field
          ref={inputRef}
          label="IMEI"
          inputMode="numeric"
          autoComplete="off"
          placeholder="15 digits"
          className="flex-1"
          value={value}
          error={error}
          onChange={(e) => {
            setValue(digitsOnly(e.target.value).slice(0, 15));
            if (error) setError(null);
          }}
        />
        <button type="submit" className="btn-secondary sm:min-h-[56px]" disabled={checking}>
          {checking && <Spinner />}
          {checking ? 'Checking…' : 'Check compatibility'}
        </button>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-3 text-sm">
        <span className="text-muted">Try a sample:</span>
        {samples.map(([label, tac]) => (
          <button
            key={label}
            type="button"
            className="chip"
            onClick={() => {
              const imei = imeiFromTac(tac);
              setValue(imei);
              void check(imei);
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <LiveRegion message={checking ? 'Checking phone compatibility' : ''} />

      <div className="mt-4" role="status">
        {result && result.compatible && (simType !== 'esim' || result.esim) && (
          <Notice tone="ok" title={`${result.model} works on Nimbus`}>
            5G and LTE supported{result.esim ? ', eSIM ready' : ''}. You're good to go.
          </Notice>
        )}
        {result && result.compatible && simType === 'esim' && !result.esim && (
          <Notice tone="warm" title={`${result.model} works, but not with eSIM`}>
            This phone needs a physical SIM card.{' '}
            <Link to="/activate/sim" className="link">
              Choose a SIM card instead
            </Link>{' '}
            or use a different phone.
          </Notice>
        )}
        {result && !result.compatible && (
          <Notice tone="bad" title={`${result.model} is not compatible`}>
            {result.reason} You can also get a new phone instead.
          </Notice>
        )}
      </div>
    </form>
  );
}

function BuyPanel() {
  const [{ purchase }, setDevice] = useDevice();

  const pick = (d: Device) =>
    setDevice({
      purchase: { deviceId: d.id, colorId: d.colors[0].id, storageGb: d.storage[0].gb, financing: true },
      done: true,
    });

  const selected = DEVICES.find((d) => d.id === purchase?.deviceId) ?? null;

  return (
    <div className="space-y-5">
      <fieldset>
        <legend className="mb-3 text-h3">Choose a phone</legend>
        <div className="grid gap-3 xs:grid-cols-2">
          {DEVICES.map((d) => (
            <label key={d.id} className="choice">
              <input type="radio" name="device" className="sr-only" checked={purchase?.deviceId === d.id} onChange={() => pick(d)} />
              <span className="flex justify-center rounded-sm bg-sunken py-3">
                <PhoneArt deviceId={d.id} color={purchase?.deviceId === d.id ? d.colors.find((c) => c.id === purchase.colorId)?.hex ?? d.colors[0].hex : d.colors[0].hex} fold={d.fold} className="h-28 w-auto" />
              </span>
              <span className="mt-3 block text-h3">{d.name}</span>
              <span className="block text-sm text-muted">{d.blurb}</span>
              <span className="mt-2 block text-sm">
                From <span className="num font-semibold">{money(d.basePrice)}</span>
                <span className="text-muted"> or {money(d.basePrice / FINANCE_MONTHS)}/mo</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {selected && purchase && (
        <div className="panel space-y-6 p-5 sm:p-6">
          <fieldset>
            <legend className="mb-2 text-sm font-semibold">
              Colour: <span className="font-normal text-muted">{selected.colors.find((c) => c.id === purchase.colorId)?.name}</span>
            </legend>
            <div className="flex flex-wrap gap-3">
              {selected.colors.map((c) => (
                <label key={c.id} className="group relative cursor-pointer" title={c.name}>
                  <input
                    type="radio"
                    name="color"
                    className="peer sr-only"
                    checked={purchase.colorId === c.id}
                    onChange={() => setDevice({ purchase: { ...purchase, colorId: c.id } })}
                  />
                  <span className="sr-only">{c.name}</span>
                  <span
                    aria-hidden="true"
                    className="block h-11 w-11 rounded-full border border-line-strong ring-offset-[3px] ring-offset-surface peer-checked:border-transparent peer-checked:ring-2 peer-checked:ring-selected peer-focus-visible:shadow-focus"
                    style={{ background: c.hex }}
                  />
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-2 text-sm font-semibold">Storage</legend>
            <div className="flex flex-wrap gap-2">
              {selected.storage.map((st) => (
                <label key={st.gb} className="choice min-w-[104px] flex-1 px-3 py-2.5 xs:flex-none">
                  <input
                    type="radio"
                    name="storage"
                    className="sr-only"
                    checked={purchase.storageGb === st.gb}
                    onChange={() => setDevice({ purchase: { ...purchase, storageGb: st.gb } })}
                  />
                  <span className="font-semibold">{storageLabel(st.gb)}</span>
                  <span className="text-xs text-muted">{st.delta ? `+${money(st.delta)}` : 'Included'}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-2 text-sm font-semibold">How to pay for the phone</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {[true, false].map((fin) => {
                const price = devicePrice(selected, purchase.storageGb);
                return (
                  <label key={String(fin)} className="choice px-4 py-3">
                    <input
                      type="radio"
                      name="financing"
                      className="sr-only"
                      checked={purchase.financing === fin}
                      onChange={() => setDevice({ purchase: { ...purchase, financing: fin } })}
                    />
                    <span className="font-semibold">{fin ? `${money(price / FINANCE_MONTHS)}/mo` : `${money(price)} today`}</span>
                    <span className="text-xs text-muted">{fin ? `${FINANCE_MONTHS} months, 0% APR` : 'Pay in full at checkout'}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        </div>
      )}
    </div>
  );
}

export function PhoneArt({ deviceId, color, fold, className }: { deviceId: string; color: string; fold?: boolean; className?: string }) {
  return <PhoneRender deviceId={deviceId} color={color} fold={fold} className={className} />;
}
