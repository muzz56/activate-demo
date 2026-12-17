import 'server-only';
import { DEVICES, PLANS, type Device, type Plan } from '@/data/catalog';
import { DevicesDocument, PlansDocument, type DevicesQuery, type PlansQuery } from '@/data/gql/graphql';
import { API_URL } from './nimbus';

/**
 * Plans and phones for the public pages, from the Nimbus API at build time and on each
 * revalidation (ISR). If the API is down then, the page still builds from the catalog
 * bundled with the app, and the next revalidation tries the API again.
 */
export const CATALOG_REVALIDATE = 3600;

export type CatalogSource = 'api' | 'bundled';

async function query<T>(doc: { toString(): string }): Promise<T | null> {
  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ query: doc.toString(), variables: {} }),
      next: { revalidate: CATALOG_REVALIDATE, tags: ['catalog'] },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { data?: T };
    return json.data ?? null;
  } catch {
    return null;
  }
}

const NETWORKS = new Set(['4G LTE', '5G', '5G+']);

export async function getPlans(): Promise<{ plans: Plan[]; source: CatalogSource }> {
  const data = await query<PlansQuery>(PlansDocument);
  if (!data?.plans?.length) return { plans: PLANS, source: 'bundled' };
  // The API owns prices and allowances; copy the bundled plan for anything it doesn't send.
  const plans = data.plans.map((p): Plan => {
    const local = PLANS.find((l) => l.id === p.id);
    return {
      id: p.id,
      name: p.name,
      price: p.price.cents / 100,
      dataGb: p.dataGb ?? null,
      minutes: p.minutes ?? null,
      texts: p.texts ?? null,
      hotspotGb: p.hotspotGb ?? local?.hotspotGb ?? 0,
      speed: p.speed ?? local?.speed ?? '',
      network: (NETWORKS.has(p.network ?? '') ? p.network : (local?.network ?? '5G')) as Plan['network'],
      tagline: p.tagline ?? local?.tagline ?? '',
      perks: p.perks?.length ? p.perks : (local?.perks ?? []),
      trialDays: p.trialDays ?? undefined,
      popular: p.popular ?? local?.popular,
    };
  });
  // Keep Activate's order (trial last on the page), which the API may not share.
  plans.sort((a, b) => PLANS.findIndex((l) => l.id === a.id) - PLANS.findIndex((l) => l.id === b.id));
  return { plans, source: 'api' };
}

export type PhoneStock = Record<string, boolean>;

export async function getPhones(): Promise<{ phones: Device[]; stock: PhoneStock; source: CatalogSource }> {
  const data = await query<DevicesQuery>(DevicesDocument);
  if (!data?.devices?.length) return { phones: DEVICES, stock: {}, source: 'bundled' };
  const stock: PhoneStock = {};
  const phones = data.devices.map((d): Device => {
    const local = DEVICES.find((l) => l.id === d.id);
    const firstColor = d.colors[0]?.id;
    const prices = d.variants.filter((v) => v.colorId === firstColor).map((v) => ({ gb: v.storageGb, price: v.price.cents / 100 }));
    prices.sort((a, b) => a.gb - b.gb);
    const base = prices[0]?.price ?? (local?.basePrice ?? 0);
    for (const v of d.variants) stock[v.sku.toLowerCase()] = v.inStock;
    return {
      id: d.id,
      name: d.name,
      maker: d.maker,
      blurb: d.blurb ?? local?.blurb ?? '',
      basePrice: base,
      storage: prices.length ? prices.map((p) => ({ gb: p.gb, delta: Math.round((p.price - base) * 100) / 100 })) : (local?.storage ?? []),
      colors: d.colors.map((c) => ({ id: c.id, name: c.name, hex: c.hex })),
      specs: d.specs?.length ? d.specs : (local?.specs ?? []),
      fold: d.foldable ?? local?.fold,
    };
  });
  return { phones, stock, source: 'api' };
}

export async function getPhone(id: string) {
  const { phones, stock, source } = await getPhones();
  return { phone: phones.find((p) => p.id === id) ?? null, stock, source };
}
