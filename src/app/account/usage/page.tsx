import type { Metadata } from 'next';
import { UsagePage } from '@/views/account/Usage';

export const metadata: Metadata = { title: 'Usage' };

export default function Page() {
  return <UsagePage />;
}
