import type { Metadata } from 'next';
import { AddOnsPage } from '@/views/account/AddOns';

export const metadata: Metadata = { title: 'Add-ons' };

export default function Page() {
  return <AddOnsPage />;
}
