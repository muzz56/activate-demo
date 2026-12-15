import { useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore, type ImeiResult, type Flow } from '../../store/useStore';
import { StepActions, StepLayout } from '../../components/StepLayout';
import { Field, Icon, LiveRegion, Notice, Spinner } from '../../components/ui';
import { DEVICES, KNOWN_TACS, SAMPLE_TACS, devicePrice, storageLabel, type Device } from '../../data/catalog';
import { digitsOnly, imeiFromTac, luhnValid } from '../../lib/luhn';
import { latency } from '../../lib/sim';
import { money } from '../../lib/format';
import { FINANCE_MONTHS } from '../../lib/pricing';

export function validateImei(raw: string): string | null {
  const d = digitsOnly(raw);
  if (!d) return 'Enter your 15-digit IMEI. Dial *#06# on the phone to see it.';
  if (d.length !== 15) return `An IMEI is 15 digits. You entered ${d.length}.`;
  if (!luhnValid(d)) return 'That IMEI does not pass the checksum. Check for a typo.';
  return null;
}

/** Fake compatibility lookup by type allocation code (first 8 digits). */
export function lookupImei(imei: string): ImeiResult {
  const tac = imei.slice(0, 8);
  const known = KNOWN_TACS[tac];
  if (known) return { imei, ...known };
  const score = [...tac].reduce((sum, ch) => sum + Number(ch), 0);
  return score % 7 === 0
    ? { imei, model: 'Unlisted phone', compatible: false, esim: false, reason: 'We could not confirm this phone supports our network bands.' }
    : { imei, model: 'Unlisted 5G phone', compatible: true, esim: true };
}

function useDevice() {
  const device = useStore((s) => s.flow.device);
  const setFlow = useStore((s) => s.setFlow);
  const setDevice = (patch: Partial<Flow['device']>) => setFlow((f) => ({ device: { ...f.device, ...patch } }));
  return [device, setDevice] as const;
}

export function DeviceStep() {
  const [device, setDevice] = useDevice();
  const simOption = useStore((s) => s.flow.sim.option);
  const navigate = useNavigate();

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
            <span className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/15 text-accent">
                <Icon name="phone" className="h-6 w-6" />
              </span>
              <span>
                <span className="block font-bold">Bring my phone</span>
                <span className="block text-sm text-muted">Check it works in seconds</span>
              </span>
            </span>
          </label>
          <label className="choice">
            <input type="radio" name="devmode" className="sr-only" checked={device.mode === 'buy'} onChange={() => choose('buy')} />
            <span className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky/15 text-sky">
                <Icon name="bag" className="h-6 w-6" />
              </span>
              <span>
                <span className="block font-bold">Buy a phone</span>
                <span className="block text-sm text-muted">Pay now or 0% over {FINANCE_MONTHS} months</span>
              </span>
            </span>
          </label>
          <label className="choice">
            <input type="radio" name="devmode" className="sr-only" checked={device.mode === 'skip'} onChange={() => choose('skip')} />
            <span className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-warm/15 text-warm">
                <Icon name="arrowRight" className="h-6 w-6" />
              </span>
              <span>
                <span className="block font-bold">Skip for now</span>
                <span className="block text-sm text-muted">I will use my current phone</span>
              </span>
            </span>
          </label>
        </div>
      </fieldset>

      <div className="mt-6">
        {device.mode === 'byod' && <ByodPanel />}
        {device.mode === 'buy' && <BuyPanel />}
      </div>

      <StepActions>
        <button type="button" className="btn-primary" disabled={!device.done} onClick={() => navigate(simOption === 'ship' ? '/activate/address' : '/activate/payment')}>
          {simOption === 'ship' ? 'Continue to shipping' : 'Continue to payment'}
          <Icon name="arrowRight" className="h-4 w-4" />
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

  const check = async (raw: string) => {
    const problem = validateImei(raw);
    setError(problem);
    if (problem) {
      inputRef.current?.focus();
      return;
    }
    setChecking(true);
    setDevice({ imeiResult: null, done: false });
    await latency(800, 1500);
    const r = lookupImei(digitsOnly(raw));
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
    <form className="panel p-5" onSubmit={submit} noValidate>
      <h2 className="font-bold">Check your phone</h2>
      <p className="mt-1 text-sm text-muted">
        Dial <span className="font-mono text-ink">*#06#</span> to see your IMEI, or find it in Settings › About.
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
        <button type="submit" className="btn-ghost sm:mt-[26px]" disabled={checking}>
          {checking && <Spinner />}
          {checking ? 'Checking…' : 'Check compatibility'}
        </button>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-muted">Try a sample:</span>
        {samples.map(([label, tac]) => (
          <button
            key={label}
            type="button"
            className="rounded-full border border-line px-3 py-1 text-sm font-medium text-ink hover:border-accent/60"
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
            5G and LTE supported{result.esim ? ', eSIM ready' : ''}. You are good to go.
          </Notice>
        )}
        {result && result.compatible && simType === 'esim' && !result.esim && (
          <Notice tone="warm" title={`${result.model} works, but not with eSIM`}>
            This phone needs a physical SIM card.{' '}
            <Link to="/activate/sim" className="font-semibold text-accent underline underline-offset-4">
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
        <legend className="mb-3 font-bold">Choose a phone</legend>
        <div className="grid gap-3 xs:grid-cols-2">
          {DEVICES.map((d) => (
            <label key={d.id} className="choice">
              <input type="radio" name="device" className="sr-only" checked={purchase?.deviceId === d.id} onChange={() => pick(d)} />
              <PhoneArt color={purchase?.deviceId === d.id ? d.colors.find((c) => c.id === purchase.colorId)?.hex ?? d.colors[0].hex : d.colors[0].hex} fold={d.fold} />
              <span className="mt-3 block font-bold">{d.name}</span>
              <span className="block text-sm text-muted">{d.blurb}</span>
              <span className="mt-2 block text-sm">
                From <span className="font-mono font-semibold">{money(d.basePrice)}</span>
                <span className="text-muted"> or {money(d.basePrice / FINANCE_MONTHS)}/mo</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {selected && purchase && (
        <div className="panel space-y-5 p-5">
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
                    className="block h-10 w-10 rounded-full border-2 border-line ring-offset-2 ring-offset-surface peer-checked:border-transparent peer-checked:ring-2 peer-checked:ring-accent peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-warm"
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

export function PhoneArt({ color, fold }: { color: string; fold?: boolean }) {
  return (
    <svg viewBox="0 0 120 80" className="h-20 w-full" aria-hidden="true">
      <defs>
        <linearGradient id={`g${color.slice(1)}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={color} />
          <stop offset="1" stopColor={color} stopOpacity=".65" />
        </linearGradient>
      </defs>
      {fold ? (
        <>
          <rect x="34" y="6" width="26" height="68" rx="5" fill={`url(#g${color.slice(1)})`} stroke="#ffffff22" />
          <rect x="60" y="6" width="26" height="68" rx="5" fill={`url(#g${color.slice(1)})`} stroke="#ffffff22" />
          <rect x="38" y="12" width="44" height="56" rx="2" fill="#121433" opacity=".85" />
        </>
      ) : (
        <>
          <rect x="44" y="4" width="32" height="72" rx="7" fill={`url(#g${color.slice(1)})`} stroke="#ffffff22" />
          <rect x="47" y="9" width="26" height="62" rx="4" fill="#121433" opacity=".85" />
          <rect x="56" y="11" width="8" height="2.5" rx="1.25" fill={color} />
        </>
      )}
    </svg>
  );
}
