import type { Metadata } from 'next';
import { AlreadyActive } from '@/views/steps/AlreadyActive';

export const metadata: Metadata = { title: 'You already have a line', robots: { index: false } };

export default function Page() {
  return <AlreadyActive />;
}
