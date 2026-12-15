import { deviceById, devicePrice, planById } from '../data/catalog';
import type { State } from '../store/useStore';

export const TAX_RATE = 0.07;
export const FINANCE_MONTHS = 24;

export interface LineItem {
  label: string;
  detail?: string;
  amount: number;
  monthly?: boolean;
}

/** What is due today and what recurs monthly, from the current selections. */
export function quote(s: Pick<State, 'planId' | 'device' | 'sim'>) {
  const items: LineItem[] = [];
  const plan = planById(s.planId);
  if (plan) items.push({ label: `${plan.name} plan`, detail: 'First month', amount: plan.price, monthly: true });

  const p = s.device.mode === 'buy' ? s.device.purchase : null;
  const device = p ? deviceById(p.deviceId) : null;
  let devicePerMonth = 0;
  if (p && device) {
    const price = devicePrice(device, p.storageGb);
    const color = device.colors.find((c) => c.id === p.colorId)?.name ?? '';
    const storage = p.storageGb >= 1024 ? `${p.storageGb / 1024} TB` : `${p.storageGb} GB`;
    if (p.financing) {
      devicePerMonth = Math.round((price / FINANCE_MONTHS) * 100) / 100;
      items.push({ label: device.name, detail: `${color}, ${storage} · ${FINANCE_MONTHS} mo at 0% APR`, amount: devicePerMonth, monthly: true });
    } else {
      items.push({ label: device.name, detail: `${color}, ${storage}`, amount: price });
    }
  }
  if (s.sim.type === 'physical') items.push({ label: 'SIM card', detail: 'Already in hand', amount: 0 });
  if (s.sim.type === 'esim') items.push({ label: 'eSIM profile', amount: 0 });
  items.push({ label: 'Activation fee', detail: 'Waived online', amount: 0 });

  const subtotal = items.reduce((sum, i) => sum + i.amount, 0);
  const tax = Math.round(subtotal * TAX_RATE * 100) / 100;
  const total = Math.round((subtotal + tax) * 100) / 100;
  const monthly = (plan?.price ?? 0) + devicePerMonth;
  return { items, subtotal, tax, total, monthly, plan };
}
