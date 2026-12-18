'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/** Page heading that takes focus on mount so route changes are announced. */
export function PageTitle({ children, docTitle, className = '' }: { children: ReactNode; docTitle: string; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    document.title = `${docTitle} · Nimbus Activate (demo)`;
    // Only move focus after in-app navigation, not on first page load.
    if (window.__nimbusNavigated) ref.current?.focus({ preventScroll: true });
    window.__nimbusNavigated = true;
  }, [docTitle]);
  return (
    <h1 ref={ref} tabIndex={-1} className={`font-display text-[32px] font-bold leading-[1.04] tracking-[-0.04em] sm:text-[44px] ${className}`}>
      {children}
    </h1>
  );
}

declare global {
  interface Window {
    __nimbusNavigated?: boolean;
  }
}
