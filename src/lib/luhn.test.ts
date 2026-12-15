import { describe, expect, it } from 'vitest';
import { imeiFromTac, luhnCheckDigit, luhnValid, sampleIccid } from './luhn';
import { checkCardNumber, checkCvc, checkExpiry, formatCardInput } from './cards';

describe('luhn', () => {
  it('validates known numbers', () => {
    expect(luhnValid('4242424242424242')).toBe(true);
    expect(luhnValid('4242424242424241')).toBe(false);
    expect(luhnValid('79927398713')).toBe(true);
    expect(luhnValid('')).toBe(false);
  });
  it('computes check digits', () => {
    expect(luhnCheckDigit('7992739871')).toBe('3');
  });
  it('generates valid sample SIM numbers and IMEIs', () => {
    for (let i = 0; i < 50; i++) {
      const iccid = sampleIccid();
      expect(iccid).toHaveLength(20);
      expect(iccid.startsWith('89')).toBe(true);
      expect(luhnValid(iccid)).toBe(true);
      const imei = imeiFromTac('35874211');
      expect(imei).toHaveLength(15);
      expect(luhnValid(imei)).toBe(true);
    }
  });
});

describe('test cards', () => {
  it('accepts published test numbers only', () => {
    expect(checkCardNumber('4242 4242 4242 4242').ok).toBe(true);
    expect(checkCardNumber('3782 822463 10005').ok).toBe(true);
    // Luhn-valid but not a published test number.
    const r = checkCardNumber('4111 1111 1111 1111');
    expect(r.ok).toBe(false);
    expect(checkCardNumber('4242 4242 4242 4241').ok).toBe(false);
  });
  it('checks expiry and cvc', () => {
    const now = new Date(2026, 5, 15);
    expect(checkExpiry('06 / 26', now)).toBeNull();
    expect(checkExpiry('05 / 26', now)).toMatch(/expired/);
    expect(checkExpiry('13 / 30', now)).toMatch(/Month/);
    expect(checkCvc('123', 'visa')).toBeNull();
    expect(checkCvc('123', 'amex')).not.toBeNull();
  });
  it('formats input groups', () => {
    expect(formatCardInput('4242424242424242')).toBe('4242 4242 4242 4242');
    expect(formatCardInput('378282246310005')).toBe('3782 822463 10005');
  });
});
