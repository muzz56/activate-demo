export const money = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);

export const groupDigits = (digits: string, size = 4) =>
  digits.replace(new RegExp(`(\\d{${size}})(?=\\d)`, 'g'), '$1 ');

/** (555) 010-2368 style. */
export function formatPhone(digits: string): string {
  const d = digits.slice(0, 10);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
}

/**
 * Dates show in the account's time zone, as a carrier's bill does. The demo customers live on
 * the US west coast. A fixed zone also means the server (UTC on Vercel) and the browser render
 * the same text, so server-rendered account pages hydrate cleanly.
 */
export const ACCOUNT_TIME_ZONE = 'America/Los_Angeles';

export const accountDate = (d: Date | string, opts: Intl.DateTimeFormatOptions) =>
  new Date(d).toLocaleDateString('en-US', { ...opts, timeZone: ACCOUNT_TIME_ZONE });

export const shortDate = (iso: string) => accountDate(iso, { month: 'short', day: 'numeric', year: 'numeric' });
