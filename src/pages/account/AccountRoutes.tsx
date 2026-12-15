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

export function AccountRoutes() {
  const account = useStore((s) => s.account);
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  if (!account) return <Navigate to="/" replace />;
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
    <div className="mx-auto max-w-6xl px-5 pb-12 pt-6 sm:px-6 sm:pt-8">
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
