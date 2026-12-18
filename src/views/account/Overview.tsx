'use client';

import { useAccount } from './AccountContext';
import { useLayoutEffect, useState } from 'react';
import { Link } from '../../lib/router';
import { Amount, Icon, Spinner, type IconName } from '../../components/ui';
import { formatPhone, money } from '../../lib/format';
import { PlanDialog, SectionHeader, StatusBanner, cardLabel, savingsTip, upcomingBill, useFlash, usePayNow } from './shared';
import { AddOnBars, UsageRadials, useRefreshUsage } from './UsageWidgets';

const SHORTCUTS: { to: string; icon: IconName; title: string; body: string }[] = [
  { to: '/account/upgrade', icon: 'phone', title: 'Upgrade your phone', body: 'Check eligibility and get a trade-in quote' },
  { to: '/account/transfer', icon: 'swap', title: 'Transfer a number', body: 'Bring a mobile or home phone number' },
  { to: '/account/refer', icon: 'hash', title: 'Refer a friend', body: 'You both get $10 in credit' },
];

/**
 * In the offline demo, usage loads in a beat on first visit, like a real account would.
 * Live data arrives already rendered from the server, so there is nothing to wait for.
 */
function useFirstLoad(simulate: boolean) {
  const [loading, setLoading] = useState(false);
  useLayoutEffect(() => {
    if (!simulate || sessionStorage.getItem('nimbus-usage-loaded')) return;
    setLoading(true);
    const t = window.setTimeout(() => {
      sessionStorage.setItem('nimbus-usage-loaded', '1');
      setLoading(false);
    }, 650);
    return () => window.clearTimeout(t);
  }, [simulate]);
  return loading;
}

