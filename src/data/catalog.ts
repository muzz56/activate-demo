// Every brand, plan, phone, store and provider in this file is fictional.

export const BRAND = { name: 'Nimbus Mobile', short: 'Nimbus' } as const;

export interface Plan {
  id: string;
  name: string;
  price: number;
  dataGb: number | null; // null = unlimited
  minutes: number | null; // null = unlimited
  texts: number | null;
  speed: string;
  network: '4G LTE' | '5G' | '5G+';
  tagline: string;
  perks: string[];
  hotspotGb: number;
  trialDays?: number;
  popular?: boolean;
}

export const PLANS: Plan[] = [
  {
    id: 'trial',
    name: 'Free trial',
    price: 0,
    dataGb: 3,
    minutes: 200,
    texts: 200,
    speed: 'Up to 150 Mbps',
    network: '4G LTE',
    tagline: '30 days on us',
    perks: ['3 GB data', '200 minutes and 200 texts', 'eSIM or your own SIM', 'No charge for 30 days'],
    hotspotGb: 0,
    trialDays: 30,
  },
  {
    id: 'drizzle',
    name: 'Drizzle',
    price: 25,
    dataGb: 10,
    minutes: null,
    texts: null,
    speed: 'Up to 250 Mbps',
    network: '5G',
    tagline: 'For light scrollers',
    perks: ['10 GB data', 'Unlimited talk and text', 'Wi-Fi calling'],
    hotspotGb: 2,
  },
  {
    id: 'breeze',
    name: 'Breeze',
    price: 35,
    dataGb: 40,
    minutes: null,
    texts: null,
    speed: 'Up to 1 Gbps',
    network: '5G+',
    tagline: 'The everyday pick',
    perks: ['40 GB data', 'Unlimited talk and text', '10 GB hotspot', 'Wi-Fi calling'],
    hotspotGb: 10,
    popular: true,
  },
  {
    id: 'gale',
    name: 'Gale',
    price: 45,
    dataGb: 80,
    minutes: null,
    texts: null,
    speed: 'Up to 1 Gbps',
    network: '5G+',
    tagline: 'Stream without counting',
    perks: ['80 GB data', 'Unlimited talk and text', '25 GB hotspot', 'Calls to 20 countries'],
    hotspotGb: 25,
  },
  {
    id: 'storm',
    name: 'Storm',
    price: 60,
    dataGb: null,
    minutes: null,
    texts: null,
    speed: 'Up to 2 Gbps',
    network: '5G+',
    tagline: 'No ceiling at all',
    perks: ['Unlimited data', 'Unlimited talk and text', '50 GB hotspot', 'Calls to 60 countries', '2 roam days a month'],
    hotspotGb: 50,
  },
];

export const planById = (id: string | null | undefined) => PLANS.find((p) => p.id === id) ?? null;
export const isTrial = (id: string | null | undefined) => !!planById(id)?.trialDays;
export const fmtAllowance = (n: number | null, unit: string) => (n === null ? 'Unlimited' : `${n} ${unit}`);

/* ---------- SIM options ---------- */

export type SimOption = 'esim' | 'ship' | 'have';

export const SIM_OPTIONS: Record<SimOption, { title: string; subtitle: string; price: number }> = {
  esim: { title: 'eSIM', subtitle: 'Instant. Download it to your phone in about a minute.', price: 0 },
  ship: { title: 'Ship me a SIM card', subtitle: 'A physical SIM by mail in 2 to 4 business days.', price: 5 },
  have: { title: 'I already have a SIM', subtitle: 'Enter the number printed on your Nimbus SIM card.', price: 0 },
};

/* ---------- Phones ---------- */

export interface DeviceColor {
  id: string;
  name: string;
  hex: string;
}

export interface Device {
  id: string;
  name: string;
  maker: string;
  blurb: string;
  basePrice: number;
  storage: { gb: number; delta: number }[];
  colors: DeviceColor[];
  specs: string[];
  fold?: boolean;
}

