import type { Metadata } from 'next';
import { Browse } from '@/views/account/Upgrade';

export const metadata: Metadata = { title: 'Choose a phone' };

export default function Page() {
  return <Browse />;
}
