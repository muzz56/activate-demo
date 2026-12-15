import { Link, Navigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { PageTitle } from '../components/PageTitle';
import { Icon } from '../components/ui';
import { planById } from '../data/catalog';
import { brandName } from '../lib/cards';
import { formatPhone, money } from '../lib/format';

export function Success() {
  const s = useStore();
  if (!s.account || !s.payment) return <Navigate to="/" replace />;
  const plan = planById(s.account.planId);
  const paid = s.account.charges[0]?.amount ?? 0;
  const ported = s.number.mode === 'port';

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 text-center sm:px-6 sm:py-16">
      <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
        <span aria-hidden="true" className="absolute inset-0 rounded-full bg-ok/20 motion-safe:animate-ping [animation-iteration-count:2]" />
        <span className="relative flex h-24 w-24 items-center justify-center rounded-full bg-ok text-bg motion-safe:animate-pop">
          <Icon name="check" className="h-12 w-12" />
        </span>
      </div>
      <PageTitle docTitle="You are activated" className="mt-6 sm:!text-4xl">
        You are on Nimbus!
      </PageTitle>
      <p className="mt-3 text-lg text-muted">
        Your line <span className="font-mono text-ink">{formatPhone(s.account.number)}</span> is active
        {ported ? ' and your number has moved over' : ''}.
      </p>

      <dl className="panel mx-auto mt-8 grid gap-4 p-5 text-left sm:grid-cols-2">
        <div>
          <dt className="text-sm text-muted">Order</dt>
          <dd className="font-mono font-semibold">{s.orderId}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted">Plan</dt>
          <dd className="font-semibold">
            {plan?.name} · {money(plan?.price ?? 0)}/mo
          </dd>
        </div>
        <div>
          <dt className="text-sm text-muted">Paid today (test)</dt>
          <dd className="font-semibold">
            {money(paid)} on {brandName[s.payment.brand]} •••• {s.payment.last4}
          </dd>
        </div>
        <div>
          <dt className="text-sm text-muted">SIM</dt>
          <dd className="font-semibold">{s.sim.type === 'esim' ? 'eSIM installed' : `SIM card •••• ${s.sim.iccid.slice(-4)}`}</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-sm text-muted">Auto-pay</dt>
          <dd className="font-semibold">{s.account.autopay ? 'On: renews automatically each month' : 'Off: top up before your renewal date'}</dd>
        </div>
      </dl>

      <div className="mt-8 flex flex-col justify-center gap-3 xs:flex-row">
        <Link to="/account" className="btn-primary px-6">
          Go to my account
          <Icon name="arrowRight" className="h-4 w-4" />
        </Link>
      </div>
      <p className="mt-4 text-sm text-muted">Restart your phone if you do not see Nimbus in the status bar within a few minutes.</p>
    </div>
  );
}
