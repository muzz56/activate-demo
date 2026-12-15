import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { CardBrand } from '../lib/cards';

export type SimType = 'esim' | 'physical';
export type EsimStatus = 'idle' | 'downloading' | 'installed';
export type PortStatus = 'submitted' | 'validating' | 'approved' | 'complete' | 'failed';

export interface ImeiResult {
  imei: string;
  model: string;
  compatible: boolean;
  esim: boolean;
  reason?: string;
}

export interface PortRequest {
  number: string;
  provider: string;
  accountNumber: string;
  holderName: string;
  status: PortStatus;
  failReason?: string;
}

export interface PaymentMethod {
  token: string;
  brand: CardBrand;
  last4: string;
  expiry: string;
  name: string;
}

export interface Charge {
  id: string;
  date: string;
  description: string;
  amount: number;
}

export interface OwnedAddOn {
  id: string;
  addOnId: string;
  purchasedAt: string;
}

export interface Account {
  number: string;
  holderName: string;
  planId: string;
  pendingPlanId: string | null;
  autopay: boolean;
  cycleStart: string;
  usage: { dataGb: number; minutes: number; texts: number; intlMinutes: number };
  addOns: OwnedAddOn[];
  charges: Charge[];
}

export interface State {
  sim: { type: SimType | null; iccid: string; esimStatus: EsimStatus; activationCode: string; done: boolean };
  device: {
    mode: 'byod' | 'buy' | null;
    imeiResult: ImeiResult | null;
    purchase: { deviceId: string; colorId: string; storageGb: number; financing: boolean } | null;
    done: boolean;
  };
  number: { mode: 'new' | 'port' | null; areaCode: string; newNumber: string; port: PortRequest | null; done: boolean };
  planId: string | null;
  payment: PaymentMethod | null;
  orderId: string | null;
  account: Account | null;
}

interface Actions {
  setSim: (patch: Partial<State['sim']>) => void;
  setDevice: (patch: Partial<State['device']>) => void;
  setNumber: (patch: Partial<State['number']>) => void;
  setPort: (patch: Partial<PortRequest> | null) => void;
  setPlan: (planId: string) => void;
  completeOrder: (args: { payment: PaymentMethod; orderId: string; account: Account }) => void;
  updateAccount: (fn: (a: Account) => Account) => void;
  reset: () => void;
}

export const initialState: State = {
  sim: { type: null, iccid: '', esimStatus: 'idle', activationCode: '', done: false },
  device: { mode: null, imeiResult: null, purchase: null, done: false },
  number: { mode: null, areaCode: '', newNumber: '', port: null, done: false },
  planId: null,
  payment: null,
  orderId: null,
  account: null,
};

export const STORAGE_KEY = 'nimbus-activate-demo';

export const useStore = create<State & Actions>()(
  persist(
    (set) => ({
      ...initialState,
      setSim: (patch) => set((s) => ({ sim: { ...s.sim, ...patch } })),
      setDevice: (patch) => set((s) => ({ device: { ...s.device, ...patch } })),
      setNumber: (patch) => set((s) => ({ number: { ...s.number, ...patch } })),
      setPort: (patch) =>
        set((s) => ({
          number: {
            ...s.number,
            port: patch === null ? null : ({ ...(s.number.port ?? {}), ...patch } as PortRequest),
          },
        })),
      setPlan: (planId) => set({ planId }),
      completeOrder: ({ payment, orderId, account }) => set({ payment, orderId, account }),
      updateAccount: (fn) => set((s) => (s.account ? { account: fn(s.account) } : {})),
      reset: () => set({ ...initialState }),
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
    },
  ),
);

/** Ordered activation steps; `done` decides what the stepper unlocks. */
export const STEPS = [
  { id: 'sim', label: 'SIM', title: 'SIM or eSIM', back: 'SIM choice' },
  { id: 'device', label: 'Phone', title: 'Your phone', back: 'your phone' },
  { id: 'number', label: 'Number', title: 'Your number', back: 'your number' },
  { id: 'plan', label: 'Plan', title: 'Pick a plan', back: 'plans' },
  { id: 'checkout', label: 'Checkout', title: 'Checkout', back: 'checkout' },
] as const;

export type StepId = (typeof STEPS)[number]['id'];

export function stepDone(s: State, id: StepId): boolean {
  switch (id) {
    case 'sim':
      return s.sim.done;
    case 'device':
      return s.device.done;
    case 'number':
      return s.number.done;
    case 'plan':
      return !!s.planId;
    case 'checkout':
      return !!s.account;
  }
}

/** First step that is not finished yet: the furthest a visitor may go. */
export function firstOpenStep(s: State): StepId {
  return STEPS.find((step) => !stepDone(s, step.id))?.id ?? 'checkout';
}

export function canVisit(s: State, id: StepId): boolean {
  const idx = STEPS.findIndex((st) => st.id === id);
  return STEPS.slice(0, idx).every((st) => stepDone(s, st.id));
}