export const DEVICES: Device[] = [
  {
    id: 'lumio-one',
    name: 'Lumio One',
    maker: 'Lumio',
    blurb: '6.1" OLED, all-day battery, dual camera.',
    basePrice: 499,
    storage: [
      { gb: 128, delta: 0 },
      { gb: 256, delta: 80 },
    ],
    colors: [
      { id: 'midnight', name: 'Midnight', hex: '#262A33' },
      { id: 'mint', name: 'Mint', hex: '#A9D8C2' },
      { id: 'chalk', name: 'Chalk', hex: '#ECEAE4' },
    ],
    specs: ['6.1" OLED, 90 Hz', '48 MP dual camera', '4,300 mAh battery', 'eSIM and 5G'],
  },
  {
    id: 'lumio-one-pro',
    name: 'Lumio One Pro',
    maker: 'Lumio',
    blurb: '6.7" 120 Hz display, 5x zoom, titanium frame.',
    basePrice: 899,
    storage: [
      { gb: 256, delta: 0 },
      { gb: 512, delta: 150 },
      { gb: 1024, delta: 330 },
    ],
    colors: [
      { id: 'graphite', name: 'Graphite', hex: '#4A4D55' },
      { id: 'glacier', name: 'Glacier', hex: '#C6D4DD' },
      { id: 'sand', name: 'Sand', hex: '#D6C3A1' },
    ],
    specs: ['6.7" OLED, 120 Hz', '50 MP triple camera, 5x zoom', 'Titanium frame', 'eSIM and 5G+'],
  },
  {
    id: 'vela-5',
    name: 'Vela 5',
    maker: 'Vela',
    blurb: 'Big battery, bright screen, great value.',
    basePrice: 299,
    storage: [
      { gb: 128, delta: 0 },
      { gb: 256, delta: 50 },
    ],
    colors: [
      { id: 'ocean', name: 'Ocean', hex: '#3D7DB5' },
      { id: 'coral', name: 'Coral', hex: '#EE8A72' },
    ],
    specs: ['6.5" LCD, 90 Hz', '5,500 mAh battery', 'Headphone jack', 'eSIM and 5G'],
  },
  {
    id: 'vela-5-plus',
    name: 'Vela 5 Plus',
    maker: 'Vela',
    blurb: 'Everything in Vela 5, plus a sharper camera.',
    basePrice: 399,
    storage: [
      { gb: 128, delta: 0 },
      { gb: 256, delta: 50 },
    ],
    colors: [
      { id: 'forest', name: 'Forest', hex: '#3F7A60' },
      { id: 'carbon', name: 'Carbon', hex: '#2B2E34' },
    ],
    specs: ['6.7" OLED, 120 Hz', '64 MP camera', '5,500 mAh battery', 'eSIM and 5G'],
  },
  {
    id: 'kestrel-fold',
    name: 'Kestrel Fold',
    maker: 'Kestrel',
    blurb: 'Opens to a 7.6" tablet. Closes to a pocket.',
    basePrice: 1299,
    storage: [
      { gb: 256, delta: 0 },
      { gb: 512, delta: 120 },
    ],
    colors: [
      { id: 'obsidian', name: 'Obsidian', hex: '#1F2229' },
      { id: 'frost', name: 'Frost', hex: '#D2E1EA' },
    ],
    specs: ['7.6" folding OLED', '6.2" cover screen', 'Stylus support', 'eSIM and 5G+'],
    fold: true,
  },
  {
    id: 'orra-s',
    name: 'Orra S',
    maker: 'Orra',
    blurb: 'Compact 5.9" phone that fits any pocket.',
    basePrice: 599,
    storage: [
      { gb: 128, delta: 0 },
      { gb: 256, delta: 70 },
    ],
    colors: [
      { id: 'rose', name: 'Rose', hex: '#E3B3BF' },
      { id: 'slate', name: 'Slate', hex: '#6B7282' },
    ],
    specs: ['5.9" OLED, 120 Hz', '50 MP camera', 'Wireless charging', 'eSIM and 5G'],
  },
];

