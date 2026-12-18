'use client';

import { useAccount } from './AccountContext';
import { useEffect, useState, type FormEvent } from 'react';
import { useStore, type Transfer, type TransferKind, type TransferStatus } from '../../store/useStore';
import { Field, Icon, LiveRegion, Notice, Spinner } from '../../components/ui';
import { StatusSteps } from '../../components/StatusSteps';
import { LANDLINE_PROVIDERS, MOBILE_PROVIDERS } from '../../data/catalog';
import { digitsOnly } from '../../lib/luhn';
import { latency, randomId } from '../../lib/sim';
import { accountDate, formatPhone, shortDate } from '../../lib/format';
import { SectionHeader, useFlash } from './shared';

const ORDER: Record<TransferKind, TransferStatus[]> = {
  mobile: ['submitted', 'validating', 'approved', 'complete'],
  landline: ['submitted', 'validating', 'scheduled', 'complete'],
};

interface FormState {
  number: string;
  provider: string;
  accountNumber: string;
  pin: string;
  holderName: string;
  consent: boolean;
}
type Errors = Partial<Record<keyof FormState, string>>;

export function validateTransfer(kind: TransferKind, f: FormState): Errors {
  const e: Errors = {};
  if (digitsOnly(f.number).length !== 10) e.number = `Enter the 10-digit ${kind === 'mobile' ? 'mobile' : 'landline'} number.`;
  if (!f.provider) e.provider = 'Choose the previous provider.';
  if (!/^[A-Za-z0-9-]{5,20}$/.test(f.accountNumber.trim())) e.accountNumber = 'Account numbers are 5 to 20 letters or digits. Find it on your bill.';
  if (kind === 'mobile' && !/^\d{4,6}$/.test(f.pin)) e.pin = 'Your transfer PIN is 4 to 6 digits.';
  if (kind === 'landline' && f.pin && !/^\d{4,6}$/.test(f.pin)) e.pin = 'If your provider gave you a PIN, it is 4 to 6 digits.';
  if (f.holderName.trim().length < 2) e.holderName = 'Enter the name on the account.';
  if (!f.consent) e.consent = 'Confirm that you own this number.';
  return e;
}

const empty: FormState = { number: '', provider: '', accountNumber: '', pin: '', holderName: '', consent: false };

