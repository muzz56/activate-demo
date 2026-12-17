import type { Metadata } from 'next';
import { SignInPage } from '@/views/SignInPage';

export const metadata: Metadata = {
  title: 'Sign in',
  description: 'Sign in to your Nimbus Mobile account with a code we email you. A fictional carrier, for this demo.',
  robots: { index: false },
};

type Props = { searchParams: Promise<{ notice?: string; next?: string }> };

export default async function Page({ searchParams }: Props) {
  const { notice, next } = await searchParams;
  return <SignInPage notice={notice === 'expired' || notice === 'ended' || notice === 'required' ? notice : undefined} next={next} />;
}
