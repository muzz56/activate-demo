import type { Metadata } from 'next';
import { Review } from '@/views/account/Upgrade';

export const metadata: Metadata = { title: 'Review your upgrade' };

export default function Page() {
  return <Review />;
}