export const deviceById = (id: string | null | undefined) => DEVICES.find((d) => d.id === id) ?? null;
export const devicePrice = (device: Device, storageGb: number) =>
  device.basePrice + (device.storage.find((s) => s.gb === storageGb)?.delta ?? 0);
export const storageLabel = (gb: number) => (gb >= 1024 ? `${gb / 1024} TB` : `${gb} GB`);
export const BRANDS = [...new Set(DEVICES.map((d) => d.maker))];

/** Fictional type-allocation codes (first 8 digits of an IMEI). */
export const KNOWN_TACS: Record<string, { model: string; compatible: boolean; esim: boolean; reason?: string }> = {
  '35874211': { model: 'Lumio One', compatible: true, esim: true },
  '35874299': { model: 'Lumio One Pro', compatible: true, esim: true },
  '35102233': { model: 'Vela 4', compatible: true, esim: false },
  '01234567': {
    model: 'Brick Classic 2',
    compatible: false,
    esim: false,
    reason: 'This phone does not support the 5G and LTE bands Nimbus uses.',
  },
  '35990011': {
    model: 'Kestrel Flip (locked)',
    compatible: false,
    esim: true,
    reason: 'This phone is locked to another carrier. Ask them to remove the lock, then check again.',
  },
};

export const SAMPLE_TACS = { compatible: '35874211', noEsim: '35102233', incompatible: '01234567', locked: '35990011' };

/* ---------- Trade-in ---------- */

export type Condition = 'good' | 'cracked' | 'dead';

export const TRADE_IN_MODELS = [
  { id: 'lumio-one-2023', name: 'Lumio One (2023)', value: 240 },
  { id: 'lumio-mini', name: 'Lumio Mini', value: 160 },
  { id: 'vela-4', name: 'Vela 4', value: 110 },
  { id: 'kestrel-flip', name: 'Kestrel Flip', value: 320 },
  { id: 'orra-2', name: 'Orra 2', value: 140 },
];

export const CONDITIONS: Record<Condition, { label: string; detail: string; factor: number; floor: number }> = {
  good: { label: 'Good', detail: 'Turns on, screen and body have no cracks', factor: 1, floor: 0 },
  cracked: { label: 'Cracked', detail: 'Turns on, but the screen or back is cracked', factor: 0.4, floor: 0 },
  dead: { label: 'Does not power on', detail: 'We will recycle it responsibly', factor: 0, floor: 10 },
};

export const tradeInCredit = (modelId: string, condition: Condition) => {
  const m = TRADE_IN_MODELS.find((t) => t.id === modelId);
  if (!m) return 0;
  const c = CONDITIONS[condition];
  return Math.max(c.floor, Math.round(m.value * c.factor));
};

export const PROTECTION = { name: 'Nimbus Care', price: 9, detail: 'Screen repairs, theft and loss cover. Cancel any time.' };

export const STORES = [
  { id: 'harbor', name: 'Nimbus Store, Harbor Point', address: '120 Pier Avenue, Seattle, WA', hours: 'Open today until 8 pm' },
  { id: 'lakeside', name: 'Nimbus Store, Lakeside Mall', address: '4400 Lakeside Drive, Austin, TX', hours: 'Open today until 9 pm' },
  { id: 'union', name: 'Nimbus Store, Union Square', address: '18 Market Lane, Denver, CO', hours: 'Open today until 7 pm' },
];

/* ---------- Add-ons ---------- */

export interface AddOn {
  id: string;
  name: string;
  price: number;
  description: string;
  kind: 'data' | 'intl' | 'roam' | 'hotspot';
  amount: number; // GB, minutes or days
  unit: string;
}

