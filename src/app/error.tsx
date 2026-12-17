'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { Icon } from '@/components/ui';

/** Something failed while rendering a page. The header and footer stay, so there's a way on. */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.warn('Page failed', error.digest ?? error.message);
  }, [error]);
  return (
    <div className="mx-auto max-w-xl px-5 py-16 sm:py-24" role="alert">
      <span className="flex h-12 w-12 items-center justify-center rounded-md bg-warning-soft text-warning">
        <Icon name="alert" className="h-6 w-6" />
      </span>
      <h1 className="mt-5 font-display text-[26px] font-bold leading-8 tracking-[-0.025em] sm:text-title">Something went wrong on our side</h1>
      <p className="mt-3 text-muted">Your details are safe. Try again, and if it keeps happening, start over from the home page.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button type="button" className="btn-primary" onClick={reset}>
          <Icon name="refresh" className="h-4 w-4" />
          Try again
        </button>
        <Link href="/" className="btn-quiet">
          Home
        </Link>
      </div>
    </div>
  );
}
