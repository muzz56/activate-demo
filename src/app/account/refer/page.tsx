import type { Metadata } from 'next';
import { ReferPage } from '@/views/account/Refer';

export const metadata: Metadata = { title: 'Refer a friend' };

export default function Page() {
  return <ReferPage />;
}
