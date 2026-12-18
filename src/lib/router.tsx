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

/** The view transition waiting for its new route to draw the shared element. */
let settling: { path: string; done: () => void } | null = null;

export function useNavigate() {
  const router = useRouter();
  return (to: string | number, opts?: { replace?: boolean; state?: unknown; morphFrom?: HTMLElement | null }) => {
    if (typeof to === 'number') return router.back();
    try {
      if (opts?.state !== undefined) sessionStorage.setItem(STATE_KEY, JSON.stringify({ to, state: opts.state }));
    } catch {
      /* private mode: state is a nicety */
    }
    const go = () => (opts?.replace ? router.replace(to) : router.push(to));
    const from = opts?.morphFrom;
    // Shared-element transition: `from` grows into the element named "plan" on the next route.
    // Browsers without the View Transitions API, and reduced motion, get a plain navigation.
    if (!from || typeof document.startViewTransition !== 'function' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return go();
    from.style.viewTransitionName = 'plan';
    document.startViewTransition(
      () =>
        new Promise<void>((resolve) => {
          const finish = () => {
            window.clearTimeout(timer);
            settling = null;
            resolve();
          };
          const timer = window.setTimeout(finish, 1200);
          settling = { path: to.split('?')[0], done: finish };
          go();
        }),
    );
  };
}

/** Mounted once: ends a running view transition as soon as the new route has drawn its shared element. */
export function TransitionSettler() {
  const pathname = usePathname();
  useEffect(() => {
    const s = settling;
    if (!s || s.path !== pathname) return;
    // Rendering (and so requestAnimationFrame) is paused while a view transition waits on its update,
    // so watch the DOM for the named element instead, with a short timer as the backstop.
    const ready = () => !!document.querySelector('[style*="view-transition-name"]');
    if (ready()) return s.done();
    const mo = new MutationObserver(() => {
      if (ready()) {
        mo.disconnect();
        clearTimeout(timer);
        s.done();
      }
    });
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style'] });
    const timer = setTimeout(() => {
      mo.disconnect();
      s.done();
    }, 400);
    return () => {
      mo.disconnect();
      clearTimeout(timer);
    };
  }, [pathname]);
  return null;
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
