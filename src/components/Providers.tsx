'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { initialFlow, useStore } from '../store/useStore';
import { getSource, onSignedOut } from '../data';
import { TransitionSettler } from '../lib/router';

/**
 * App-wide client wiring: loads the saved state after hydration, picks the data source once
 * per page load, sets aside saved progress from the other source, and sends a visitor whose
 * live session ended to sign-in with the reason.
 */
export function Providers() {
  const router = useRouter();

  useEffect(() => {
    void useStore.persist.rehydrate();
  }, []);

  useEffect(() => {
    onSignedOut((reason) => {
      useStore.setState((s) => ({ account: s.account?.source === 'api' ? null : s.account, flow: s.flow.source === 'api' ? { ...initialFlow } : s.flow }));
      const notice = reason === 'DEMO_SESSION_EXPIRED' ? 'expired' : 'ended';
      router.push(`/signin?notice=${notice}&next=${encodeURIComponent(window.location.pathname)}`);
    });
  }, [router]);

  useEffect(() => {
    void Promise.all([getSource(), useStore.persist.hasHydrated() ? null : new Promise<void>((r) => useStore.persist.onFinishHydration(() => r()))]).then(([src]) => {
      const s = useStore.getState();
      const patch: Partial<typeof s> = {};
      if (s.flow.source && s.flow.source !== src.kind) patch.flow = { ...initialFlow };
      if (s.account && (s.account.source ?? 'mock') !== src.kind) {
        patch.account = null;
        patch.flow = { ...initialFlow };
      }
      if (Object.keys(patch).length) useStore.setState(patch);
    });
  }, []);

  return <TransitionSettler />;
}

export function SkipLink() {
  return (
    <a
      href="#main"
      onClick={(e) => {
        e.preventDefault();
        document.getElementById('main')?.focus();
      }}
      className="sr-only z-50 rounded-pill bg-brand px-5 py-3 font-semibold text-on-brand focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
    >
      Skip to content
    </a>
  );
}
