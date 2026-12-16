import { tokenize } from '../components/CardFields';
import { DEMO_CUSTOMERS, deviceById, planById, tradeInCredit } from './catalog';
import { lookupImei } from '../lib/imei';
import { sampleIccid } from '../lib/luhn';
import { checkPromo, quote as localQuote } from '../lib/pricing';
import { latency, randomId } from '../lib/sim';
import { seedExistingAccount, seedNewAccount } from '../store/seed';
import { QUOTE_TTL_MS } from '../store/useStore';
import type { Account } from '../store/types';
import { fail, ok, type LiveOrder, type NimbusSource, type OrderStatus } from './source';

/**
 * The offline demo: everything runs in this browser with simulated latency.
 * This is the original mock layer, moved behind the NimbusSource interface unchanged.
 */

const pendingCodes = new Map<string, string>();

const SHIP_STEPS: OrderStatus[] = ['PROCESSING', 'SHIPPED', 'DELIVERED'];
const PICKUP_STEPS: OrderStatus[] = ['PROCESSING', 'READY_FOR_PICKUP', 'DELIVERED'];

/** A day's worth of simulated activity, so "Refresh usage" visibly does something. */
function simulateUsageDay(a: Account): Account {
  if (a.status === 'suspended') return a;
  const plan = planById(a.planId)!;
  const scale = plan.dataGb !== null && plan.dataGb < 10 ? 0.15 : 1;
  const day = {
    date: new Date().toISOString(),
    dataGb: Math.round((0.3 + Math.random() * 1.6) * scale * 10) / 10,
    minutes: Math.floor(Math.random() * 25),
    texts: Math.floor(Math.random() * 40),
  };
  return {
    ...a,
    usage: {
      dataGb: Math.round((a.usage.dataGb + day.dataGb) * 10) / 10,
      minutes: a.usage.minutes + day.minutes,
      texts: a.usage.texts + day.texts,
      hotspotGb: Math.round((a.usage.hotspotGb + (plan.hotspotGb ? Math.random() * 0.4 : 0)) * 10) / 10,
    },
    addOns: a.addOns.map((o) => (o.addOnId === 'intl-300' ? { ...o, used: Math.min(300, o.used + Math.floor(Math.random() * 30)) } : o)),
    usageHistory: [...a.usageHistory, day],
  };
}

