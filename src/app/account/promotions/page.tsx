import type { Metadata } from 'next';
import { PromotionsPage } from '@/views/account/Promotions';

export const metadata: Metadata = { title: 'Promotions' };

export default function Page() {
  return <PromotionsPage />;
}
