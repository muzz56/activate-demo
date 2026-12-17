import type { Metadata } from 'next';
import { HowToPay } from '@/views/account/Upgrade';

export const metadata: Metadata = { title: 'How to pay' };

export default function Page() {
  return <HowToPay />;
}
