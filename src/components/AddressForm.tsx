'use client';

import { useState, type FormEvent, type ReactNode } from 'react';
import { Field, Icon, Spinner } from './ui';
import { US_STATES } from '../data/catalog';
import { digitsOnly } from '../lib/luhn';
import type { Address } from '../store/types';

type Errors = Partial<Record<keyof Address, string>>;

export function validateAddress(a: Address): Errors {
  const e: Errors = {};
  if (a.name.trim().length < 2) e.name = 'Enter the name for delivery.';
  if (a.line1.trim().length < 4) e.line1 = 'Enter a street address.';
  if (a.city.trim().length < 2) e.city = 'Enter a city.';
  if (!a.state) e.state = 'Choose a state.';
  if (!/^\d{5}$/.test(a.zip)) e.zip = 'ZIP code is 5 digits.';
  return e;
}

export const emptyAddress: Address = { name: '', line1: '', line2: '', city: '', state: '', zip: '' };
export const sampleAddress = (name: string): Address => ({ name: name || 'Sam Rivera', line1: '1500 Alder Street', line2: 'Apt 4', city: 'Seattle', state: 'WA', zip: '98101' });

export function AddressForm({
  initial,
  onSubmit,
  submitLabel,
  footer,
  idPrefix = 'addr',
}: {
  initial: Address;
  onSubmit: (a: Address) => void | Promise<void>;
  submitLabel: ReactNode;
  footer?: ReactNode;
  idPrefix?: string;
}) {
  const [a, setA] = useState<Address>(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const set = (k: keyof Address, v: string) => {
    setA((x) => ({ ...x, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };
  const submit = (ev: FormEvent) => {
    ev.preventDefault();
    const e = validateAddress(a);
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) {
      document.getElementById(`${idPrefix}-${first}`)?.focus();
      return;
    }
    const pending = onSubmit(a);
    if (pending) {
      setBusy(true);
      void pending.finally(() => setBusy(false));
    }
  };
  return (
    <form onSubmit={submit} noValidate>
      <div className="grid gap-4 sm:grid-cols-6">
        <Field id={`${idPrefix}-name`} className="sm:col-span-6" label="Full name" autoComplete="name" value={a.name} error={errors.name} onChange={(e) => set('name', e.target.value)} />
        <Field id={`${idPrefix}-line1`} className="sm:col-span-4" label="Street address" autoComplete="address-line1" value={a.line1} error={errors.line1} onChange={(e) => set('line1', e.target.value)} />
        <Field id={`${idPrefix}-line2`} className="sm:col-span-2" label="Apt or suite (optional)" autoComplete="address-line2" value={a.line2} onChange={(e) => set('line2', e.target.value)} />
        <Field id={`${idPrefix}-city`} className="sm:col-span-3" label="City" autoComplete="address-level2" value={a.city} error={errors.city} onChange={(e) => set('city', e.target.value)} />
        <div className="sm:col-span-1">
          <div className="field">
          <select
            id={`${idPrefix}-state`}
            className="input"
            autoComplete="address-level1"
            value={a.state}
            aria-invalid={errors.state ? true : undefined}
            aria-describedby={errors.state ? `${idPrefix}-state-error` : undefined}
            onChange={(e) => set('state', e.target.value)}
          >
            <option value="">–</option>
            {US_STATES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <label htmlFor={`${idPrefix}-state`} className="field-label">
            State
          </label>
          </div>
          {errors.state && (
            <p id={`${idPrefix}-state-error`} className="error">
              <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
              {errors.state}
            </p>
          )}
        </div>
        <Field id={`${idPrefix}-zip`} className="sm:col-span-2" label="ZIP code" inputMode="numeric" autoComplete="postal-code" value={a.zip} error={errors.zip} onChange={(e) => set('zip', digitsOnly(e.target.value).slice(0, 5))} />
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button type="submit" className="btn-primary" disabled={busy}>
          {busy && <Spinner />}
          {submitLabel}
        </button>
        <button
          type="button"
          className="btn-quiet"
          onClick={() => {
            setA(sampleAddress(a.name));
            setErrors({});
          }}
        >
          Fill in a sample address
        </button>
        {footer}
      </div>
    </form>
  );
}
