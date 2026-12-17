'use client';

import { useEffect } from 'react';
import { Notice } from '@/components/ui';

/** A screen inside the account failed. The frame stays, so the visitor can move on. */
export default function AccountError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.warn('Account screen failed', error.digest ?? error.message);
  }, [error]);
  return (
    <Notice tone="warm" title="This part of your account didn't load" role="alert">
      <p>Something went wrong on our side. Your account is fine.</p>
      <button type="button" className="link mt-2" onClick={reset}>
        Try again
      </button>
    </Notice>
  );
}
