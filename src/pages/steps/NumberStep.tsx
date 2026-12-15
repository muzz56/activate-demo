import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore, type PortStatus } from '../../store/useStore';
import { StepActions, StepLayout } from '../../components/StepLayout';
import { Field, Icon, LiveRegion, Notice, Spinner } from '../../components/ui';
import { StatusSteps } from '../../components/StatusSteps';
import { AREA_CODES, OTHER_PROVIDERS } from '../../data/catalog';
import { digitsOnly } from '../../lib/luhn';
import { latency } from '../../lib/sim';
import { formatPhone } from '../../lib/format';

const PORT_ORDER: PortStatus[] = ['submitted', 'validating', 'approved', 'complete'];

export function NumberStep() {
  const number = useStore((s) => s.number);
  const setNumber = useStore((s) => s.setNumber);
  const navigate = useNavigate();

  const choose = (mode: 'new' | 'port') => {
    if (mode === number.mode) return;
    setNumber({ mode, done: false, newNumber: '', port: null });
  };

  return (
    <StepLayout step="number" title="Keep your number or get a new one?" intro="Moving your number is free and usually takes a few minutes.">
      <fieldset>
        <legend className="sr-only">Number option</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="choice">
            <input type="radio" name="nummode" className="sr-only" checked={number.mode === 'port'} onChange={() => choose('port')} />
            <span className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/15 text-accent">
                <Icon name="swap" className="h-6 w-6" />
              </span>
              <span>
                <span className="block font-bold">Keep my number</span>
                <span className="block text-sm text-muted">Move it from another provider</span>
              </span>
            </span>
          </label>
          <label className="choice">
            <input type="radio" name="nummode" className="sr-only" checked={number.mode === 'new'} onChange={() => choose('new')} />
            <span className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky/15 text-sky">
                <Icon name="hash" className="h-6 w-6" />
              </span>
              <span>
                <span className="block font-bold">Get a new number</span>
                <span className="block text-sm text-muted">Pick a local area code</span>
              </span>
            </span>
          </label>
        </div>
      </fieldset>

      <div className="mt-6">
        {number.mode === 'port' && <PortPanel />}
        {number.mode === 'new' && <NewNumberPanel />}
      </div>

      <StepActions>
        <button type="button" className="btn-primary" disabled={!number.done} onClick={() => navigate('/activate/plan')}>
          Continue to plans
          <Icon name="arrowRight" className="h-4 w-4" />
        </button>
      </StepActions>
    </StepLayout>
  );
}