export const mockSource: NimbusSource = {
  kind: 'mock',

  shortcuts: () => ({
    newCustomer: { name: 'Diego Alvarez', email: 'diego@example.com' },
    noLine: 'priya@nimbus.example',
    withLine: 'sam@nimbus.example',
  }),

  sampleIccid,

  async requestSignInCode(email, mode) {
    await latency();
    const known = DEMO_CUSTOMERS[email];
    if (mode === 'signin' && !known) return fail("We couldn't find an account for that email. Create one instead.");
    if (mode === 'create' && known && !known.hasLine) return fail('That email already has a Nimbus account. Sign in instead.');
    const code = String(Math.floor(100000 + Math.random() * 900000));
    pendingCodes.set(email, code);
    return ok({ demoCode: code });
  },

  async verifySignInCode(email, code, name) {
    await latency(400, 800);
    if (pendingCodes.get(email) !== code.trim()) return fail("That code doesn't match. Check it and try again, or send a new one.");
    pendingCodes.delete(email);
    const known = DEMO_CUSTOMERS[email];
    return ok({ user: { email, name: known?.name ?? name ?? email.split('@')[0] }, hasLine: !!known?.hasLine });
  },

  async explore() {
    await latency(300, 600);
    return ok({ ...seedExistingAccount('sam@nimbus.example', 'Sam Okafor'), source: 'mock' });
  },

  async loadAccount(user) {
    await latency(300, 600);
    return ok({ ...seedExistingAccount(user.email, user.name), source: 'mock' });
  },

  async refreshAccount(current) {
    await latency(600, 1000);
    return ok(simulateUsageDay(current));
  },

  async createQuote({ planId, simOption, phoneNumber }) {
    const now = Date.now();
    return ok({ id: randomId('Q-', 8), planId, simOption, phoneNumber, createdAt: now, expiresAt: now + QUOTE_TTL_MS });
  },

  async setDevice(quote) {
    return ok(quote);
  },

  async availableNumbers(areaCode) {
    await latency(300, 600);
    const picks = new Set<string>();
    while (picks.size < 4) picks.add(`${areaCode}555${'01'}${String(Math.floor(Math.random() * 100)).padStart(2, '0')}`);
    return ok([...picks]);
  },

  async checkSim() {
    await latency();
    return ok(true);
  },

  async checkDevice(imei) {
    await latency(800, 1500);
    return ok(lookupImei(imei));
  },

  async setShipping(quote) {
    await latency(300, 600);
    return ok(quote);
  },

  async applyPromo(flow, code) {
    await latency(400, 800);
    const r = checkPromo(code, flow);
    if (!r.ok) return fail(r.error);
    return ok({ code: code.trim().toUpperCase(), quote: flow.quote });
  },

  async removePromo(flow) {
    return ok(flow.quote);
  },

  async submitActivation({ flow, card, autopay }) {
    const result = await tokenize(card);
    if (!result.ok) return fail(result.error, 'PaymentDeclinedError');
    const q = localQuote(flow);
    const orderId = randomId('NM-', 8);
    const p = flow.device.mode === 'buy' ? flow.device.purchase : null;
    const bought = p ? deviceById(p.deviceId) : null;
    const deviceName = bought ? bought.name : flow.device.imeiResult?.compatible ? flow.device.imeiResult.model : 'Your current phone';
    const account = seedNewAccount({
      number: flow.phoneNumber,
      email: flow.user!.email,
      name: flow.user!.name,
      planId: flow.planId!,
      card: result.payment,
      autopay,
      orderTotal: q.total,
      orderId,
      voucher: q.voucher,
      deviceName,
      deviceMonthly: p?.financing ? q.monthly - (q.plan?.trialDays ? 0 : q.plan?.price ?? 0) : 0,
    });
    if (flow.address) account.address = flow.address;
    const order: LiveOrder = {
      id: orderId,
      number: orderId,
      status: 'COMPLETED',
      isTerminal: true,
      transport: 'local',
      esim:
        flow.sim.option === 'esim'
          ? { id: randomId('ES-', 8), status: 'REQUESTED', progress: 0, activationCode: `LPA:1$smdp.nimbus.example$${randomId('NMB-', 16)}`, failureReason: null }
          : null,
    };
    return ok({ account: { ...account, source: 'mock' }, order });
  },

  async retryEsim() {
    return fail('Not needed offline: install again from this screen.');
  },

  watchOrder(order, onUpdate) {
    // Simulated carrier updates while the page is open.
    const steps = order.delivery === 'pickup' ? PICKUP_STEPS : SHIP_STEPS;
    let i = Math.max(0, steps.indexOf(order.status));
    let timer = 0;
    const tick = () => {
      if (i >= steps.length - 1) return;
      timer = window.setTimeout(
        () => {
          i += 1;
          onUpdate({ id: order.id, number: order.id, status: steps[i], isTerminal: i === steps.length - 1, esim: null, transport: 'local' });
          tick();
        },
        2200 + Math.random() * 1000,
      );
    };
    tick();
    return () => window.clearTimeout(timer);
  },

  async tradeInQuote(modelId, condition) {
    await latency(300, 600);
    return ok({ credit: tradeInCredit(modelId, condition), quoteId: null });
  },

  async upgradeTotals(_draft, local) {
    return ok(local);
  },

  async placeUpgrade({ account, draft, totals, delivery, newCard }) {
    let card = account.card;
    if (newCard) {
      const r = await tokenize(newCard);
      if (!r.ok) return fail(r.error, 'PaymentDeclinedError');
      card = r.payment;
    } else {
      await latency(900, 1400);
    }
    const id = randomId('PO-', 8);
    return ok({
      card,
      order: {
        id,
        number: id,
        placedAt: new Date().toISOString(),
        deviceId: draft.deviceId!,
        colorId: draft.colorId,
        storageGb: draft.storageGb,
        financing: draft.financing,
        downPayment: totals.down,
        monthlyDevice: totals.monthlyDevice,
        dueToday: totals.dueToday,
        tradeIn: draft.tradeIn,
        planId: draft.planId ?? account.planId,
        protection: draft.protection,
        delivery,
        stage: 0,
        status: 'PROCESSING',
        transfer: 'idle',
      },
    });
  },

  async signOut() {},
};
