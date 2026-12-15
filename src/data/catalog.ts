// All brands, devices, plans and providers below are fictional.

export const BRAND = { name: 'Nimbus Mobile', short: 'Nimbus' } as const;

export interface Plan {
  id: string;
  name: string;
  price: number;
  dataGb: number | null; // null = unlimited high-speed
  tagline: string;
  perks: string[];
  popular?: boolean;
}

export const PLANS: Plan[] = [
  {
    id: 'drizzle',
    name: 'Drizzle',
    price: 25,
    dataGb: 10,
    tagline: 'For light scrollers',
    perks: ['10 GB high-speed data', 'Unlimited talk and text', 'Wi-Fi calling'],
  },
  {
    id: 'breeze',
    name: 'Breeze',
    price: 35,
    dataGb: 40,
    tagline: 'The everyday pick',
    perks: ['40 GB high-speed data', 'Unlimited talk and text', '10 GB hotspot', 'Wi-Fi calling'],
    popular: true,
  },
  {
    id: 'gale',
    name: 'Gale',
    price: 45,
    dataGb: 80,
    tagline: 'Stream without counting',
    perks: ['80 GB high-speed data', 'Unlimited talk and text', '25 GB hotspot', 'Calls to 20 countries'],
  },
  {
    id: 'storm',
    name: 'Storm',
    price: 60,
    dataGb: null,
    tagline: 'No ceiling at all',
    perks: ['Unlimited high-speed data', 'Unlimited talk and text', '50 GB hotspot', 'Calls to 60 countries', '2 roam days / month'],
  },
];

export const planById = (id: string | null | undefined) => PLANS.find((p) => p.id === id) ?? null;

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
  esim: boolean;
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
      { id: 'dusk', name: 'Dusk', hex: '#4B4F8F' },
      { id: 'mint', name: 'Mint', hex: '#9BE3C4' },
      { id: 'chalk', name: 'Chalk', hex: '#E9E6F2' },
    ],
    esim: true,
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
      { id: 'graphite', name: 'Graphite', hex: '#5A5C6E' },
      { id: 'aurora', name: 'Aurora', hex: '#B9A7FF' },
      { id: 'sand', name: 'Sand', hex: '#D8C3A0' },
    ],
    esim: true,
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
      { id: 'ocean', name: 'Ocean', hex: '#3E8ED0' },
      { id: 'coral', name: 'Coral', hex: '#FF8A7A' },
    ],
    esim: true,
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
      { id: 'night', name: 'Night', hex: '#4A4F96' },
      { id: 'frost', name: 'Frost', hex: '#BFE6FF' },
    ],
    esim: true,
  },
];

export const deviceById = (id: string | null | undefined) => DEVICES.find((d) => d.id === id) ?? null;

export const devicePrice = (device: Device, storageGb: number) =>
  device.basePrice + (device.storage.find((s) => s.gb === storageGb)?.delta ?? 0);

/**
 * Fictional type-allocation codes (first 8 digits of an IMEI) used by the
 * compatibility checker. Unknown codes fall back to a deterministic guess.
 */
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
    reason: 'This phone is locked to another provider. Ask them to unlock it, then check again.',
  },
};

export const SAMPLE_TACS = {
  compatible: '35874211',
  noEsim: '35102233',
  incompatible: '01234567',
  locked: '35990011',
};

export interface AddOn {
  id: string;
  name: string;
  price: number;
  description: string;
  dataGb?: number;
  intlMinutes?: number;
}

export const ADDONS: AddOn[] = [
  { id: 'data-5', name: '5 GB data top-up', price: 10, description: 'Adds 5 GB high-speed data to this cycle.', dataGb: 5 },
  { id: 'data-15', name: '15 GB data top-up', price: 25, description: 'Adds 15 GB high-speed data to this cycle.', dataGb: 15 },
  { id: 'intl-300', name: 'World calling 300', price: 8, description: '300 minutes to 80 countries this cycle.', intlMinutes: 300 },
  { id: 'roam-day', name: 'Roam day pass', price: 7, description: 'Use your plan abroad for 24 hours.' },
];

/** Fictional providers someone might be moving their number from. */
export const OTHER_PROVIDERS = ['Halcyon Wireless', 'Pinecone Mobile', 'Brightwave Cellular', 'Northstar Talk', 'Other'];

export const AREA_CODES = ['206', '312', '415', '512', '617', '720'];
