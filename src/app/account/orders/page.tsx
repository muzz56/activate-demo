import type { Metadata } from 'next';
import { OrdersPage } from '@/views/account/Orders';

export const metadata: Metadata = { title: 'Orders' };

export default function Page() {
  return <OrdersPage />;
}
