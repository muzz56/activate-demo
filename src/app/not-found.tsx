import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/components/ui';

export const metadata: Metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-5 py-16 sm:py-24">
      <span className="flex h-12 w-12 items-center justify-center rounded-md bg-brand-soft text-brand-text">
        <Icon name="info" className="h-6 w-6" />
      </span>
      <h1 className="mt-5 font-display text-[26px] font-bold leading-8 tracking-[-0.025em] sm:text-title">That page doesn&apos;t exist</h1>
      <p className="mt-3 text-muted">The link may be old, or the address has a typo. Here are the places most people are looking for.</p>
      <ul className="mt-8 flex flex-wrap gap-3">
        <li>
          <Link href="/plans" className="btn-primary">
            See plans
          </Link>
        </li>
        <li>
          <Link href="/phones" className="btn-secondary">
            Browse phones
          </Link>
        </li>
        <li>
          <Link href="/" className="btn-quiet">
            Home
          </Link>
        </li>
      </ul>
    </div>
  );
}
