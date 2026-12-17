'use client';

/**
 * A thin layer over next/navigation with the small API the screens were written against
 * (Link `to`, useNavigate, Navigate, useLocation().state), so each screen is a real Next.js
 * route without rewriting its navigation calls.
 */
import NextLink from 'next/link';
import { useParams as useNextParams, usePathname, useRouter } from 'next/navigation';
import { forwardRef, useEffect, type AnchorHTMLAttributes, type ReactNode } from 'react';
import { useHydrated } from '../store/useStore';

/** Navigation state lives for one hop, like history state, without putting it in the URL. */
const STATE_KEY = 'nimbus-nav-state';

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & { to: string; replace?: boolean; children?: ReactNode; prefetch?: boolean };

export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link({ to, replace, prefetch, ...rest }, ref) {
  return <NextLink ref={ref} href={to} replace={replace} prefetch={prefetch} {...rest} />;
});

export function useNavigate() {
  const router = useRouter();
  return (to: string | number, opts?: { replace?: boolean; state?: unknown }) => {
    if (typeof to === 'number') return router.back();
    try {
      if (opts?.state !== undefined) sessionStorage.setItem(STATE_KEY, JSON.stringify({ to, state: opts.state }));
    } catch {
      /* private mode: state is a nicety */
    }
    if (opts?.replace) router.replace(to);
    else router.push(to);
  };
}

export function useLocation() {
  const pathname = usePathname() ?? '/';
  // Read after hydration, so the first render matches the server's.
  const hydrated = useHydrated();
  let state: unknown = null;
  if (hydrated) {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STATE_KEY) ?? 'null') as { to: string; state: unknown } | null;
      if (saved && saved.to === pathname) state = saved.state;
    } catch {
      state = null;
    }
  }
  return { pathname, state };
}

export function useParams<T extends Record<string, string>>() {
  return useNextParams() as unknown as Partial<T>;
}

/**
 * Redirects after render, for the client-side guards (the server-side ones use redirect()).
 * It waits for the saved progress to load, so a guard that passes once it has loaded never
 * redirects on the first, server-matching render.
 */
export function Navigate({ to, replace = true }: { to: string; replace?: boolean }) {
  const router = useRouter();
  const hydrated = useHydrated();
  useEffect(() => {
    if (!hydrated) return;
    if (replace) router.replace(to);
    else router.push(to);
  }, [router, to, replace, hydrated]);
  return null;
}

type NavLinkProps = Omit<LinkProps, 'className'> & { end?: boolean; className?: string | ((s: { isActive: boolean }) => string) };

/** A link that knows when it points at the current page, and says so with aria-current. */
export function NavLink({ to, end, className, ...rest }: NavLinkProps) {
  const pathname = usePathname() ?? '';
  const isActive = end ? pathname === to : pathname === to || pathname.startsWith(`${to}/`);
  return <Link to={to} aria-current={isActive ? 'page' : undefined} className={typeof className === 'function' ? className({ isActive }) : className} {...rest} />;
}
