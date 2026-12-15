import { digitsOnly, luhnValid } from './luhn';

export type CardBrand = 'visa' | 'mastercard' | 'amex' | 'discover';

export type TestCardOutcome =
  | { kind: 'success' }
  | { kind: 'decline'; message: string };

interface TestCard {
  number: string;
  brand: CardBrand;
  outcome: TestCardOutcome;
  label: string;
}

/**
 * Publicly documented payment-processor test numbers. Only these are accepted:
 * the demo never sees, stores or sends a real card number.
 */
export const TEST_CARDS: TestCard[] = [
  { number: '4242424242424242', brand: 'visa', outcome: { kind: 'success' }, label: 'Visa · succeeds' },
  { number: '4000056655665556', brand: 'visa', outcome: { kind: 'success' }, label: 'Visa debit · succeeds' },
  { number: '5555555555554444', brand: 'mastercard', outcome: { kind: 'success' }, label: 'Mastercard · succeeds' },
  { number: '2223003122003222', brand: 'mastercard', outcome: { kind: 'success' }, label: 'Mastercard (2-series) · succeeds' },
  { number: '378282246310005', brand: 'amex', outcome: { kind: 'success' }, label: 'Amex · succeeds' },
  { number: '6011111111111117', brand: 'discover', outcome: { kind: 'success' }, label: 'Discover · succeeds' },
  {
    number: '4000000000000002',
    brand: 'visa',
    outcome: { kind: 'decline', message: 'Your card was declined. Try a different test card.' },
    label: 'Visa · always declined',
  },
  {
    number: '4000000000009995',
    brand: 'visa',
    outcome: { kind: 'decline', message: 'Insufficient funds on this card. Try a different test card.' },
    label: 'Visa · insufficient funds',
  },
];

export function detectBrand(digits: string): CardBrand | null {
  if (/^4/.test(digits)) return 'visa';
  if (/^(5[1-5]|2[2-7])/.test(digits)) return 'mastercard';
  if (/^3[47]/.test(digits)) return 'amex';
  if (/^6(011|5)/.test(digits)) return 'discover';
  return null;
}

export const brandName: Record<CardBrand, string> = {
  visa: 'Visa',
  mastercard: 'Mastercard',
  amex: 'American Express',
  discover: 'Discover',
};

export type CardCheck =
  | { ok: true; card: TestCard }
  | { ok: false; error: string };

export function checkCardNumber(raw: string): CardCheck {
  const digits = digitsOnly(raw);
  if (!digits) return { ok: false, error: 'Enter a card number.' };
  const brand = detectBrand(digits);
  const expected = brand === 'amex' ? 15 : 16;
  if (digits.length < expected) return { ok: false, error: `Card number should be ${expected} digits.` };
  if (!luhnValid(digits)) return { ok: false, error: 'That card number is not valid. Check for typos.' };
  const card = TEST_CARDS.find((c) => c.number === digits);
  if (!card) {
    return {
      ok: false,
      error: 'Test mode only accepts published test cards, such as 4242 4242 4242 4242. Never enter a real card here.',
    };
  }
  return { ok: true, card };
}

/** MM / YY; must be this month or later. */
export function checkExpiry(raw: string, now = new Date()): string | null {
  const m = raw.match(/^\s*(\d{2})\s*\/\s*(\d{2})\s*$/);
  if (!m) return 'Use MM / YY.';
  const month = Number(m[1]);
  const year = 2000 + Number(m[2]);
  if (month < 1 || month > 12) return 'Month must be 01 to 12.';
  const lastDay = new Date(year, month, 0, 23, 59, 59);
  if (lastDay < now) return 'This card has expired.';
  return null;
}

export function checkCvc(raw: string, brand: CardBrand | null): string | null {
  const need = brand === 'amex' ? 4 : 3;
  return new RegExp(`^\\d{${need}}$`).test(raw) ? null : `CVC is ${need} digits.`;
}

/** Card groups as typed: 4-4-4-4, or 4-6-5 for Amex. */
export function formatCardInput(raw: string): string {
  const digits = digitsOnly(raw);
  if (detectBrand(digits) === 'amex') {
    const d = digits.slice(0, 15);
    return [d.slice(0, 4), d.slice(4, 10), d.slice(10)].filter(Boolean).join(' ');
  }
  return digits.slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function formatExpiryInput(raw: string, previous: string): string {
  const d = digitsOnly(raw).slice(0, 4);
  // Let backspace remove the slash naturally.
  if (raw.length < previous.length && previous.endsWith(' / ')) return d.slice(0, 1);
  if (d.length >= 3) return `${d.slice(0, 2)} / ${d.slice(2)}`;
  if (d.length === 2) return `${d} / `;
  return d;
}
