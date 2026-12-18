'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { Navigate, NavLink, useLocation } from '../../lib/router';
import { useHydrated, useStore } from '../../store/useStore';
import type { Account } from '../../store/types';
import { Icon } from '../../components/ui';
import { AccountSkeleton } from '../../components/Skeletons';
import { formatPhone } from '../../lib/format';
import { ServerAccount, useMaybeAccount } from './AccountContext';

const NAV = [
  { to: '/account', label: 'Overview', icon: 'home', end: true },
  { to: '/account/usage', label: 'Usage', icon: 'usage' },
  { to: '/account/add-ons', label: 'Add-ons', icon: 'data' },
  { to: '/account/billing', label: 'Billing and payments', icon: 'wallet' },
  { to: '/account/promotions', label: 'Promotions', icon: 'tag' },
  { to: '/account/upgrade', label: 'Upgrade your phone', icon: 'phone' },
  { to: '/account/orders', label: 'Orders', icon: 'package' },
  { to: '/account/transfer', label: 'Transfer a number', icon: 'swap' },
  { to: '/account/refer', label: 'Refer a friend', icon: 'hash' },
] as const;

/**
 * The account frame: side navigation around the current screen. With a live session the
 * server has already fetched the account, so the frame and screen render in the first HTML;
 * the offline demo's account lives in the browser and appears once saved state loads.
 */
export function AccountShell({ initial, children }: { initial: Account | null; children: ReactNode }) {
  const hydrated = useHydrated();
  const setAccount = useStore((s) => s.setAccount);

  // Adopt the server's copy, keeping the local-only tools' state (cart, promos, transfers).
  useEffect(() => {
    if (!hydrated || !initial) return;
    const now = useStore.getState().account;
    setAccount(now?.source === 'api' ? { ...initial, cart: now.cart, promos: now.promos, usedCodes: now.usedCodes, transfers: now.transfers } : initial);
  }, [hydrated, initial, setAccount]);

  return (
    <ServerAccount.Provider value={initial}>
      <Frame hydrated={hydrated}>{children}</Frame>
    </ServerAccount.Provider>
  );
}

function Frame({ hydrated, children }: { hydrated: boolean; children: ReactNode }) {
  const account = useMaybeAccount();
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  if (!account) return hydrated ? <Navigate to={`/signin?notice=required&next=${encodeURIComponent(pathname)}`} replace /> : <AccountSkeleton />;
  const current = [...NAV].reverse().find((n) => pathname.startsWith(n.to))?.label ?? 'Overview';

  const links = (
    <ul className="space-y-0.5">
      {NAV.map((n) => (
        <li key={n.to}>
          <NavLink
            to={n.to}
            end={'end' in n}
            onClick={() => setMenuOpen(false)}
            className={({ isActive }) =>
              `relative flex min-h-[44px] items-center gap-3 rounded-sm px-3 text-[15px] font-medium transition-colors duration-fast ${
                isActive ? 'bg-raised font-semibold text-ink before:absolute before:inset-y-2.5 before:left-0 before:w-[3px] before:rounded-full before:bg-brand' : 'text-muted hover:bg-raised hover:text-ink'
              }`
            }
          >
            <Icon name={n.icon} className="h-[18px] w-[18px] shrink-0" />
            {n.label}
            {n.label === 'Add-ons' && account.cart.length > 0 && (
              <span className="num ml-auto inline-flex h-5 min-w-[20px] items-center justify-center rounded-pill bg-brand px-1.5 text-caption font-semibold text-on-brand" aria-label={`${account.cart.length} in cart`}>
                {account.cart.length}
              </span>
            )}
          </NavLink>
        </li>
      ))}
    </ul>
  );

  return (
    // As tall as its skeleton, so the footer stays put when an offline account loads after hydration.
    <div className="mx-auto min-h-[100svh] max-w-6xl px-5 pb-12 pt-6 sm:px-6 sm:pt-8">
      <div className="grid gap-6 lg:grid-cols-[232px_minmax(0,1fr)] lg:gap-10">
        <aside className="lg:sticky lg:top-8 lg:self-start">
          <div className="rounded-lg border border-line bg-surface p-2 lg:border-0 lg:bg-transparent lg:p-0">
            <div className="flex items-center gap-3 px-2 py-2 lg:mb-3 lg:px-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-raised font-display text-sm font-bold text-ink" aria-hidden="true">
                {account.holderName
                  .split(' ')
                  .map((p) => p[0])
                  .slice(0, 2)
                  .join('')}
              </span>
              <div className="min-w-0">
                <p className="truncate font-semibold">{account.holderName}</p>
                <p className="num text-caption text-muted">{formatPhone(account.number)}</p>
              </div>
            </div>
            <button
              type="button"
              className="mt-1 flex min-h-[44px] w-full items-center justify-between rounded-sm bg-raised px-3 text-sm font-semibold lg:hidden"
              aria-expanded={menuOpen}
              aria-controls="account-nav"
              onClick={() => setMenuOpen((o) => !o)}
            >
              <span>
                <span className="text-muted">Menu: </span>
                {current}
              </span>
              <Icon name="chevronDown" className={`h-4 w-4 transition-transform duration-base ${menuOpen ? 'rotate-180' : ''}`} />
            </button>
            <nav id="account-nav" aria-label="Account" className={`${menuOpen ? 'block' : 'hidden'} mt-2 lg:block`}>
              {links}
            </nav>
          </div>
        </aside>
        <div className="min-w-0 motion-safe:animate-enter">
          {children}
        </div>
      </div>
    </div>
  );
}
