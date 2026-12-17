import type { Metadata } from 'next';
import { PhoneDetail } from '@/views/account/Upgrade';

export const metadata: Metadata = { title: 'Phone details' };

export default function Page() {
  return <PhoneDetail />;
}
