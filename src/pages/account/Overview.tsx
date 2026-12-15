import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../../store/useStore';
import { Icon, Spinner } from '../../components/ui';
import { formatPhone, money } from '../../lib/format';
import { PlanDialog, SectionHeader, StatusBanner, savingsTip, upcomingBill, useFlash, usePayNow } from './shared';
import { AddOnBars, UsageRadials, useRefreshUsage } from './UsageWidgets';

export function Overview() {
  const account = useStore((s) => s.account)!;
  const { flash, node } = useFlash();
  const { pay, busy: paying } = usePayNow();
  const { refresh, busy: refreshing } = useRefreshUsage();
  const [planFor, setPlanFor] = useState<string | null>(null);
  const bill = upcomingBill(account);
  const tip = savingsTip(account);
  const first = account.holderName.split(' ')[0];

  return (
    <div className="space-y-6">
      <SectionHeader
        title={`Hi ${first}`}
        intro={<>Line {formatPhone(account.number)}{account.extraLines.map((l) => ` · ${l.label} ${formatPhone(l.number)}`).join('')}</>}
        action={
          <button type="button" className="btn-ghost self-start" onClick={() => refresh(flash)} disabled={refreshing}>
            {refreshing ? <Spinner /> : <Icon name="refresh" className="h-4 w-4" />}
            {refreshing ? 'Refreshing…' : 'Refresh usage'}
          </button>
        }
      />
      {node}
      <StatusBanner account={account} onPay={() => pay(flash)} busy={paying} />

      <section aria-labelledby="ov-usage" className="panel p-5 sm:p-6">
        <div className="flex items-baseline justify-between gap-2">
          <h2 id="ov-usage" className="text-lg font-bold">
            Plan usage
          </h2>
          <Link to="/account/usage" className="btn-quiet">
            Usage history
          </Link>
        </div>
        <div className="mt-5">
          <UsageRadials account={account} size="sm" />
        </div>
        <div className="mt-6 border-t border-line pt-5">
          <h3 className="mb-4 font-semibold">Add-on usage</h3>
          <AddOnBars account={account} />
        </div>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <section aria-labelledby="ov-funds" className="panel p-5 sm:p-6">
          <h2 id="ov-funds" className="text-lg font-bold">
            Available funds
          </h2>
          <p className="mt-2 text-3xl font-extrabold">{money(account.balance)}</p>
          <p className="text-sm text-muted">Used first at renewal, before your card.</p>
          <Link to="/account/billing" className="btn-ghost mt-4">
            Add funds
          </Link>
        </section>
        <section aria-labelledby="ov-bill" className="panel p-5 sm:p-6">
          <h2 id="ov-bill" className="text-lg font-bold">
            Upcoming bill
          </h2>
          <p className="mt-2 text-3xl font-extrabold">{money(bill.due)}</p>
          <p className="text-sm text-muted">
            Due {bill.renewLabel}
            {bill.fromBalance > 0 ? ` after ${money(bill.fromBalance)} from your balance` : ''} · auto-pay {account.autopay ? 'on' : 'off'}
          </p>
          <Link to="/account/billing" className="btn-ghost mt-4">
            See bill details
          </Link>
        </section>
      </div>

      {tip && (
        <section aria-labelledby="ov-save" className="panel flex flex-col gap-4 border-accent/50 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <h2 id="ov-save" className="text-lg font-bold">
              {tip.kind === 'save' ? 'You could be saving' : tip.kind === 'trial' ? 'Keep your line after the trial' : 'Running low on data?'}
            </h2>
            <p className="mt-1 text-sm text-muted">{tip.text}</p>
          </div>
          <button type="button" className="btn-primary shrink-0" onClick={() => setPlanFor(tip.plan.id)}>
            See {tip.plan.name}
          </button>
        </section>
      )}

      <ul className="grid gap-4 sm:grid-cols-3">
        {[
          { to: '/account/upgrade', icon: 'phone', title: 'Upgrade your phone', body: 'Check eligibility and trade in.' },
          { to: '/account/transfer', icon: 'swap', title: 'Transfer a number', body: 'Bring a mobile or landline number.' },
          { to: '/account/refer', icon: 'hash', title: 'Refer a friend', body: 'You both get $10 credit.' },
        ].map((t) => (
          <li key={t.to}>
            <Link to={t.to} className="panel flex h-full items-start gap-3 p-4 hover:border-accent/60">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent">
                <Icon name={t.icon as 'phone'} className="h-5 w-5" />
              </span>
              <span>
                <span className="block font-bold">{t.title}</span>
                <span className="block text-sm text-muted">{t.body}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <PlanDialog open={!!planFor} initial={planFor ?? undefined} onClose={() => setPlanFor(null)} onDone={flash} />
    </div>
  );
}
