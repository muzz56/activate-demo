import type { Metadata } from 'next';
import { TransferPage } from '@/views/account/Transfer';

export const metadata: Metadata = { title: 'Transfer a number' };

export default function Page() {
  return <TransferPage />;
}
