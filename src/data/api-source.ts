import type { CardFormValues } from '../components/CardFields';
import { DEVICES, deviceById, storageLabel, type Condition, type SimOption } from './catalog';
import type { CardBrand } from '../lib/cards';
import { digitsOnly } from '../lib/luhn';
import type { Account, Address, Flow, PaymentMethod, PhoneOrder, Quote, ServerPricing } from '../store/types';
import { ApiError, createClient, friendlyError, tokenStore, type NimbusClient } from './client';
import {
  AddPaymentMethodDocument,
  ApplyPromoCodeDocument,
  CheckDeviceDocument,
  CheckSimDocument,
  FinancingQuoteDocument,
  MeDocument,
  OrderDocument,
  OrderUpdatedDocument,
  OrdersDocument,
  PlaceUpgradeOrderDocument,
  ReferralDocument,
  RemovePromoCodeDocument,
  RequestSignInCodeDocument,
  ResetDemoDataDocument,
  RetryEsimInstallDocument,
  SelectSimDocument,
  SetAutopayDocument,
  SetQuotePaymentMethodDocument,
  SetShippingAddressDocument,
  SignOutDocument,
  StartActivationDocument,
  SubmitActivationDocument,
  TradeInQuoteDocument,
  TransactionsDocument,
  UpgradeEligibilityDocument,
  UsageHistoryDocument,
  VerifySignInCodeDocument,
  type EsimFieldsFragment,
  type MeQuery,
  type OrderFieldsFragment,
  type PaymentMethodFieldsFragment,
  type QuoteFieldsFragment,
} from './gql/graphql';
import { fail, ok, type LiveOrder, type NimbusSource, type OrderStatus, type Result } from './source';

/** Seeded demo users on the API. Signing in as one resets it, so every visitor starts from the same story. */
const DEMO = { withLine: 'alex@nimbus.example', noLine: 'jo@nimbus.example', paymentDue: 'sam@nimbus.example' };
const DEMO_EMAILS = new Set(Object.values(DEMO));
/** The API's seeded pool of unassigned SIM cards (nimbus-api src/domain/fixtures.ts). */
const SIM_POOL = ['89999000000000000015', '89999000000000000023', '89999000000000000031', '89999000000000000049', '89999000000000000056'];

const dollars = (m: { cents: number } | null | undefined) => (m ? m.cents / 100 : 0);
const cents = (n: number) => Math.round(n * 100);

const SIM_TO_API = { esim: 'ESIM', ship: 'SHIP', have: 'HAVE_SIM' } as const;
const SIM_FROM_API: Record<string, SimOption> = { ESIM: 'esim', SHIP: 'ship', HAVE_SIM: 'have' };
const CONDITION_TO_API = { good: 'GOOD', cracked: 'CRACKED', dead: 'DEAD' } as const;

/**
 * Activate renamed some device finishes for the brand palette; the API still uses the
 * original colour ids in its SKUs. Map ours to theirs (and back) by device.
 */
const COLOR_TO_API: Record<string, Record<string, string>> = {
  'lumio-one': { midnight: 'dusk' },
  'lumio-one-pro': { glacier: 'aurora' },
  'vela-5-plus': { carbon: 'ink' },
  'kestrel-fold': { obsidian: 'night' },
};
const apiColor = (deviceId: string, colorId: string) => COLOR_TO_API[deviceId]?.[colorId] ?? colorId;
const localColor = (deviceId: string, apiColorId: string) =>
  Object.entries(COLOR_TO_API[deviceId] ?? {}).find(([, v]) => v === apiColorId)?.[0] ?? apiColorId;
export const skuFor = (deviceId: string, colorId: string, storageGb: number) => `${deviceId}-${apiColor(deviceId, colorId)}-${storageGb}`.toUpperCase();

/** Parses a SKU like LUMIO-ONE-PRO-AURORA-256 back into Activate's device, colour and storage. */
function parseSku(sku: string) {
  const lower = sku.toLowerCase();
  const device = [...DEVICES].sort((a, b) => b.id.length - a.id.length).find((d) => lower.startsWith(`${d.id}-`));
  if (!device) return null;
  const [color, storage] = lower.slice(device.id.length + 1).split('-');
  return { deviceId: device.id, colorId: localColor(device.id, color), storageGb: Number(storage) };
}

const brandFromApi = (b: string): CardBrand => (b.toLowerCase().startsWith('master') ? 'mastercard' : b.toLowerCase().startsWith('am') ? 'amex' : b.toLowerCase().startsWith('dis') ? 'discover' : 'visa');

