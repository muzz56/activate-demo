/**
 * Pure mapping from the API's GraphQL shapes to Activate's models, plus the account loader.
 * Shared by the browser source and the server (account layout, server actions).
 */
import { DEVICES, type Condition, type SimOption } from './catalog';
import type { CardBrand } from '../lib/cards';
import type { Account, PaymentMethod, PhoneOrder, Quote, ServerPricing } from '../store/types';
import {
  MeDocument,
  OrdersDocument,
  ReferralDocument,
  TransactionsDocument,
  UpgradeEligibilityDocument,
  UsageHistoryDocument,
  type EsimFieldsFragment,
  type MeQuery,
  type OrderFieldsFragment,
  type PaymentMethodFieldsFragment,
  type QuoteFieldsFragment,
  type TypedDocumentString,
} from './gql/graphql';
import type { LiveOrder, OrderStatus } from './source';

/** Seeded demo users on the API. Each sign-in gets a private sandbox copy for an hour after last use. */
export const DEMO = { withLine: 'alex@nimbus.example', noLine: 'jo@nimbus.example', paymentDue: 'sam@nimbus.example' };
/** The API's seeded pool of unassigned SIM cards (nimbus-api src/domain/fixtures.ts). */
export const SIM_POOL = ['89999000000000000015', '89999000000000000023', '89999000000000000031', '89999000000000000049', '89999000000000000056'];

export const dollars = (m: { cents: number } | null | undefined) => (m ? m.cents / 100 : 0);
export const cents = (n: number) => Math.round(n * 100);

export const SIM_TO_API = { esim: 'ESIM', ship: 'SHIP', have: 'HAVE_SIM' } as const;
const SIM_FROM_API: Record<string, SimOption> = { ESIM: 'esim', SHIP: 'ship', HAVE_SIM: 'have' };
export const CONDITION_TO_API = { good: 'GOOD', cracked: 'CRACKED', dead: 'DEAD' } as const;

/** Device finishes share ids with the API (midnight, glacier, carbon, obsidian), so a SKU is just the parts. */
export const skuFor = (deviceId: string, colorId: string, storageGb: number) => `${deviceId}-${colorId}-${storageGb}`.toUpperCase();

/** Old finish ids can still appear in order history. */
const LEGACY_COLOR: Record<string, string> = { dusk: 'midnight', aurora: 'glacier', ink: 'carbon', night: 'obsidian' };

/** Parses a SKU like LUMIO-ONE-PRO-GLACIER-256 back into Activate's device, colour and storage. */
function parseSku(sku: string) {
  const lower = sku.toLowerCase();
  const device = [...DEVICES].sort((a, b) => b.id.length - a.id.length).find((d) => lower.startsWith(`${d.id}-`));
  if (!device) return null;
  const [color, storage] = lower.slice(device.id.length + 1).split('-');
  return { deviceId: device.id, colorId: LEGACY_COLOR[color] ?? color, storageGb: Number(storage) };
}

const brandFromApi = (b: string): CardBrand => (b.toLowerCase().startsWith('master') ? 'mastercard' : b.toLowerCase().startsWith('am') ? 'amex' : b.toLowerCase().startsWith('dis') ? 'discover' : 'visa');

export function toPaymentMethod(pm: PaymentMethodFieldsFragment): PaymentMethod {
  return {
    token: pm.id,
    brand: brandFromApi(pm.brand),
    last4: pm.last4,
    expiry: `${String(pm.expMonth).padStart(2, '0')} / ${String(pm.expYear).slice(-2)}`,
    name: pm.holderName,
  };
}

export function toQuote(q: QuoteFieldsFragment): Quote {
  const p = q.pricing;
  const pricing: ServerPricing = {
    lines: p.lines.map((l) => ({ label: l.label, detail: l.detail ?? undefined, amount: dollars(l.amount), monthly: l.monthly })),
    discount: dollars(p.discount),
    tax: dollars(p.tax),
    dueToday: dollars(p.dueToday),
    monthly: dollars(p.monthly),
    balanceCredit: dollars(p.balanceCredit),
    promo: q.promoCode ? { code: q.promoCode, label: q.promoLabel ?? q.promoCode } : null,
  };
  return {
    id: q.id,
    planId: q.plan.id,
    simOption: q.simOption ? SIM_FROM_API[q.simOption] : 'esim',
    phoneNumber: q.phoneNumber ?? null,
    createdAt: Date.now(),
    expiresAt: new Date(q.expiresAt).getTime(),
    pricing,
  };
}

