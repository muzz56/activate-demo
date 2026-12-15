import { KNOWN_TACS } from '../data/catalog';
import type { ImeiResult } from '../store/types';

/** Fake compatibility lookup by type allocation code (first 8 digits). */
export function lookupImei(imei: string): ImeiResult {
  const tac = imei.slice(0, 8);
  const known = KNOWN_TACS[tac];
  if (known) return { imei, ...known };
  const score = [...tac].reduce((sum, ch) => sum + Number(ch), 0);
  return score % 7 === 0
    ? { imei, model: 'Unlisted phone', compatible: false, esim: false, reason: "We couldn't confirm this phone works on our network." }
    : { imei, model: 'Unlisted 5G phone', compatible: true, esim: true };
}
