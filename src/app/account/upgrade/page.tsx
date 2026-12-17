import type { Metadata } from 'next';
import { Eligibility } from '@/views/account/Upgrade';

export const metadata: Metadata = { title: 'Upgrade your phone' };

export default function Page() {
  return <Eligibility />;
}