export const ADDONS: AddOn[] = [
  { id: 'data-5', name: '5 GB data top-up', price: 10, description: 'Adds 5 GB of data to this cycle.', kind: 'data', amount: 5, unit: 'GB' },
  { id: 'data-15', name: '15 GB data top-up', price: 25, description: 'Adds 15 GB of data to this cycle.', kind: 'data', amount: 15, unit: 'GB' },
  { id: 'intl-300', name: 'World calling 300', price: 8, description: '300 minutes to 80 countries this cycle.', kind: 'intl', amount: 300, unit: 'min' },
  { id: 'roam-day', name: 'Roam day pass', price: 7, description: 'Use your plan abroad for 24 hours.', kind: 'roam', amount: 1, unit: 'day' },
  { id: 'hotspot-10', name: 'Hotspot boost', price: 5, description: 'Adds 10 GB of hotspot this cycle.', kind: 'hotspot', amount: 10, unit: 'GB' },
];

export const addOnById = (id: string) => ADDONS.find((a) => a.id === id) ?? null;

/** Why an add-on cannot be bought on this plan, or null if it can. */
export function addOnBlocker(addOn: AddOn, planId: string, suspended: boolean): string | null {
  if (suspended) return 'Your service is suspended. Pay your balance to buy add-ons.';
  if (isTrial(planId) && (addOn.kind === 'intl' || addOn.kind === 'roam' || addOn.kind === 'hotspot'))
    return 'Not available on the free trial.';
  if (addOn.kind === 'hotspot' && planById(planId)?.hotspotGb && planById(planId)!.hotspotGb >= 50)
    return 'Your plan already includes 50 GB of hotspot.';
  if (addOn.kind === 'data' && planById(planId)?.dataGb === null) return 'Your plan already has unlimited data.';
  return null;
}

/* ---------- Promos ---------- */

export type CheckoutPromo =
  | { code: string; kind: 'percent'; value: number; label: string }
  | { code: string; kind: 'amount'; value: number; label: string }
  | { code: string; kind: 'freesim'; value: 0; label: string }
  | { code: string; kind: 'voucher'; value: number; label: string };

export const CHECKOUT_PROMOS: CheckoutPromo[] = [
  { code: 'WELCOME10', kind: 'amount', value: 10, label: '$10 off your first month' },
  { code: 'HALFOFF', kind: 'percent', value: 50, label: '50% off your first month' },
  { code: 'FREESIM', kind: 'freesim', value: 0, label: 'Free SIM card' },
  { code: 'VOUCHER25', kind: 'voucher', value: 25, label: '$25 voucher added to your balance' },
];

export const ACCOUNT_PROMOS = {
  LOYAL5: { title: '$5 off your next 3 bills', detail: 'Applied automatically at renewal.', months: 3, monthly: 5 },
  DATA5: { title: 'Free 5 GB data top-up', detail: 'Added to this cycle.', addOnId: 'data-5' },
} as const;

export const VOUCHERS: Record<string, number> = { VOUCHER25: 25, GIFT10: 10 };

/** Fictional providers someone might move a number from. */
export const MOBILE_PROVIDERS = ['Halcyon Wireless', 'Pinecone Mobile', 'Brightwave Cellular', 'Northstar Talk', 'Other'];
export const LANDLINE_PROVIDERS = ['Cedar Telephone', 'Maple Line Co.', 'Riverbend Voice', 'Other'];
export const US_STATES = ['AZ', 'CA', 'CO', 'FL', 'GA', 'IL', 'MA', 'NC', 'NY', 'OR', 'TX', 'WA'];

/** Demo customers recognised at sign-in. */
export const DEMO_CUSTOMERS: Record<string, { name: string; hasLine: boolean }> = {
  'sam@nimbus.example': { name: 'Sam Okafor', hasLine: true },
  'priya@nimbus.example': { name: 'Priya Raman', hasLine: false },
};
