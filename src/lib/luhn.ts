/** Strip everything except digits. */
export const digitsOnly = (value: string) => value.replace(/\D+/g, '');

/** True when the digit string passes the Luhn (mod 10) checksum. */
export function luhnValid(digits: string): boolean {
  if (!/^\d+$/.test(digits)) return false;
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = digits.charCodeAt(i) - 48;
    if (double) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    double = !double;
  }
  return sum % 10 === 0;
}

/** Compute the check digit that makes `partial + digit` Luhn-valid. */
export function luhnCheckDigit(partial: string): string {
  for (let d = 0; d <= 9; d++) {
    if (luhnValid(partial + d)) return String(d);
  }
  throw new Error('unreachable');
}

const randomDigits = (n: number) =>
  Array.from({ length: n }, () => Math.floor(Math.random() * 10)).join('');

/** A Luhn-valid 20-digit SIM card number (ICCID-style, starts with 89 = telecom). */
export function sampleIccid(): string {
  const body = '89' + '1' + '49' + randomDigits(14); // 19 digits
  return body + luhnCheckDigit(body);
}

/** A Luhn-valid 15-digit IMEI built from an 8-digit type allocation code. */
export function imeiFromTac(tac: string): string {
  const body = tac + randomDigits(6);
  return body + luhnCheckDigit(body);
}