function toPaymentMethod(pm: PaymentMethodFieldsFragment): PaymentMethod {
  return {
    token: pm.id,
    brand: brandFromApi(pm.brand),
    last4: pm.last4,
    expiry: `${String(pm.expMonth).padStart(2, '0')} / ${String(pm.expYear).slice(-2)}`,
    name: pm.holderName,
  };
}

function toQuote(q: QuoteFieldsFragment): Quote {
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
    createdAt: Date.now(),
    expiresAt: new Date(q.expiresAt).getTime(),
    pricing,
  };
}

function toEsim(e: EsimFieldsFragment) {
  return { id: e.id, status: e.status, progress: e.progress, activationCode: e.activationCode, failureReason: e.failureReason ?? null };
}

function toLiveOrder(o: OrderFieldsFragment, transport: LiveOrder['transport']): LiveOrder {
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

function toPhoneOrder(o: OrderFieldsFragment, fallbackPlanId: string): PhoneOrder | null {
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

function toAccount(me: Me, extra: { txns: Account['transactions']; history: Account['usageHistory']; orders: PhoneOrder[]; eligibility: { eligible: boolean; reason: string | null; owed: number }; referral: Account['referral'] }): Account {
  const acct = me.account;
  const sub = acct?.subscriptions.find((s) => s.status !== 'CANCELLED') ?? acct?.subscriptions[0];
  const pm = me.paymentMethods.find((p) => p.isDefault) ?? me.paymentMethods[0];
  const card: PaymentMethod = pm ? toPaymentMethod(pm) : { token: '', brand: 'visa', last4: '····', expiry: '', name: me.name };
  const owedOrCredit = dollars(acct?.balance);
  const latest = [...extra.orders].reverse().find((o) => o.stage >= 2);
  const latestDevice = latest ? deviceById(latest.deviceId) : null;
  const latestColor = latestDevice?.colors.find((c) => c.id === latest?.colorId);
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
    device: latestDevice
      ? { name: latestDevice.name, detail: `${storageLabel(latest!.storageGb)}, ${latestColor?.name ?? ''}`, financingLeft: extra.eligibility.owed, monthly: latest!.monthlyDevice }
      : { name: 'Your current phone', detail: '', financingLeft: extra.eligibility.owed, monthly: 0 },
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

/** Business outcomes come back as a union; anything that isn't the success type carries a message. */
function userError(r: { __typename: string }): Result<never> {
  const e = r as { __typename: string; message?: string };
  return fail(e.message ?? 'That didn’t work. Try again.', e.__typename);
}

async function guard<T>(fn: () => Promise<Result<T>>): Promise<Result<T>> {
  try {
    return await fn();
  } catch (e) {
    return fail(friendlyError(e), e instanceof ApiError ? e.code : undefined);
  }
}

export function createApiSource(uri: string, opts: { onSignedOut: () => void; realtime: 'sse' | 'poll' }): NimbusSource {
  const client: NimbusClient = createClient(uri, opts.onSignedOut);
  const base = uri.replace(/\/graphql$/, '');

  /** Quotes whose charge was declined (see submitActivation). */
  const declinedQuotes = new Set<string>();

  /** The same plan, SIM, address and promo on a new quote; returns its id. */
  async function rebuildQuote(flow: Flow): Promise<Result<string>> {
    if (!flow.planId || !flow.sim.option) return fail('Your quote is missing. Choose your SIM again.', 'QuoteExpiredError');
    const started = (await client.request(StartActivationDocument, { input: { planId: flow.planId } })).startActivation;
    if (started.__typename !== 'Quote') return userError(started);
    const option = flow.sim.option;
    const sel = (await client.request(SelectSimDocument, { input: { quoteId: started.id, option: SIM_TO_API[option], iccid: option === 'have' ? flow.sim.iccid : null } })).selectSim;
    if (sel.__typename !== 'Quote') return userError(sel);
    if (option === 'ship' && flow.address) {
      const a = flow.address;
      const ship = (await client.request(SetShippingAddressDocument, {
        input: { quoteId: started.id, address: { name: a.name, line1: a.line1, line2: a.line2 || null, city: a.city, state: a.state, zip: a.zip } },
      })).setShippingAddress;
      if (ship.__typename !== 'Quote') return userError(ship);
    }
    if (flow.promoCode) {
      const promo = (await client.request(ApplyPromoCodeDocument, { input: { quoteId: started.id, code: flow.promoCode } })).applyPromoCode;
      if (promo.__typename !== 'Quote') return userError(promo);
    }
    return ok(started.id);
  }

  async function signIn(email: string, code: string, name?: string) {
    const res = await client.request(VerifySignInCodeDocument, { email, code, name: name || null });
    const r = res.verifySignInCode;
    if (r.__typename !== 'AuthPayload') {
      const attempts = r.__typename === 'InvalidSignInCodeError' ? r.attemptsLeft : null;
      return fail(attempts != null ? `That code doesn't match. ${attempts} ${attempts === 1 ? 'try' : 'tries'} left.` : r.message, r.__typename);
    }
    tokenStore.set({ accessToken: r.accessToken, refreshToken: r.refreshToken });
    // Seeded demo users are shared, so start each visit from their seeded story.
    if (DEMO_EMAILS.has(email)) await client.request(ResetDemoDataDocument);
    return ok({ name: r.customer.name, isNew: r.isNewCustomer });
  }

  async function loadMe(): Promise<Account> {
    const [me, txns, history, orders, elig, referral] = await Promise.all([
      client.request(MeDocument),
      client.request(TransactionsDocument, { first: 60 }),
      client.request(UsageHistoryDocument, { days: 45 }),
      client.request(OrdersDocument, { first: 20, type: 'UPGRADE' }),
      client.request(UpgradeEligibilityDocument).catch(() => null),
      client.request(ReferralDocument).catch(() => null),
    ]);
    if (!me.me) throw new ApiError('UNAUTHENTICATED', 'Not signed in');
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
      eligibility: { eligible: !!elig?.upgradeEligibility.eligible, reason: elig?.upgradeEligibility.reason ?? null, owed: dollars(elig?.upgradeEligibility.devicePaymentsLeft) },
      referral: { code: ref?.code ?? '', joined: ref?.joined ?? 0 },
    });
  }

  /** Card → token at the mock processor (the card never reaches the gateway) → saved payment method. */
  async function addCard(v: CardFormValues): Promise<Result<PaymentMethod>> {
    const [mm, yy] = v.expiry.split('/').map((s) => Number(s.trim()));
    let res: Response;
    try {
      res = await fetch(`${base}/mock/payments/v1/tokens`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ number: digitsOnly(v.number), expMonth: mm, expYear: 2000 + yy, cvc: digitsOnly(v.cvc), holderName: v.name.trim() }),
      });
    } catch {
      throw new ApiError('NETWORK', 'Tokenization failed');
    }
    const body = (await res.json().catch(() => ({}))) as { token?: string; message?: string };
    if (!res.ok || !body.token) return fail(body.message ?? 'We couldn’t check that card. Try a different test card.', 'PaymentDeclinedError');
    const added = await client.request(AddPaymentMethodDocument, { input: { token: body.token, makeDefault: true } });
    const pm = added.addPaymentMethod;
    if (pm.__typename !== 'PaymentMethod') return userError(pm);
    return ok(toPaymentMethod(pm));
  }

  return {
    kind: 'api',

    shortcuts: () => ({
      // A fresh address each time, so the shortcut always starts a brand-new customer.
      newCustomer: { name: 'Diego Alvarez', email: `diego.${Math.floor(1000 + Math.random() * 9000)}@example.com` },
      noLine: DEMO.noLine,
      withLine: DEMO.withLine,
    }),

    sampleIccid: () => SIM_POOL[Math.floor(Math.random() * SIM_POOL.length)],

    requestSignInCode: (email) =>
      guard(async () => {
        const r = await client.request(RequestSignInCodeDocument, { email });
        return ok({ demoCode: r.requestSignInCode.demoCode ?? null });
      }),

    verifySignInCode: (email, code, name) =>
      guard(async () => {
        const r = await signIn(email, code, name);
        if (!r.ok) return r;
        const me = await client.request(MeDocument);
        const hasLine = !!me.me?.account?.subscriptions.some((s) => s.status !== 'CANCELLED');
        return ok({ user: { email, name: r.value.name }, hasLine });
      }),

    explore: () =>
      guard(async () => {
        const req = await client.request(RequestSignInCodeDocument, { email: DEMO.withLine });
        const code = req.requestSignInCode.demoCode;
        if (!code) return fail('The live service didn’t return a demo code. Try the offline demo instead.');
        const r = await signIn(DEMO.withLine, code);
        if (!r.ok) return r;
        return ok(await loadMe());
      }),

    loadAccount: () => guard(async () => ok(await loadMe())),

    refreshAccount: (current) =>
      guard(async () => {
        const next = await loadMe();
        // Keep the local-only tools' state (cart, promos, transfers) across a refresh.
        return ok({ ...next, cart: current.cart, promos: current.promos, usedCodes: current.usedCodes, transfers: current.transfers, address: next.address ?? current.address });
      }),

    createQuote: ({ planId, simOption, iccid, previous }) =>
      guard(async () => {
        let quoteId = previous && previous.planId === planId && previous.expiresAt > Date.now() ? previous.id : null;
        if (!quoteId) {
          const started = await client.request(StartActivationDocument, { input: { planId } });
          const s = started.startActivation;
          if (s.__typename !== 'Quote') return userError(s);
          quoteId = s.id;
        }
        const sel = await client.request(SelectSimDocument, { input: { quoteId, option: SIM_TO_API[simOption], iccid: simOption === 'have' ? iccid : null } });
        const q = sel.selectSim;
        if (q.__typename !== 'Quote') return userError(q);
        return ok(toQuote(q));
      }),

    checkSim: (iccid) =>
      guard(async () => {
        const r = await client.request(CheckSimDocument, { iccid });
        const c = r.checkSim;
        if (!c.valid || !c.available) return fail(c.message ?? 'We couldn’t use that SIM. Check the number on the card.');
        return ok(true);
      }),

    checkDevice: (imei) =>
      guard(async () => {
        const r = (await client.request(CheckDeviceDocument, { imei })).checkDevice;
        return ok({ imei: r.imei, model: r.model, compatible: r.compatible, esim: r.esimCapable, reason: r.reason ?? undefined });
      }),

    setShipping: (quote, address: Address) =>
      guard(async () => {
        const r = await client.request(SetShippingAddressDocument, {
          input: { quoteId: quote.id, address: { name: address.name, line1: address.line1, line2: address.line2 || null, city: address.city, state: address.state, zip: address.zip } },
        });
        const q = r.setShippingAddress;
        if (q.__typename !== 'Quote') return userError(q);
        return ok(toQuote(q));
      }),

    applyPromo: (flow, code) =>
      guard(async () => {
        if (!flow.quote) return fail('Choose your SIM first.');
        const r = await client.request(ApplyPromoCodeDocument, { input: { quoteId: flow.quote.id, code: code.trim().toUpperCase() } });
        const q = r.applyPromoCode;
        if (q.__typename !== 'Quote') return userError(q);
        return ok({ code: q.promoCode ?? code.trim().toUpperCase(), quote: toQuote(q) });
      }),

    removePromo: (flow) =>
      guard(async () => {
        if (!flow.quote) return ok(null);
        const r = await client.request(RemovePromoCodeDocument, { quoteId: flow.quote.id });
        const q = r.removePromoCode;
        if (q.__typename !== 'Quote') return userError(q);
        return ok(toQuote(q));
      }),

    submitActivation: ({ flow, card, autopay, idempotencyKey }) =>
      guard(async () => {
        if (!flow.quote) return fail('Your quote is missing. Choose your SIM again.', 'QuoteExpiredError');
        // The payments service keys the charge on the quote, so once a card is declined that
        // quote replays the decline for every card. Rebuild the same order on a fresh quote.
        let quoteId = flow.quote.id;
        if (declinedQuotes.has(quoteId)) {
          const fresh = await rebuildQuote(flow);
          if (!fresh.ok) return fresh;
          quoteId = fresh.value;
        }
        const pm = await addCard(card);
        if (!pm.ok) return pm;
        const set = await client.request(SetQuotePaymentMethodDocument, { input: { quoteId, paymentMethodId: pm.value.token } });
        if (set.setQuotePaymentMethod.__typename !== 'Quote') return userError(set.setQuotePaymentMethod);
        const sub = await client.request(SubmitActivationDocument, { input: { quoteId, idempotencyKey } });
        const o = sub.submitActivation;
        if (o.__typename === 'PaymentDeclinedError') declinedQuotes.add(flow.quote.id);
        if (o.__typename !== 'Order') return userError(o);
        await client.request(SetAutopayDocument, { enabled: autopay, paymentMethodId: pm.value.token }).catch(() => null);
        const account = await loadMe();
        return ok({ account: { ...account, card: pm.value, autopay, address: flow.address ?? account.address }, order: toLiveOrder(o, 'stream') });
      }),

    retryEsim: (orderId) =>
      guard(async () => {
        const r = (await client.request(RetryEsimInstallDocument, { orderId })).retryEsimInstall;
        if (r.__typename !== 'EsimProfile') return userError(r);
        return ok(toEsim(r));
      }),

    watchOrder(order, onUpdate, onError) {
      let stopped = false;
      let stop = () => {};
      let timer = 0;
      let pollFailures = 0;

      const poll = () => {
        const tick = async () => {
          try {
            const r = await client.request(OrderDocument, { id: order.id });
            pollFailures = 0;
            if (!r.order || stopped) return;
            const live = toLiveOrder(r.order, 'poll');
            onUpdate(live);
            if (live.isTerminal) return;
          } catch (e) {
            pollFailures += 1;
            if (pollFailures === 3) onError(friendlyError(e));
          }
          if (!stopped) timer = window.setTimeout(tick, 2000);
        };
        void tick();
      };

      const stream = () => {
        let last: LiveOrder | null = null;
        stop = client.subscribe(
          OrderUpdatedDocument,
          { orderId: order.id },
          {
            onNext: (d) => {
              last = toLiveOrder(d.orderUpdated, 'stream');
              onUpdate(last);
            },
            // The server ends each stream after about 50 s. Resubscribe until a terminal state;
            // a stream that ends without sending anything falls back to polling.
            onComplete: () => {
              if (stopped || last?.isTerminal) return;
              if (last) stream();
              else poll();
            },
            onError: () => {
              if (!stopped) poll();
            },
          },
        );
      };

      if (opts.realtime === 'poll' || typeof ReadableStream === 'undefined') poll();
      else stream();
      return () => {
        stopped = true;
        stop();
        window.clearTimeout(timer);
      };
    },

    tradeInQuote: (modelId, condition) =>
      guard(async () => {
        const r = (await client.request(TradeInQuoteDocument, { input: { modelId, condition: CONDITION_TO_API[condition] } })).tradeInQuote;
        if (r.__typename !== 'TradeInQuote') return userError(r);
        return ok({ credit: dollars(r.credit), quoteId: r.id });
      }),

    upgradeTotals: (draft, local) =>
      guard(async () => {
        if (!draft.deviceId) return ok(local);
        const afterCredit = Math.max(0, local.price - local.credit);
        const r = await client.request(FinancingQuoteDocument, {
          input: { sku: skuFor(draft.deviceId, draft.colorId, draft.storageGb), downPaymentCents: cents(draft.financing ? local.down : afterCredit), tradeInQuoteId: draft.tradeIn?.quoteId ?? null },
        });
        const f = r.financingQuote;
        const down = dollars(f.downPayment);
        return ok({ price: dollars(f.devicePrice), credit: dollars(f.tradeInCredit), down, monthlyDevice: draft.financing ? dollars(f.monthlyPayment) : 0, dueToday: dollars(f.dueToday), tax: Math.round((dollars(f.dueToday) - down) * 100) / 100 });
      }),

    placeUpgrade: ({ account, draft, totals, delivery, newCard, idempotencyKey }) =>
      guard(async () => {
        let card = account.card;
        if (newCard) {
          const r = await addCard(newCard);
          if (!r.ok) return r;
          card = r.value;
        }
        const r = await client.request(PlaceUpgradeOrderDocument, {
          input: {
            sku: skuFor(draft.deviceId!, draft.colorId, draft.storageGb),
            financing: draft.financing,
            downPaymentCents: draft.financing ? cents(totals.down) : 0,
            tradeInQuoteId: draft.tradeIn?.quoteId ?? null,
            planId: draft.planId && draft.planId !== account.planId ? draft.planId : null,
            protection: draft.protection,
            paymentMethodId: card.token,
            idempotencyKey,
            delivery:
              delivery.kind === 'ship'
                ? { method: 'SHIP', address: { name: delivery.address.name, line1: delivery.address.line1, line2: delivery.address.line2 || null, city: delivery.address.city, state: delivery.address.state, zip: delivery.address.zip } }
                : { method: 'PICKUP', storeId: delivery.storeId },
          },
        });
        const o = r.placeUpgradeOrder;
        if (o.__typename !== 'Order') return userError(o);
        const order = toPhoneOrder(o, draft.planId ?? account.planId) ?? null;
        if (!order) return fail('The order went through, but we couldn’t read it back. Check Orders in a moment.');
        const fresh = await loadMe().catch(() => null);
        return ok({
          card,
          order: { ...order, tradeIn: draft.tradeIn, delivery },
          account: fresh ? { ...fresh, cart: account.cart, promos: account.promos, usedCodes: account.usedCodes, transfers: account.transfers } : undefined,
        });
      }),

    async signOut() {
      const t = tokenStore.get();
      tokenStore.clear();
      if (t) await client.request(SignOutDocument, { refreshToken: t.refreshToken }).catch(() => null);
    },
  };
}

