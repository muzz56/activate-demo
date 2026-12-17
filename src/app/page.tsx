import { Landing } from '@/views/Landing';
import { getPlans } from '@/server/catalog';

/** Prerendered at build, then regenerated at most hourly (ISR) with the API's plan prices. */
export const revalidate = 3600;

export default async function Home() {
  const { plans } = await getPlans();
  return <Landing plans={plans} />;
}

