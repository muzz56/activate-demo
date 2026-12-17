import type { CardFormValues } from '../components/CardFields';
import { digitsOnly } from '../lib/luhn';
import type { Address } from '../store/types';
import { ApiError, createClient, friendlyError, type NimbusClient } from './client';
import {
  AddPaymentMethodDocument,
  ApplyAccountPromoDocument,
  ApplyPromoCodeDocument,
  AvailableNumbersDocument,
  CheckDeviceDocument,
  CheckSimDocument,
  FinancingQuoteDocument,
  OrderDocument,
  OrderUpdatedDocument,
  PlaceUpgradeOrderDocument,
  RemovePromoCodeDocument,
  RequestSignInCodeDocument,
  RetryEsimInstallDocument,
  SelectPhoneNumberDocument,
  SelectSimDocument,
  SetQuoteDeviceDocument,
  SetShippingAddressDocument,
  StartActivationDocument,
  TradeInQuoteDocument,
} from './gql/graphql';
import { CONDITION_TO_API, DEMO, SIM_POOL, SIM_TO_API, cents, dollars, loadMe as loadMeWith, skuFor, toEsim, toLiveOrder, toPaymentMethod, toPhoneOrder, toQuote } from './mappers';
import { fail, ok, type LiveOrder, type NimbusSource, type Result } from './source';
import { checkoutAction, exploreAction, signInAction, signOutAction } from '../app/actions';

/** The mock processor's public tokenization endpoint, called from the browser like a payment SDK. */
export const PAYMENTS_URL = process.env.NEXT_PUBLIC_NIMBUS_PAYMENTS_URL || 'https://nimbus-api-omega.vercel.app/api/mock/payments';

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

/**
 * Card → token at the processor, straight from the browser. The card number never reaches
 * this app's server or the Nimbus API; only the token does.
 */
export async function tokenizeCard(v: CardFormValues): Promise<Result<string>> {
  const [mm, yy] = v.expiry.split('/').map((s) => Number(s.trim()));
  let res: Response;
  try {
    res = await fetch(`${PAYMENTS_URL}/v1/tokens`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ number: digitsOnly(v.number), expMonth: mm, expYear: 2000 + yy, cvc: digitsOnly(v.cvc), holderName: v.name.trim() }),
    });
  } catch {
    return fail("We couldn't reach the payment processor. Check your connection and try again.", 'NETWORK');
  }
  const body = (await res.json().catch(() => ({}))) as { token?: string; message?: string };
  if (!res.ok || !body.token) return fail(body.message ?? 'We couldn’t check that card. Try a different test card.', 'PaymentDeclinedError');
  return ok(body.token);
}

export function createApiSource(opts: { onSignedOut: (reason: string | null) => void; realtime: 'sse' | 'poll' }): NimbusSource {
  const client: NimbusClient = createClient(opts.onSignedOut);
  const loadMe = async () => {
    const a = await loadMeWith(client.request);
    if (!a) throw new ApiError('UNAUTHENTICATED', 'Not signed in');
    return a;
  };

  /** Tokenize in the browser, then save the token as a payment method through the server. */
  async function addCard(v: CardFormValues) {
    const t = await tokenizeCard(v);
    if (!t.ok) return t;
    const added = await client.request(AddPaymentMethodDocument, { input: { token: t.value, makeDefault: true } });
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

    // Sign-in, the demo account and checkout are server actions: they set the session cookies.
    verifySignInCode: (email, code, name) => guard(() => signInAction(email, code, name)),

    explore: () => guard(() => exploreAction()),

    loadAccount: () => guard(async () => ok(await loadMe())),

    refreshAccount: (current) =>
      guard(async () => {
        const next = await loadMe();
        // Keep the local-only tools' state (cart, promos, transfers) across a refresh.
        return ok({ ...next, cart: current.cart, promos: current.promos, usedCodes: current.usedCodes, transfers: current.transfers, address: next.address ?? current.address });
      }),

    createQuote: ({ planId, simOption, iccid, previous, purchase, phoneNumber }) =>
      guard(async () => {
        let quoteId = previous && previous.planId === planId && previous.expiresAt > Date.now() ? previous.id : null;
        if (!quoteId) {
          const started = await client.request(StartActivationDocument, { input: { planId } });
          const s = started.startActivation;
          if (s.__typename !== 'Quote') return userError(s);
          quoteId = s.id;
        }
        const sel = await client.request(SelectSimDocument, { input: { quoteId, option: SIM_TO_API[simOption], iccid: simOption === 'have' ? iccid : null } });
        let q = sel.selectSim;
        if (q.__typename !== 'Quote') return userError(q);
        // A phone picked before the SIM changed, and the chosen number, belong on this quote too.
        if (purchase && !q.device) {
          const d = (await client.request(SetQuoteDeviceDocument, { input: { quoteId, sku: skuFor(purchase.deviceId, purchase.colorId, purchase.storageGb), financing: purchase.financing } })).setQuoteDevice;
          if (d.__typename !== 'Quote') return userError(d);
          q = d;
        }
        if ((phoneNumber ?? null) !== (q.phoneNumber ?? null)) {
          const n = (await client.request(SelectPhoneNumberDocument, { input: { quoteId, phoneNumber } })).selectPhoneNumber;
          if (n.__typename !== 'Quote') return userError(n);
          q = n;
        }
        return ok(toQuote(q));
      }),

    setDevice: (quote, purchase) =>
      guard(async () => {
        const r = (
          await client.request(SetQuoteDeviceDocument, {
            input: { quoteId: quote.id, sku: purchase ? skuFor(purchase.deviceId, purchase.colorId, purchase.storageGb) : null, financing: !!purchase?.financing },
          })
        ).setQuoteDevice;
        if (r.__typename !== 'Quote') return userError(r);
        return ok(toQuote(r));
      }),

    availableNumbers: (areaCode) =>
      guard(async () => ok((await client.request(AvailableNumbersDocument, { areaCode })).availableNumbers)),

    applyAccountPromo: (code) =>
      guard(async () => {
        const r = (await client.request(ApplyAccountPromoDocument, { code })).applyAccountPromo;
        if (r.__typename !== 'Account') return userError(r);
        return ok({ balance: Math.max(0, -dollars(r.balance)), promos: r.appliedPromos.map((p) => ({ code: p.code, label: p.label, credit: dollars(p.credit) })) });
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
        // The card becomes a token here in the browser; only the token goes to the server action.
        const token = await tokenizeCard(card);
        if (!token.ok) return token;
        const r = await checkoutAction({ quoteId: flow.quote.id, cardToken: token.value, autopay, idempotencyKey, address: flow.address });
        if (!r.ok) return r;
        return ok({ account: r.value.account, order: r.value.order });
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
      await signOutAction().catch(() => null);
    },
  };
}