function NewNumberPanel() {
  const number = useStore((s) => s.number);
  const setNumber = useStore((s) => s.setNumber);
  const [options, setOptions] = useState<string[]>(number.newNumber ? [number.newNumber] : []);
  const [loading, setLoading] = useState(false);

  const fetchNumbers = async (area: string) => {
    setLoading(true);
    setNumber({ areaCode: area, newNumber: '', done: false });
    await latency();
    // 555-01XX is reserved for fiction, so none of these can reach a real person.
    const picks = new Set<string>();
    while (picks.size < 4) picks.add(`${area}55501${String(Math.floor(Math.random() * 100)).padStart(2, '0')}`);
    setOptions([...picks]);
    setLoading(false);
  };

  return (
    <div className="panel p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor="area" className="label">
            Area code
          </label>
          <select id="area" className="input" value={number.areaCode} onChange={(e) => e.target.value && fetchNumbers(e.target.value)}>
            <option value="">Choose an area code</option>
            {AREA_CODES.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>
        {number.areaCode && (
          <button type="button" className="btn-ghost" onClick={() => fetchNumbers(number.areaCode)} disabled={loading}>
            {loading ? <Spinner /> : <Icon name="refresh" className="h-4 w-4" />}
            More numbers
          </button>
        )}
      </div>
      <LiveRegion message={loading ? 'Finding available numbers' : options.length ? `${options.length} numbers available` : ''} />
      {loading && (
        <div className="mt-4 grid gap-2 xs:grid-cols-2" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-12 rounded-xl bg-raised/50 motion-safe:animate-pulse" />
          ))}
        </div>
      )}
      {!loading && options.length > 0 && (
        <fieldset className="mt-4">
          <legend className="mb-2 text-sm font-semibold">Pick your number</legend>
          <div className="grid gap-2 xs:grid-cols-2">
            {options.map((n) => (
              <label key={n} className="choice px-4 py-3">
                <input type="radio" name="newnum" className="sr-only" checked={number.newNumber === n} onChange={() => setNumber({ newNumber: n, done: true })} />
                <span className="font-mono text-base font-semibold">{formatPhone(n)}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
    </div>
  );
}

interface PortForm {
  number: string;
  provider: string;
  accountNumber: string;
  pin: string;
  holderName: string;
  consent: boolean;
}

type PortErrors = Partial<Record<keyof PortForm, string>>;

export function validatePort(f: PortForm): PortErrors {
  const e: PortErrors = {};
  const n = digitsOnly(f.number);
  if (n.length !== 10) e.number = 'Enter your 10-digit mobile number.';
  if (!f.provider) e.provider = 'Choose your current provider.';
  if (!/^[A-Za-z0-9-]{5,20}$/.test(f.accountNumber.trim())) e.accountNumber = 'Account numbers are 5 to 20 letters or digits. Find it on your bill.';
  if (!/^\d{4,6}$/.test(f.pin)) e.pin = 'Your transfer PIN is 4 to 6 digits.';
  if (f.holderName.trim().length < 2) e.holderName = 'Enter the name on the account.';
  if (!f.consent) e.consent = 'Please confirm you own this number.';
  return e;
}

function PortPanel() {
  const port = useStore((s) => s.number.port);
  const setPort = useStore((s) => s.setPort);
  const setNumber = useStore((s) => s.setNumber);
  const [form, setForm] = useState<PortForm>({
    number: port?.number ? formatPhone(port.number) : '',
    provider: port?.provider ?? '',
    accountNumber: port?.accountNumber ?? '',
    pin: '',
    holderName: port?.holderName ?? '',
    consent: false,
  });
  const [errors, setErrors] = useState<PortErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const pinRef = useRef(''); // PIN stays in memory only, never persisted.

  // Advance the (simulated) transfer through its stages, resuming after reloads.
  useEffect(() => {
    if (!port || port.status === 'complete' || port.status === 'failed') return;
    let cancelled = false;
    (async () => {
      await latency(1300, 2000);
      if (cancelled) return;
      if (port.status === 'validating' && pinRef.current === '0000') {
        setPort({ status: 'failed', failReason: `${port.provider} says the PIN does not match their records.` });
        return;
      }
      const next = PORT_ORDER[PORT_ORDER.indexOf(port.status) + 1];
      setPort({ status: next });
      if (next === 'approved' || next === 'complete') setNumber({ done: true });
    })();
    return () => {
      cancelled = true;
    };
  }, [port, setPort, setNumber]);

  const update = <K extends keyof PortForm>(key: K, value: PortForm[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    const e = validatePort(form);
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setSubmitting(true);
    await latency();
    pinRef.current = form.pin;
    setPort({
      number: digitsOnly(form.number),
      provider: form.provider,
      accountNumber: form.accountNumber.trim(),
      holderName: form.holderName.trim(),
      status: 'submitted',
      failReason: undefined,
    });
    setSubmitting(false);
  };

  if (port) {
    const idx = port.status === 'failed' ? 1 : PORT_ORDER.indexOf(port.status) + (port.status === 'complete' ? 1 : 0);
    const steps = [
      { label: 'Request submitted', detail: `Moving ${formatPhone(port.number)} from ${port.provider}` },
      { label: `Checking with ${port.provider}`, detail: 'Matching account number and PIN' },
      { label: 'Transfer approved', detail: 'Your provider released the number' },
      { label: 'Number ready', detail: 'It switches to Nimbus when you activate' },
    ];
    return (
      <div className="panel p-5">
        <h2 className="font-bold">Number transfer</h2>
        <div className="mt-4" aria-live="polite">
          <StatusSteps steps={steps} active={idx} failed={port.status === 'failed'} />
        </div>
        {port.status === 'failed' && (
          <div className="mt-4 space-y-3">
            <Notice tone="bad" title="Transfer paused" role="alert">
              {port.failReason} Check the PIN with them and try again.
            </Notice>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => {
                setPort(null);
                setNumber({ done: false });
              }}
            >
              Edit transfer details
            </button>
          </div>
        )}
        {(port.status === 'approved' || port.status === 'complete') && (
          <p className="mt-4 text-sm text-muted">You can keep going: the last step finishes on its own.</p>
        )}
      </div>
    );
  }

  return (
    <form ref={formRef} className="panel p-5" onSubmit={submit} noValidate>
      <h2 className="font-bold">Transfer details</h2>
      <p className="mt-1 text-sm text-muted">
        Find these on your current bill or in your provider's app. Do not cancel your old service yet.
      </p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Field
          label="Mobile number"
          name="number"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          placeholder="(206) 555-0100"
          value={form.number}
          error={errors.number}
          onChange={(e) => update('number', formatPhone(digitsOnly(e.target.value)))}
        />
        <div>
          <label htmlFor="provider" className="label">
            Current provider
          </label>
          <select
            id="provider"
            name="provider"
            className="input"
            value={form.provider}
            aria-invalid={errors.provider ? true : undefined}
            aria-describedby={errors.provider ? 'provider-error' : undefined}
            onChange={(e) => update('provider', e.target.value)}
          >
            <option value="">Choose one</option>
            {OTHER_PROVIDERS.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
          {errors.provider && (
            <p id="provider-error" className="error">
              <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
              {errors.provider}
            </p>
          )}
        </div>
        <Field
          label="Account number"
          name="accountNumber"
          autoComplete="off"
          value={form.accountNumber}
          error={errors.accountNumber}
          onChange={(e) => update('accountNumber', e.target.value)}
        />
        <Field
          label="Transfer PIN"
          name="pin"
          type="password"
          inputMode="numeric"
          autoComplete="off"
          maxLength={6}
          value={form.pin}
          error={errors.pin}
          hint="Use 0000 to see a failed transfer."
          onChange={(e) => update('pin', digitsOnly(e.target.value).slice(0, 6))}
        />
        <Field
          label="Name on the account"
          name="holderName"
          autoComplete="name"
          className="sm:col-span-2"
          value={form.holderName}
          error={errors.holderName}
          onChange={(e) => update('holderName', e.target.value)}
        />
      </div>
      <div className="mt-4">
        <label className="flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            name="consent"
            className="mt-0.5 h-5 w-5 shrink-0 accent-accent"
            checked={form.consent}
            aria-invalid={errors.consent ? true : undefined}
            aria-describedby={errors.consent ? 'consent-error' : undefined}
            onChange={(e) => update('consent', e.target.checked)}
          />
          <span>I own this number and ask Nimbus to move it from my current provider.</span>
        </label>
        {errors.consent && (
          <p id="consent-error" className="error">
            <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
            {errors.consent}
          </p>
        )}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button type="submit" className="btn-ghost" disabled={submitting}>
          {submitting && <Spinner />}
          {submitting ? 'Submitting…' : 'Start transfer'}
        </button>
        <button
          type="button"
          className="btn-quiet"
          onClick={() => {
            setForm({ number: '(206) 555-0148', provider: 'Pinecone Mobile', accountNumber: 'PC-883120', pin: '2468', holderName: 'Sam Rivera', consent: true });
            setErrors({});
          }}
        >
          Fill in sample details
        </button>
      </div>
      <LiveRegion message={submitting ? 'Submitting transfer request' : ''} />
    </form>
  );
}
