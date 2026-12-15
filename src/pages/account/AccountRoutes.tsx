import { useState } from 'react';
import { Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { useStore } from '../../store/useStore';
import { Icon } from '../../components/ui';
import { formatPhone } from '../../lib/format';
import { Overview } from './Overview';
import { UsagePage } from './Usage';
import { AddOnsPage } from './AddOns';
import { BillingPage } from './Billing';
import { PromotionsPage } from './Promotions';
import { ReferPage } from './Refer';
import { TransferPage } from './Transfer';
import { UpgradeRoutes } from './Upgrade';
import { OrdersPage, OrderTracker } from './Orders';

const NAV = [
  { to: '/account', label: 'Overview', icon: 'bolt', end: true },
  { to: '/account/usage', label: 'Usage', icon: 'refresh' },
  { to: '/account/add-ons', label: 'Add-ons', icon: 'plus' },
  { to: '/account/billing', label: 'Billing and payments', icon: 'card' },
  { to: '/account/promotions', label: 'Promotions', icon: 'globe' },
  { to: '/account/upgrade', label: 'Upgrade your phone', icon: 'phone' },
  { to: '/account/orders', label: 'Orders', icon: 'bag' },
  { to: '/account/transfer', label: 'Transfer a number', icon: 'swap' },
  { to: '/account/refer', label: 'Refer a friend', icon: 'hash' },
] as const;

export function AccountRoutes() {
  const account = useStore((s) => s.account);
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  if (!account) return <Navigate to="/" replace />;
  const current = [...NAV].reverse().find((n) => pathname.startsWith(n.to))?.label ?? 'Overview';

  const links = (
    <ul className="space-y-1">
      {NAV.map((n) => (
        <li key={n.to}>
          <NavLink
            to={n.to}
            end={'end' in n}
            onClick={() => setMenuOpen(false)}
            className={({ isActive }) =>
              `flex min-h-[44px] items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-colors ${
                isActive ? 'bg-accent/15 text-ink ring-1 ring-accent/50' : 'text-muted hover:bg-raised/60 hover:text-ink'
              }`
            }
          >
            <Icon name={n.icon} className="h-4 w-4 shrink-0" />
            {n.label}
            {n.label === 'Add-ons' && account.cart.length > 0 && (
              <span className="ml-auto rounded-full bg-warm px-2 text-xs font-bold text-bg" aria-label={`${account.cart.length} in cart`}>
                {account.cart.length}
              </span>
            )}
          </NavLink>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-8">
        <aside className="lg:sticky lg:top-6 lg:self-start">
          <div className="panel p-3">
            <div className="flex items-center gap-3 px-2 py-2">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-extrabold text-bg" aria-hidden="true">
                {account.holderName
                  .split(' ')
                  .map((p) => p[0])
                  .slice(0, 2)
                  .join('')}
              </span>
              <div className="min-w-0">
                <p className="truncate font-bold">{account.holderName}</p>
                <p className="font-mono text-xs text-muted">{formatPhone(account.number)}</p>
              </div>
            </div>
            <button
              type="button"
              className="mt-2 flex min-h-[44px] w-full items-center justify-between rounded-xl border border-line px-3 text-sm font-semibold lg:hidden"
              aria-expanded={menuOpen}
              aria-controls="account-nav"
              onClick={() => setMenuOpen((o) => !o)}
            >
              <span>
                <span className="text-muted">Menu: </span>
                {current}
              </span>
              <svg className={`h-4 w-4 transition-transform ${menuOpen ? 'rotate-180' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
            <nav id="account-nav" aria-label="Account" className={`${menuOpen ? 'block' : 'hidden'} mt-2 lg:block`}>
              {links}
            </nav>
          </div>
        </aside>
        <div className="min-w-0 motion-safe:animate-rise">
          <Routes>
            <Route index element={<Overview />} />
            <Route path="usage" element={<UsagePage />} />
            <Route path="add-ons" element={<AddOnsPage />} />
            <Route path="billing" element={<BillingPage />} />
            <Route path="promotions" element={<PromotionsPage />} />
            <Route path="refer" element={<ReferPage />} />
            <Route path="transfer" element={<TransferPage />} />
            <Route path="upgrade/*" element={<UpgradeRoutes />} />
            <Route path="orders" element={<OrdersPage />} />
            <Route path="orders/:id" element={<OrderTracker />} />
            <Route path="*" element={<Navigate to="/account" replace />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}
