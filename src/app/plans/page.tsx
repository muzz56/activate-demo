import type { Metadata } from 'next';
import { PlanStep } from '@/views/steps/PlanStep';
import { getPlans } from '@/server/catalog';
import { money } from '@/lib/format';
import { OG_IMAGE } from '@/lib/site';

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const { plans } = await getPlans();
  const paid = plans.filter((p) => !p.trialDays);
  const from = Math.min(...paid.map((p) => p.price));
  return {
    title: 'Prepaid plans',
    description: `Nimbus Mobile prepaid plans from ${money(from)} a month, or free for 30 days. No contract and no credit check. A fictional carrier, for this demo.`,
    alternates: { canonical: '/plans' },
    openGraph: { title: 'Nimbus Mobile prepaid plans (demo)', url: '/plans', images: [OG_IMAGE] },
  };
}

export default async function PlansPage() {
  const { plans } = await getPlans();
  return <PlanStep plans={plans} />;
}
