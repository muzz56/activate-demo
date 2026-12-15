import { CHECKOUT_PROMOS, SIM_OPTIONS, deviceById, devicePrice, planById, storageLabel } from '../data/catalog';
import type { Flow } from '../store/types';

export const TAX_RATE = 0.07;
export const FINANCE_MONTHS = 24;
export const round2 = (n: number) => Math.round(n * 100) / 100;
export const withTax = (n: number) => round2(n * (1 + TAX_RATE));

export interface LineItem {
  label: string;
  detail?: string;
  amount: number;
  monthly?: boolean;
}

export type PromoCheck = { ok: true; label: string } | { ok: false; error: string };

export function checkPromo(code: string, flow: Pick<Flow, 'planId' | 'sim'>): PromoCheck {
  const promo = CHECKOUT_PROMOS.find((p) => p.code === code.trim().toUpperCase());
  if (!promo) return { ok: false, error: 'That code is not valid. Try WELCOME10, HALFOFF, FREESIM or VOUCHER25.' };
  const plan = planById(flow.planId);
  if ((promo.kind === 'amount' || promo.kind === 'percent') && plan?.trialDays)
    return { ok: false, error: 'First-month discounts do not apply to the free trial, which is already free.' };
  if (promo.kind === 'freesim' && flow.sim.option !== 'ship') return { ok: false, error: 'FREESIM only applies when we ship you a SIM card.' };
  return { ok: true, label: promo.label };
}

/** Activation order: what is due today and what recurs monthly. */
export function quote(f: Pick<Flow, 'planId' | 'device' | 'sim' | 'promoCode'>) {
  const items: LineItem[] = [];
  const plan = planById(f.planId);
  if (plan)
    items.push(
      plan.trialDays
        ? { label: `${plan.name} plan`, detail: `${plan.trialDays} days free`, amount: 0 }
        : { label: `${plan.name} plan`, detail: 'First month', amount: plan.price, monthly: true },
    );
  if (f.sim.option) {
    const o = SIM_OPTIONS[f.sim.option];
    items.push({ label: o.title === 'eSIM' ? 'eSIM profile' : f.sim.option === 'ship' ? 'SIM card' : 'Your SIM card', amount: o.price });
    if (f.sim.option === 'ship') items.push({ label: 'Standard shipping', detail: '2 to 4 business days', amount: 0 });
  }
  const p = f.device.mode === 'buy' ? f.device.purchase : null;
  const device = p ? deviceById(p.deviceId) : null;
  let devicePerMonth = 0;
  if (p && device) {
    const price = devicePrice(device, p.storageGb);
    const color = device.colors.find((c) => c.id === p.colorId)?.name ?? '';
    if (p.financing) {
      devicePerMonth = round2(price / FINANCE_MONTHS);
      items.push({ label: device.name, detail: `${color}, ${storageLabel(p.storageGb)} · ${FINANCE_MONTHS} mo at 0% APR`, amount: devicePerMonth, monthly: true });
    } else {
      items.push({ label: device.name, detail: `${color}, ${storageLabel(p.storageGb)}`, amount: price });
    }
  }

  let discount = 0;
  let voucher = 0;
  const promo = f.promoCode ? CHECKOUT_PROMOS.find((x) => x.code === f.promoCode) : null;
  if (promo && plan) {
    if (promo.kind === 'amount') discount = Math.min(plan.price, promo.value);
    if (promo.kind === 'percent') discount = round2((plan.price * promo.value) / 100);
    if (promo.kind === 'freesim' && f.sim.option === 'ship') discount = SIM_OPTIONS.ship.price;
    if (promo.kind === 'voucher') voucher = promo.value;
  }
  const subtotal = round2(items.reduce((sum, i) => sum + i.amount, 0) - discount);
  const tax = round2(subtotal * TAX_RATE);
  const total = round2(subtotal + tax);
  const monthly = (plan?.trialDays ? 0 : plan?.price ?? 0) + devicePerMonth;
  return { items, discount, voucher, promo, subtotal, tax, total, monthly, plan };
}
