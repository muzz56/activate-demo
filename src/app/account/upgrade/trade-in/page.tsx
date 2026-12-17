import type { Metadata } from 'next';
import { TradeIn } from '@/views/account/Upgrade';

export const metadata: Metadata = { title: 'Trade-in' };

export default function Page() {
  return <TradeIn />;
}