export function TransferPage() {
  const account = useAccount();
  const updateAccount = useStore((s) => s.updateAccount);
  const { flash, node } = useFlash();
  const [kind, setKind] = useState<TransferKind>('mobile');
  const [form, setForm] = useState<FormState>(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const active = account.transfers.find((t) => t.status !== 'complete' && t.status !== 'failed');
  const last = account.transfers[account.transfers.length - 1];

  // Move the simulated transfer along, one stage at a time.
  useEffect(() => {
    if (!active) return;
    let cancelled = false;
    (async () => {
      await latency(1300, 2100);
      if (cancelled) return;
      const order = ORDER[active.kind];
      let patch: Partial<Transfer>;
      if (active.status === 'validating' && !active.pinOk) patch = { status: 'failed', failReason: `${active.provider} says the PIN does not match their records.` };
      else patch = { status: order[order.indexOf(active.status) + 1] };
      updateAccount((a) => {
        const transfers = a.transfers.map((t) => (t.id === active.id ? { ...t, ...patch } : t));
        if (patch.status !== 'complete') return { ...a, transfers };
        if (active.kind === 'mobile') return { ...a, transfers, number: active.number };
        return { ...a, transfers, extraLines: [...a.extraLines, { label: 'Home phone', number: active.number }] };
      });
      if (patch.status === 'complete') flash(active.kind === 'mobile' ? `${formatPhone(active.number)} is now your Nimbus number.` : `Home phone ${formatPhone(active.number)} moved to Nimbus.`);
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active?.id, active?.status]);

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    const e = validateTransfer(kind, form);
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) {
      document.getElementById(`tr-${first}`)?.focus();
      return;
    }
    setBusy(true);
    await latency();
    const t: Transfer = {
      id: randomId('TR-', 8),
      kind,
      number: digitsOnly(form.number),
      provider: form.provider,
      accountNumber: form.accountNumber.trim(),
      holderName: form.holderName.trim(),
      status: 'submitted',
      createdAt: new Date().toISOString(),
      pinOk: form.pin !== '0000',
    };
    updateAccount((a) => ({ ...a, transfers: [...a.transfers, t] }));
    setForm(empty);
    setBusy(false);
  };

  const providers = kind === 'mobile' ? MOBILE_PROVIDERS : LANDLINE_PROVIDERS;

  return (
    <div className="space-y-6">
      <SectionHeader title="Transfer a number" intro="Bring a mobile number to this line, or move a home landline to Nimbus. Keep your old service active until the transfer finishes." />
      {node}
      {!active && last?.status === 'failed' && (
        <Notice tone="bad" title={`Transfer of ${formatPhone(last.number)} paused`} role="alert">
          {last.failReason} Check the PIN with them and submit again.
        </Notice>
      )}
      {active ? (
        <TransferStatusCard t={active} />
      ) : (
        <form className="panel p-5 sm:p-6" onSubmit={submit} noValidate>
          <div role="radiogroup" aria-label="Number type" className="seg">
            {(['mobile', 'landline'] as const).map((k) => (
              <button
                key={k}
                type="button"
                role="radio"
                aria-checked={kind === k}
                onClick={() => {
                  setKind(k);
                  setErrors({});
                }}
                className="seg-item"
              >
                {k === 'mobile' ? 'Mobile number' : 'Home landline'}
              </button>
            ))}
          </div>
          <p className="mt-3 text-sm text-muted">
            {kind === 'mobile'
              ? 'Mobile transfers usually finish in minutes. You need the transfer PIN from your old provider.'
              : 'Landline transfers are scheduled for a cut-over day, usually within 5 business days. A PIN is only needed if your provider uses one.'}
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field id="tr-number" label={kind === 'mobile' ? 'Mobile number' : 'Landline number'} type="tel" inputMode="tel" placeholder="(206) 555-0100" value={form.number} error={errors.number} onChange={(e) => set('number', formatPhone(digitsOnly(e.target.value)))} />
            <div>
              <div className="field">
                <select id="tr-provider" className="input" value={form.provider} aria-invalid={errors.provider ? true : undefined} aria-describedby={errors.provider ? 'tr-provider-error' : undefined} onChange={(e) => set('provider', e.target.value)}>
                  <option value="">Choose one</option>
                  {providers.map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
                <label htmlFor="tr-provider" className="field-label">
                  Previous provider
                </label>
              </div>
              {errors.provider && (
                <p id="tr-provider-error" className="error">
                  <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
                  {errors.provider}
                </p>
              )}
            </div>
            <Field id="tr-accountNumber" label="Account number" autoComplete="off" value={form.accountNumber} error={errors.accountNumber} onChange={(e) => set('accountNumber', e.target.value)} />
            <Field
              id="tr-pin"
              label={kind === 'mobile' ? 'Transfer PIN' : 'PIN (if you have one)'}
              type="password"
              inputMode="numeric"
              autoComplete="off"
              maxLength={6}
              value={form.pin}
              error={errors.pin}
              hint="Use 0000 to see a failed transfer."
              onChange={(e) => set('pin', digitsOnly(e.target.value).slice(0, 6))}
            />
            <Field id="tr-holderName" className="sm:col-span-2" label="Name on the account" autoComplete="name" value={form.holderName} error={errors.holderName} onChange={(e) => set('holderName', e.target.value)} />
          </div>
          <div className="mt-4">
            <label className="relative isolate flex cursor-pointer items-start gap-3 text-sm after:absolute after:inset-x-0 after:-inset-y-3 after:-z-10 after:content-['']">
              <input id="tr-consent" type="checkbox" className="check mt-0.5" checked={form.consent} aria-invalid={errors.consent ? true : undefined} aria-describedby={errors.consent ? 'tr-consent-error' : undefined} onChange={(e) => set('consent', e.target.checked)} />
              <span>I own this number and ask Nimbus to move it from my previous provider.</span>
            </label>
            {errors.consent && (
              <p id="tr-consent-error" className="error">
                <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
                {errors.consent}
              </p>
            )}
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button type="submit" className="btn-primary" disabled={busy}>
              {busy && <Spinner />}
              Start transfer
            </button>
            <button
              type="button"
              className="btn-quiet"
              onClick={() => {
                setForm({
                  number: kind === 'mobile' ? '(206) 555-0148' : '(206) 555-0182',
                  provider: kind === 'mobile' ? 'Pinecone Mobile' : 'Cedar Telephone',
                  accountNumber: kind === 'mobile' ? 'PC-883120' : 'CT-44120',
                  pin: kind === 'mobile' ? '2468' : '',
                  holderName: account.holderName,
                  consent: true,
                });
                setErrors({});
              }}
            >
              Fill in sample details
            </button>
          </div>
          <LiveRegion message={busy ? 'Submitting transfer request' : ''} />
        </form>
      )}

      {account.transfers.length > 0 && (
        <section aria-labelledby="tr-hist" className="panel p-5 sm:p-6">
          <h2 id="tr-hist" className="text-h3">
            Transfer requests
          </h2>
          <ul className="mt-3 divide-y divide-line">
            {[...account.transfers].reverse().map((t) => (
              <li key={t.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <span>
                  <span className="num font-semibold">{formatPhone(t.number)}</span>
                  <span className="text-muted">
                    {' '}
                    · {t.kind} from {t.provider} · {shortDate(t.createdAt)}
                  </span>
                </span>
                <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${t.status === 'complete' ? 'bg-success-soft text-success' : t.status === 'failed' ? 'bg-danger-soft text-danger' : 'bg-brand-soft text-brand-text'}`}>{t.status}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function TransferStatusCard({ t }: { t: Transfer }) {
  const order = ORDER[t.kind];
  const idx = order.indexOf(t.status);
  const cutover = accountDate(new Date(new Date(t.createdAt).getTime() + 3 * 86400000), { weekday: 'long', month: 'short', day: 'numeric' });
  const steps =
    t.kind === 'mobile'
      ? [
          { label: 'Request submitted', detail: `Moving ${formatPhone(t.number)} from ${t.provider}` },
          { label: `Checking with ${t.provider}`, detail: 'Matching account number and PIN' },
          { label: 'Transfer approved', detail: 'Your old provider released the number' },
          { label: 'Number active on Nimbus', detail: 'It replaces your temporary number' },
        ]
      : [
          { label: 'Request submitted', detail: `Moving landline ${formatPhone(t.number)} from ${t.provider}` },
          { label: `Checking with ${t.provider}`, detail: 'Matching the account and service address' },
          { label: 'Cut-over scheduled', detail: `${cutover}, between 9 am and noon` },
          { label: 'Landline on Nimbus', detail: 'Calls ring on your Nimbus home phone' },
        ];
  return (
    <section aria-labelledby="tr-status" className="panel p-5 sm:p-6">
      <h2 id="tr-status" className="text-h3">
        {t.kind === 'mobile' ? 'Mobile' : 'Landline'} transfer in progress
      </h2>
      <div className="mt-4" aria-live="polite">
        <StatusSteps steps={steps} active={t.status === 'failed' ? 1 : idx} failed={t.status === 'failed'} />
      </div>
      {t.status === 'failed' && (
        <div className="mt-4">
          <Notice tone="bad" title="Transfer paused" role="alert">
            {t.failReason}
          </Notice>
        </div>
      )}
    </section>
  );
}
