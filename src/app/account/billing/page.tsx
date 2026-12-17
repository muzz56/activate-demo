import type { Metadata } from 'next';
import { BillingPage } from '@/views/account/Billing';

export const metadata: Metadata = { title: 'Billing and payments' };

export default function Page() {
  return <BillingPage />;
}
