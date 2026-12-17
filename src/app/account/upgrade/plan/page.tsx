import type { Metadata } from 'next';
import { PlanChoice } from '@/views/account/Upgrade';

export const metadata: Metadata = { title: 'Plan' };

export default function Page() {
  return <PlanChoice />;
}
