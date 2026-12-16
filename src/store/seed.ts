import { randomId } from '../lib/sim';
import type { Account, DayUsage, PaymentMethod, Txn } from './types';
import { planById } from '../data/catalog';
import { brandName } from '../lib/cards';

const DAY = 86400000;
export const CYCLE_DAYS = 30;

const iso = (t: number) => new Date(t).toISOString();

function usageDays(start: number, days: number, scale: number): DayUsage[] {
  const out: DayUsage[] = [];
  for (let i = 0; i < days; i++) {
    out.push({
      date: iso(start + i * DAY),
      dataGb: Math.round((0.4 + Math.random() * 1.6) * scale * 10) / 10,
      minutes: Math.floor(5 + Math.random() * 30),
      texts: Math.floor(10 + Math.random() * 50),
    });
  }
  return out;
}

const totals = (days: DayUsage[]) => ({
  dataGb: Math.round(days.reduce((s, d) => s + d.dataGb, 0) * 10) / 10,
  minutes: days.reduce((s, d) => s + d.minutes, 0),
  texts: days.reduce((s, d) => s + d.texts, 0),
  hotspotGb: 0,
});

export const newNumber = () => `206555${'01'}${String(Math.floor(Math.random() * 100)).padStart(2, '0')}`;

/** A brand-new line. Usage is simulated so the dashboard has something to show. */
export function seedNewAccount(args: {
  number?: string | null;
  email: string;
  name: string;
  planId: string;
  card: PaymentMethod;
  autopay: boolean;
  orderTotal: number;
  orderId: string;
  voucher: number;
  deviceName: string;
  deviceMonthly: number;
}): Account {
  const now = Date.now();
  const cycleStart = now - 8 * DAY;
  const plan = planById(args.planId);
  const days = usageDays(cycleStart, 8, plan?.dataGb && plan.dataGb < 10 ? 0.2 : 1);
  const txns: Txn[] = [
    { id: args.orderId, date: iso(now), description: 'Activation order', amount: args.orderTotal, method: `${brandName[args.card.brand]} •••• ${args.card.last4}` },
  ];
  if (args.voucher) txns.push({ id: randomId('VC-', 8), date: iso(now), description: 'Voucher VOUCHER25', amount: -args.voucher, method: 'Balance' });
  return {
    email: args.email,
    holderName: args.name,
    number: args.number || newNumber(),
    planId: args.planId,
    pendingPlanId: null,
    status: 'active',
    autopay: args.autopay,
    card: args.card,
    balance: args.voucher,
    joinedAt: iso(now),
    cycleStart: iso(cycleStart),
    device: { name: args.deviceName, detail: '', financingLeft: Math.round(args.deviceMonthly * 23 * 100) / 100, monthly: args.deviceMonthly },
    usage: totals(days),
    addOns: [],
    cart: [],
    transactions: txns,
    usageHistory: days,
    promos: [],
    usedCodes: args.voucher ? ['VOUCHER25'] : [],
    referral: { code: randomId('', 6), joined: 0 },
    transfers: [],
    address: null,
    orders: [],
    protection: false,
    extraLines: [],
  };
}

/** A long-standing customer, used when someone signs in as an existing line. */
export function seedExistingAccount(email: string, name: string): Account {
  const now = Date.now();
  const cycleStart = now - 17 * DAY;
  const days = usageDays(now - 45 * DAY, 46, 1);
  const cycleDays = days.filter((d) => new Date(d.date).getTime() >= cycleStart);
  const card: PaymentMethod = { token: 'tok_test_seed', brand: 'visa', last4: '4242', expiry: '09 / 29', name };
  const txns: Txn[] = [];
  for (let m = 13; m >= 0; m--) {
    txns.push({
      id: randomId('RN-', 8),
      date: iso(cycleStart - m * CYCLE_DAYS * DAY),
      description: 'Breeze plan renewal',
      amount: 37.45,
      method: 'Visa •••• 4242',
    });
    if (m === 9) txns.push({ id: randomId('AO-', 8), date: iso(cycleStart - m * CYCLE_DAYS * DAY + 6 * DAY), description: '5 GB data top-up', amount: 10.7, method: 'Visa •••• 4242' });
    if (m === 4) txns.push({ id: randomId('AO-', 8), date: iso(cycleStart - m * CYCLE_DAYS * DAY + 11 * DAY), description: 'Roam day pass', amount: 7.49, method: 'Balance' });
  }
  return {
    email,
    holderName: name,
    number: '2065550173',
    planId: 'breeze',
    pendingPlanId: null,
    status: 'active',
    autopay: true,
    card,
    balance: 12.5,
    joinedAt: iso(now - 26 * 30 * DAY),
    cycleStart: iso(cycleStart),
    device: { name: 'Lumio One (2023)', detail: '128 GB, Dusk', financingLeft: 0, monthly: 0 },
    usage: { ...totals(cycleDays), hotspotGb: 1.8 },
    addOns: [
      { id: randomId('AO-', 8), addOnId: 'intl-300', purchasedAt: iso(cycleStart + 2 * DAY), used: 112 },
      { id: randomId('AO-', 8), addOnId: 'roam-day', purchasedAt: iso(cycleStart + 3 * DAY), used: 0 },
    ],
    cart: [],
    transactions: txns,
    usageHistory: days,
    promos: [{ id: 'p1', code: 'LOYAL5', title: '$5 off your next 3 bills', detail: 'Thanks for 2 years with Nimbus.', remaining: 2 }],
    usedCodes: ['LOYAL5'],
    referral: { code: 'ALEX7Q', joined: 2 },
    transfers: [],
    address: { name, line1: '1500 Alder Street', line2: 'Apt 4', city: 'Seattle', state: 'WA', zip: '98101' },
    orders: [],
    protection: false,
    extraLines: [],
  };
}
