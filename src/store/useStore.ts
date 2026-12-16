import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { isTrial, type SimOption } from '../data/catalog';
import type { Account, Dev, Flow, UpgradeDraft } from './types';

export * from './types';

export const QUOTE_TTL_MS = 30 * 60 * 1000;

export interface State {
  flow: Flow;
  account: Account | null;
  upgrade: UpgradeDraft;
  dev: Dev;
}

interface Actions {
  setFlow: (patch: Partial<Flow> | ((f: Flow) => Partial<Flow>)) => void;
  setDev: (patch: Partial<Dev>) => void;
  setAccount: (account: Account | null) => void;
  updateAccount: (fn: (a: Account) => Account) => void;
  setUpgrade: (patch: Partial<UpgradeDraft>) => void;
  resetUpgrade: () => void;
  reset: () => void;
}

export const initialFlow: Flow = {
  planId: null,
  user: null,
  sim: { option: null, iccid: '', checked: false },
  esim: { status: 'idle', activationCode: '' },
  device: { mode: null, imeiResult: null, purchase: null, done: false },
  address: null,
  quote: null,
  promoCode: null,
  orderId: null,
  notice: null,
  order: null,
  submitKey: null,
  source: null,
  phoneNumber: null,
};

export const initialUpgrade: UpgradeDraft = {
  deviceId: null,
  colorId: '',
  storageGb: 0,
  tradeIn: null,
  tradeInDone: false,
  financing: true,
  downPayment: 0,
  payDone: false,
  planId: null,
  protection: false,
  planDone: false,
};

const initialDev: Dev = { esimUnavailable: false, shipUnavailable: false, upgradeEligible: false };

export const initialState: State = { flow: initialFlow, account: null, upgrade: initialUpgrade, dev: initialDev };

export const STORAGE_KEY = 'nimbus-activate-demo';

export const useStore = create<State & Actions>()(
  persist(
    (set) => ({
      ...initialState,
      setFlow: (patch) => set((s) => ({ flow: { ...s.flow, ...(typeof patch === 'function' ? patch(s.flow) : patch) } })),
      setDev: (patch) => set((s) => ({ dev: { ...s.dev, ...patch } })),
      setAccount: (account) => set({ account }),
      updateAccount: (fn) => set((s) => (s.account ? { account: fn(s.account) } : {})),
      setUpgrade: (patch) => set((s) => ({ upgrade: { ...s.upgrade, ...patch } })),
      resetUpgrade: () => set({ upgrade: initialUpgrade }),
      reset: () => set({ ...initialState }),
    }),
    {
      name: STORAGE_KEY,
      version: 5,
      storage: createJSONStorage(() => localStorage),
      // Older saved shapes are simply discarded.
      migrate: () => initialState as State & Actions,
    },
  ),
);

/* ---------- SIM availability ---------- */

export function simBlocker(option: SimOption, planId: string | null, dev: Dev): string | null {
  if (option === 'ship' && isTrial(planId)) return 'Not available on the free trial. Choose eSIM or use a SIM you already have.';
  if (option === 'ship' && dev.shipUnavailable) return 'SIM cards are out of stock right now. Choose eSIM or a SIM you already have.';
  if (option === 'esim' && dev.esimUnavailable) return 'eSIM setup is down for maintenance. Try a SIM card instead.';
  return null;
}

/* ---------- Activation steps ---------- */

export const FLOW_STEPS = [
  { id: 'plan', label: 'Plan', title: 'Choose a plan', back: 'plans' },
  { id: 'signin', label: 'Account', title: 'Sign in', back: 'sign in' },
  { id: 'sim', label: 'SIM', title: 'SIM choice', back: 'SIM choice' },
  { id: 'device', label: 'Phone', title: 'Your phone', back: 'your phone' },
  { id: 'address', label: 'Shipping', title: 'Shipping address', back: 'shipping' },
  { id: 'payment', label: 'Payment', title: 'Payment', back: 'payment' },
  { id: 'done', label: 'Done', title: 'Finish in the app', back: 'confirmation' },
] as const;

export type StepId = (typeof FLOW_STEPS)[number]['id'];

/** A mailed SIM or a new phone both need an address, even when the line itself is an eSIM. */
export const needsShipping = (f: Flow) => f.sim.option === 'ship' || (f.device.mode === 'buy' && !!f.device.purchase);

/** Steps that apply to this visitor (shipping only when something is mailed). */
export function visibleSteps(s: State) {
  return FLOW_STEPS.filter((st) => st.id !== 'address' || needsShipping(s.flow));
}

export const quoteExpired = (s: State) => !!s.flow.quote && s.flow.quote.expiresAt < Date.now();

export function simValid(s: State): boolean {
  const { sim, quote, planId } = s.flow;
  if (!sim.option || simBlocker(sim.option, planId, s.dev)) return false;
  if (sim.option === 'have' && !sim.checked) return false;
  if (!quote || quote.planId !== planId || quote.simOption !== sim.option || quoteExpired(s)) return false;
  return true;
}

export function stepDone(s: State, id: StepId): boolean {
  const f = s.flow;
  switch (id) {
    case 'plan':
      return !!f.planId;
    case 'signin':
      return !!f.user;
    case 'sim':
      return simValid(s);
    case 'device':
      return f.device.done;
    case 'address':
      return !needsShipping(f) || !!f.address;
    case 'payment':
      return !!f.orderId;
    case 'done':
      return false;
  }
}

/** The step a returning visitor resumes at: the first one not finished. */
export function resumeStep(s: State): StepId {
  return visibleSteps(s).find((st) => !stepDone(s, st.id))?.id ?? 'done';
}

export function canVisit(s: State, id: StepId): boolean {
  const steps = visibleSteps(s);
  const idx = steps.findIndex((st) => st.id === id);
  if (idx < 0) return false;
  return steps.slice(0, idx).every((st) => stepDone(s, st.id));
}

/**
 * When someone comes back after the SIM step, the saved quote may have expired
 * or the SIM option may no longer be offered. Returns the reason, or null.
 */
export function resumeProblem(s: State): string | null {
  const f = s.flow;
  if (f.orderId || !f.sim.option) return null;
  const blocker = simBlocker(f.sim.option, f.planId, s.dev);
  if (blocker) return `The SIM option you picked is no longer available. ${blocker}`;
  if (quoteExpired(s)) return 'Your saved quote expired, so prices may have changed. Choose your SIM again to carry on.';
  return null;
}

export const flowStarted = (s: State) => !!s.flow.planId && !s.flow.orderId;
