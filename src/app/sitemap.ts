import type { MetadataRoute } from 'next';
import { getPhones } from '@/server/catalog';
import { SITE_URL } from '@/lib/site';

export const revalidate = 3600;

/** The public, indexable pages. Account and activation steps are private to each visitor. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { phones } = await getPhones();
  const now = new Date();
  return [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE_URL}/plans`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/phones`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    ...phones.map((p) => ({ url: `${SITE_URL}/phones/${p.id}`, lastModified: now, changeFrequency: 'monthly' as const, priority: 0.7 })),
  ];
}