export function Overview() {
  const account = useAccount();
  const { flash, node } = useFlash();
  const { pay, busy: paying } = usePayNow();
  const { refresh, busy: refreshing } = useRefreshUsage();
  const firstLoad = useFirstLoad(account.source !== 'api');
  const [planFor, setPlanFor] = useState<string | null>(null);
  const bill = upcomingBill(account);
  const tip = savingsTip(account);
  const first = account.holderName.split(' ')[0];
  const short = bill.total > account.balance && !account.autopay ? round(bill.total - account.balance) : 0;

  return (
    <div className="space-y-6">
      <SectionHeader
        title={`Hi ${first}`}
        intro={
          <span className="num">
            {formatPhone(account.number)}
            {account.extraLines.map((l) => ` · ${l.label} ${formatPhone(l.number)}`).join('')}
          </span>
        }
        action={
          <button
            type="button"
            className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-pill px-3 text-sm font-semibold text-muted transition-colors duration-fast hover:bg-raised hover:text-ink sm:self-auto"
            onClick={() => refresh(flash)}
            disabled={refreshing}
          >
            {refreshing ? <Spinner /> : <Icon name="refresh" className="h-4 w-4" />}
            {refreshing ? 'Refreshing…' : 'Refresh usage'}
          </button>
        }
      />
      {node}
      <StatusBanner account={account} onPay={() => pay(flash)} busy={paying} />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
        <section aria-labelledby="ov-usage" className="panel p-5 sm:p-6">
          <div className="flex items-baseline justify-between gap-2">
            <h2 id="ov-usage" className="text-h3">
              This month's usage
            </h2>
            <Link to="/account/usage" className="btn-quiet text-sm">
              Usage history
            </Link>
          </div>
          <div className="mt-5">
            <UsageRadials account={account} size="sm" loading={firstLoad || refreshing} />
          </div>
          <div className="mt-6 border-t border-line pt-5">
            <div className="mb-4 flex items-baseline justify-between gap-2">
              <h3 className="text-sm font-semibold">Add-ons</h3>
              <Link to="/account/add-ons" className="btn-quiet relative min-h-0 text-sm after:absolute after:inset-x-0 after:-inset-y-3 after:content-['']">
                Add more
              </Link>
            </div>
            <AddOnBars account={account} />
          </div>
        </section>

        <section aria-labelledby="ov-money" className="panel flex flex-col p-0">
          <h2 id="ov-money" className="px-5 pt-5 text-h3 sm:px-6 sm:pt-6">
            Money
          </h2>
          <dl className="mt-3 divide-y divide-line border-y border-line">
            <div className="px-5 py-4 sm:px-6">
              <dt className="text-caption text-muted">Balance</dt>
              <dd className="mt-1">
                <Amount value={account.balance} size="md" />
              </dd>
              <dd className="text-caption text-subtle">Used first at renewal</dd>
            </div>
            <div className="px-5 py-4 sm:px-6">
              <dt className="text-caption text-muted">Next payment</dt>
              <dd className="mt-1">
                <Amount value={bill.due} size="md" />
              </dd>
              <dd className="num text-caption text-subtle">
                {bill.renewLabel}
                {bill.fromBalance > 0 ? ` · after ${money(bill.fromBalance)} from balance` : ''}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 px-5 py-3.5 text-sm sm:px-6">
              <dt className="text-muted">Auto-pay</dt>
              <dd className={`flex items-center gap-1.5 font-semibold ${account.autopay ? 'text-success' : 'text-warning'}`}>
                <span className={`h-2 w-2 rounded-full ${account.autopay ? 'bg-success' : 'bg-warning'}`} aria-hidden="true" />
                {account.autopay ? 'On' : 'Off'}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 px-5 py-3.5 text-sm sm:px-6">
              <dt className="text-muted">Card</dt>
              <dd className="num truncate font-medium">{cardLabel(account)}</dd>
            </div>
          </dl>
          {short > 0 && (
            <p className="flex items-start gap-2 bg-warning-soft px-5 py-3 text-caption sm:px-6">
              <Icon name="alert" className="mt-px h-4 w-4 shrink-0 text-warning" />
              <span className="num">
                {money(short)} short for your {bill.renewLabel} renewal.
              </span>
            </p>
          )}
          <div className="mt-auto flex flex-wrap gap-x-5 gap-y-1 px-5 py-4 sm:px-6">
            <Link to="/account/billing" className="btn-quiet text-sm">
              Add funds
            </Link>
            <Link to="/account/billing" className="btn-quiet text-sm">
              Bill details
            </Link>
          </div>
        </section>
      </div>

      {tip && (
        <section aria-labelledby="ov-save" className="flex flex-col gap-4 rounded-lg bg-brand-soft p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex gap-3">
            <Icon name="tag" className="mt-0.5 h-5 w-5 shrink-0 text-brand-text" />
            <div>
              <h2 id="ov-save" className="text-h3">
                {tip.kind === 'save' ? 'You could be saving' : tip.kind === 'trial' ? 'Keep your line after the trial' : 'Running low on data?'}
              </h2>
              <p className="mt-1 max-w-[40rem] text-sm text-muted">{tip.text}</p>
            </div>
          </div>
          <button type="button" className={`${account.status === 'active' ? 'btn-primary' : 'btn-secondary'} shrink-0`} onClick={() => setPlanFor(tip.plan.id)}>
            See {tip.plan.name}
          </button>
        </section>
      )}

      <section aria-labelledby="ov-more" className="panel p-0">
        <h2 id="ov-more" className="sr-only">
          More for your line
        </h2>
        <ul className="grid divide-y divide-line md:grid-cols-3 md:divide-x md:divide-y-0">
          {SHORTCUTS.map((t) => (
            <li key={t.to}>
              <Link to={t.to} className="group flex h-full items-center gap-3 px-5 py-4 transition-colors duration-fast hover:bg-raised">
                <Icon name={t.icon} className="h-5 w-5 shrink-0 text-muted" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">{t.title}</span>
                  <span className="block text-caption text-muted">{t.body}</span>
                </span>
                <Icon name="chevronRight" className="h-4 w-4 shrink-0 text-subtle transition-transform duration-fast group-hover:translate-x-0.5" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <PlanDialog open={!!planFor} initial={planFor ?? undefined} onClose={() => setPlanFor(null)} onDone={flash} />
    </div>
  );
}

const round = (n: number) => Math.round(n * 100) / 100;
