'use client';

import { useRef, useState } from 'react';
import { Field, Icon } from './ui';
import {
  TEST_CARDS,
  brandName,
  checkCardNumber,
  checkCvc,
  checkExpiry,
  detectBrand,
  formatCardInput,
  formatExpiryInput,
  type CardBrand,
} from '../lib/cards';
import { digitsOnly } from '../lib/luhn';
import { latency, randomId } from '../lib/sim';
import type { PaymentMethod } from '../store/useStore';

export interface CardFormValues {
  name: string;
  number: string;
  expiry: string;
  cvc: string;
  zip: string;
}

type Errors = Partial<Record<keyof CardFormValues, string>>;

export const emptyCard: CardFormValues = { name: '', number: '', expiry: '', cvc: '', zip: '' };

export function validateCard(v: CardFormValues): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = 'Enter the name on the card.';
  const num = checkCardNumber(v.number);
  if (!num.ok) e.number = num.error;
  const exp = checkExpiry(v.expiry);
  if (exp) e.expiry = exp;
  const cvc = checkCvc(v.cvc, detectBrand(digitsOnly(v.number)));
  if (cvc) e.cvc = cvc;
  if (!/^\d{5}$/.test(v.zip)) e.zip = 'ZIP code is 5 digits.';
  return e;
}

/**
 * Pretend tokenization: in a real integration the card details would go to the
 * processor's hosted fields and only a token would come back. Here nothing leaves
 * the browser, and only brand, last 4 and expiry are kept.
 */
export async function tokenize(v: CardFormValues): Promise<{ ok: true; payment: PaymentMethod } | { ok: false; error: string }> {
  await latency(600, 1000);
  const check = checkCardNumber(v.number);
  if (!check.ok) return { ok: false, error: check.error };
  await latency(700, 1300);
  if (check.card.outcome.kind === 'decline') return { ok: false, error: check.card.outcome.message };
  return {
    ok: true,
    payment: {
      token: randomId('tok_test_', 18).toLowerCase(),
      brand: check.card.brand,
      last4: check.card.number.slice(-4),
      expiry: v.expiry,
      name: v.name.trim(),
    },
  };
}

export function useCardForm() {
  const [values, setValues] = useState<CardFormValues>(emptyCard);
  const [errors, setErrors] = useState<Errors>({});
  const ref = useRef<HTMLDivElement>(null);

  const validate = () => {
    const e = validateCard(values);
    setErrors(e);
    const first = (Object.keys(e) as (keyof CardFormValues)[])[0];
    if (first) ref.current?.querySelector<HTMLElement>(`[name="card-${first}"]`)?.focus();
    return !first;
  };
  return { values, setValues, errors, setErrors, validate, ref };
}

const BrandMark = ({ brand }: { brand: CardBrand | null }) =>
  brand ? (
    <span className="rounded-md bg-raised px-1.5 py-0.5 num text-[11px] font-bold text-ink">{brand === 'mastercard' ? 'MC' : brand}</span>
  ) : (
    <Icon name="card" className="h-5 w-5 text-muted" />
  );

export function CardFields({ form }: { form: ReturnType<typeof useCardForm> }) {
  const { values, setValues, errors, setErrors, ref } = form;
  const brand = detectBrand(digitsOnly(values.number));
  const set = (key: keyof CardFormValues, value: string) => {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  return (
    <div ref={ref}>
      <div className="grid gap-4 sm:grid-cols-6">
        <Field
          className="sm:col-span-6"
          label="Name on card"
          name="card-name"
          autoComplete="off"
          value={values.name}
          error={errors.name}
          onChange={(e) => set('name', e.target.value)}
        />
        <Field
          className="sm:col-span-6"
          label="Card number"
          name="card-number"
          inputMode="numeric"
          autoComplete="off"
          placeholder="4242 4242 4242 4242"
          value={values.number}
          error={errors.number}
          trailing={<BrandMark brand={brand} />}
          aria-label={`Card number${brand ? `, ${brandName[brand]}` : ''}`}
          onChange={(e) => set('number', formatCardInput(e.target.value))}
        />
        <Field
          className="sm:col-span-2"
          label="Expiry"
          name="card-expiry"
          inputMode="numeric"
          autoComplete="off"
          placeholder="MM / YY"
          value={values.expiry}
          error={errors.expiry}
          onChange={(e) => set('expiry', formatExpiryInput(e.target.value, values.expiry))}
        />
        <Field
          className="sm:col-span-2"
          label="CVC"
          name="card-cvc"
          inputMode="numeric"
          autoComplete="off"
          placeholder={brand === 'amex' ? '4 digits' : '3 digits'}
          value={values.cvc}
          error={errors.cvc}
          onChange={(e) => set('cvc', digitsOnly(e.target.value).slice(0, brand === 'amex' ? 4 : 3))}
        />
        <Field
          className="sm:col-span-2"
          label="ZIP code"
          name="card-zip"
          inputMode="numeric"
          autoComplete="off"
          value={values.zip}
          error={errors.zip}
          onChange={(e) => set('zip', digitsOnly(e.target.value).slice(0, 5))}
        />
      </div>
      <details className="group mt-5 rounded-md bg-sunken text-sm">
        <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-2 rounded-md px-4 font-semibold [&::-webkit-details-marker]:hidden">
          Test cards you can use
          <Icon name="chevronDown" className="h-4 w-4 text-muted transition-transform duration-base group-open:rotate-180" />
        </summary>
        <div className="px-4 pb-4">
        <p className="text-muted">Any future expiry, any CVC and any 5-digit ZIP. Pick one to fill it in.</p>
        <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
          {TEST_CARDS.map((c) => (
            <li key={c.number}>
              <button
                type="button"
                className="flex w-full flex-col rounded-sm border border-line bg-surface px-3 py-2 text-left transition-colors duration-fast hover:border-line-strong"
                onClick={() => {
                  const yy = String((new Date().getFullYear() + 3) % 100).padStart(2, '0');
                  setValues((v) => ({
                    name: v.name || 'Diego Alvarez',
                    number: formatCardInput(c.number),
                    expiry: `12 / ${yy}`,
                    cvc: c.brand === 'amex' ? '1234' : '123',
                    zip: v.zip || '98101',
                  }));
                  setErrors({});
                }}
              >
                <span className="num text-sm font-medium">{formatCardInput(c.number)}</span>
                <span className="text-caption text-muted">{c.label}</span>
              </button>
            </li>
          ))}
        </ul>
        </div>
      </details>
    </div>
  );
}
