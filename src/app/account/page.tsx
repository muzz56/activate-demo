import type { Metadata } from 'next';
import { Overview } from '@/views/account/Overview';

export const metadata: Metadata = { title: 'Overview' };

export default function Page() {
  return <Overview />;
}