export function toEsim(e: EsimFieldsFragment) {
  return { id: e.id, status: e.status, progress: e.progress, activationCode: e.activationCode, failureReason: e.failureReason ?? null };
}

export function toLiveOrder(o: OrderFieldsFragment, transport: LiveOrder['transport']): LiveOrder {
  return { id: o.id, number: o.number, status: o.status as OrderStatus, isTerminal: o.isTerminal, esim: o.esimProfile ? toEsim(o.esimProfile) : null, transport };
}

const statusToStage = (s: string) => (s === 'SHIPPED' || s === 'READY_FOR_PICKUP' ? 1 : s === 'DELIVERED' || s === 'COMPLETED' ? 2 : 0);

type Details = {
  sku?: string;
  deviceId?: string;
  financing?: boolean;
  protection?: boolean;
  planId?: string | null;
  monthlyDeviceCents?: number;
  tradeIn?: { modelId: string; condition: string; creditCents?: number } | null;
};

export function toPhoneOrder(o: OrderFieldsFragment, fallbackPlanId: string): PhoneOrder | null {
  const d = (o.details ?? {}) as Details;
  const parsed = d.sku ? parseSku(d.sku) : null;
  if (!parsed) return null;
  const down = o.lines.find((l) => l.label === 'Down payment');
  const a = o.delivery?.address;
  return {
    id: o.id,
    number: o.number,
    placedAt: o.placedAt,
    deviceId: parsed.deviceId,
    colorId: parsed.colorId,
    storageGb: parsed.storageGb,
    financing: !!d.financing,
    downPayment: down ? dollars(down.amount) : 0,
    monthlyDevice: (d.monthlyDeviceCents ?? 0) / 100,
    dueToday: dollars(o.dueToday),
    tradeIn: d.tradeIn ? { modelId: d.tradeIn.modelId, condition: d.tradeIn.condition.toLowerCase() as Condition, credit: (d.tradeIn.creditCents ?? 0) / 100 } : null,
    planId: d.planId ?? fallbackPlanId,
    protection: !!d.protection,
    delivery:
      o.delivery?.method === 'PICKUP'
        ? { kind: 'pickup', storeId: o.delivery.store?.id ?? 'harbor' }
        : { kind: 'ship', address: { name: a?.name ?? '', line1: a?.line1 ?? '', line2: a?.line2 ?? '', city: a?.city ?? '', state: a?.state ?? '', zip: a?.zip ?? '' } },
    // Orders read back from history that already completed count as fully done.
    stage: o.status === 'COMPLETED' ? 3 : statusToStage(o.status),
    status: o.status as OrderStatus,
    transfer: 'idle',
  };
}

type Me = NonNullable<MeQuery['me']>;

