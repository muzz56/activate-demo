import type { CardBrand } from '../lib/cards';
import type { Condition, SimOption } from '../data/catalog';

export type EsimStatus = 'idle' | 'downloading' | 'installed';
export type AccountStatus = 'active' | 'suspended' | 'payment_due';

export interface Address {
  name: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  zip: string;
}

export interface ImeiResult {
  imei: string;
  model: string;
  compatible: boolean;
  esim: boolean;
  reason?: string;
}

export interface DevicePurchase {
  deviceId: string;
  colorId: string;
  storageGb: number;
  financing: boolean;
}

export interface PaymentMethod {
  token: string;
  brand: CardBrand;
  last4: string;
  expiry: string;
  name: string;
}

export interface Quote {
  id: string;
  planId: string;
  simOption: SimOption;
  createdAt: number;
  expiresAt: number;
}

export interface Flow {
  planId: string | null;
  user: { email: string; name: string } | null;
  sim: { option: SimOption | null; iccid: string; checked: boolean };
  esim: { status: EsimStatus; activationCode: string };
  device: { mode: 'byod' | 'buy' | 'skip' | null; imeiResult: ImeiResult | null; purchase: DevicePurchase | null; done: boolean };
  address: Address | null;
  quote: Quote | null;
  promoCode: string | null;
  orderId: string | null;
  notice: string | null;
}

export interface Txn {
  id: string;
  date: string;
  description: string;
  amount: number; // positive = charge, negative = credit
  method: string;
}

export interface DayUsage {
  date: string;
  dataGb: number;
  minutes: number;
  texts: number;
}

export interface OwnedAddOn {
  id: string;
  addOnId: string;
  purchasedAt: string;
  used: number;
}

export interface ActivePromo {
  id: string;
  code: string;
  title: string;
  detail: string;
  remaining?: number;
}

export type TransferKind = 'mobile' | 'landline';
export type TransferStatus = 'submitted' | 'validating' | 'approved' | 'scheduled' | 'complete' | 'failed';

export interface Transfer {
  id: string;
  kind: TransferKind;
  number: string;
  provider: string;
  accountNumber: string;
  holderName: string;
  status: TransferStatus;
  createdAt: string;
  failReason?: string;
  pinOk: boolean;
}

export interface PhoneOrder {
  id: string;
  placedAt: string;
  deviceId: string;
  colorId: string;
  storageGb: number;
  financing: boolean;
  downPayment: number;
  monthlyDevice: number;
  dueToday: number;
  tradeIn: { modelId: string; condition: Condition; credit: number } | null;
  planId: string;
  protection: boolean;
  delivery: { kind: 'ship'; address: Address } | { kind: 'pickup'; storeId: string };
  stage: number; // 0 ordered, 1 shipped/ready, 2 delivered/picked up, 3 activated
  transfer: EsimStatus;
}

export interface Account {
  email: string;
  holderName: string;
  number: string;
  planId: string;
  pendingPlanId: string | null;
  status: AccountStatus;
  autopay: boolean;
  card: PaymentMethod;
  balance: number;
  joinedAt: string;
  cycleStart: string;
  device: { name: string; detail: string; financingLeft: number; monthly: number };
  usage: { dataGb: number; minutes: number; texts: number; hotspotGb: number };
  addOns: OwnedAddOn[];
  cart: string[];
  transactions: Txn[];
  usageHistory: DayUsage[];
  promos: ActivePromo[];
  usedCodes: string[];
  referral: { code: string; joined: number };
  transfers: Transfer[];
  address: Address | null;
  orders: PhoneOrder[];
  protection: boolean;
  extraLines: { label: string; number: string }[];
}

export interface UpgradeDraft {
  deviceId: string | null;
  colorId: string;
  storageGb: number;
  tradeIn: { modelId: string; condition: Condition; credit: number } | null;
  tradeInDone: boolean;
  financing: boolean;
  downPayment: number;
  payDone: boolean;
  planId: string | null;
  protection: boolean;
  planDone: boolean;
}

export interface Dev {
  esimUnavailable: boolean;
  shipUnavailable: boolean;
  upgradeEligible: boolean;
}
