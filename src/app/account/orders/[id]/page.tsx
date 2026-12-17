import type { Metadata } from 'next';
import { OrderTracker } from '@/views/account/Orders';

export const metadata: Metadata = { title: 'Order status' };

export default function Page() {
  return <OrderTracker />;
}