export function toAccount(me: Me, extra: { txns: Account['transactions']; history: Account['usageHistory']; orders: PhoneOrder[]; eligibility: { eligible: boolean; reason: string | null; owed: number | null }; referral: Account['referral'] }): Account {
  const acct = me.account;
  const sub = acct?.subscriptions.find((s) => s.status !== 'CANCELLED') ?? acct?.subscriptions[0];
  const pm = me.paymentMethods.find((p) => p.isDefault) ?? me.paymentMethods[0];
  const card: PaymentMethod = pm ? toPaymentMethod(pm) : { token: '', brand: 'visa', last4: '····', expiry: '', name: me.name };
  const owedOrCredit = dollars(acct?.balance);
  const phone = sub?.device ?? null;
  const lastShip = [...extra.orders].reverse().find((o) => o.delivery.kind === 'ship');
  return {
    email: me.email,
    holderName: me.name,
    number: sub?.phoneNumber ?? '',
    planId: sub?.plan.id ?? 'breeze',
    pendingPlanId: sub?.pendingPlan?.id ?? null,
    status: acct?.status === 'PAYMENT_DUE' ? 'payment_due' : acct?.status === 'SUSPENDED' ? 'suspended' : 'active',
    autopay: !!acct?.autopay,
    card,
    // The API's balance is positive when money is owed; Activate shows credit as balance.
    balance: Math.max(0, -owedOrCredit),
    joinedAt: sub?.activatedAt ?? new Date().toISOString(),
    cycleStart: sub?.cycleStart ?? new Date().toISOString(),
    device: phone
      ? {
          name: phone.device.name,
          detail: [phone.storageLabel, phone.color?.name].filter(Boolean).join(', '),
          // The upgrade check's payoff figure wins; the line's own financing is the fallback.
          financingLeft: extra.eligibility.owed ?? (phone.financing ? dollars(phone.financing.remaining) : 0),
          monthly: phone.financing ? dollars(phone.financing.monthlyPayment) : 0,
        }
      : { name: 'Your current phone', detail: '', financingLeft: extra.eligibility.owed ?? 0, monthly: 0 },
    usage: {
      dataGb: Math.round((sub?.usage.data.used ?? 0) * 10) / 10,
      minutes: Math.round(sub?.usage.minutes.used ?? 0),
      texts: Math.round(sub?.usage.texts.used ?? 0),
      hotspotGb: Math.round((sub?.usage.hotspot.used ?? 0) * 10) / 10,
    },
    addOns: (sub?.addOns ?? []).map((o) => ({ id: o.id, addOnId: o.addOn.id, purchasedAt: o.purchasedAt, used: o.used })),
    cart: [],
    transactions: extra.txns,
    usageHistory: extra.history,
    promos: [],
    usedCodes: [],
    referral: extra.referral,
    transfers: [],
    address: lastShip && lastShip.delivery.kind === 'ship' ? lastShip.delivery.address : null,
    orders: extra.orders,
    protection: extra.orders.some((o) => o.protection),
    extraLines: [],
    source: 'api',
    upgradeCheck: { eligible: extra.eligibility.eligible, reason: extra.eligibility.reason },
  };
}


/** Anything that can run a typed document: the browser's BFF client or the server's session client. */
export type Requester = <R, V>(doc: TypedDocumentString<R, V>, variables?: V) => Promise<R>;

/** Everything the account area shows, in one round of parallel queries. */
export async function loadMe(request: Requester): Promise<Account | null> {
  const [me, txns, history, orders, elig, referral] = await Promise.all([
    request(MeDocument),
    request(TransactionsDocument, { first: 60 }),
    request(UsageHistoryDocument, { days: 45 }),
    request(OrdersDocument, { first: 20, type: 'UPGRADE' }),
    request(UpgradeEligibilityDocument).catch(() => null),
    request(ReferralDocument).catch(() => null),
  ]);
  if (!me.me) return null;
  const planId = me.me.account?.subscriptions[0]?.plan.id ?? 'breeze';
  const phoneOrders = (orders.me?.orders.edges ?? [])
    .map((e) => toPhoneOrder(e.node, planId))
    .filter((o): o is PhoneOrder => !!o)
    .reverse();
  const ref = referral?.me?.referral;
  return toAccount(me.me, {
    txns: (txns.me?.account?.transactions.edges ?? []).map(({ node: t }) => ({ id: t.id, date: t.createdAt, description: t.description, amount: dollars(t.amount), method: t.method })).reverse(),
    history: (history.me?.account?.subscriptions[0]?.usageHistory ?? []).map((d) => ({ date: new Date(d.date).toISOString(), dataGb: d.dataGb, minutes: d.minutes, texts: d.texts })),
    orders: phoneOrders,
    eligibility: { eligible: !!elig?.upgradeEligibility.eligible, reason: elig?.upgradeEligibility.reason ?? null, owed: elig?.upgradeEligibility.devicePaymentsLeft ? dollars(elig.upgradeEligibility.devicePaymentsLeft) : null },
    referral: { code: ref?.code ?? '', joined: ref?.joined ?? 0 },
  });
}
