'use client';

import { useState } from 'react';
import { Link, Navigate } from '../../lib/router';
import { useStore } from '../../store/useStore';
import { StepLayout } from '../../components/StepLayout';
import { QrCode } from '../../components/QrCode';
import { AppBadges } from '../../components/AppBadges';
import { EsimInstall } from '../../components/EsimInstall';
import { Icon, Notice } from '../../components/ui';
import { quote } from '../../lib/pricing';
import { getSource, type LiveOrder } from '../../data';
import { useWatchOrder } from '../../data/useWatchOrder';
import { planById } from '../../data/catalog';
import { brandName } from '../../lib/cards';
import { formatPhone, money } from '../../lib/format';

export function DoneStep() {
  const flow = useStore((s) => s.flow);
  const account = useStore((s) => s.account);
  const setFlow = useStore((s) => s.setFlow);
  const setAccount = useStore((s) => s.setAccount);
  const order = flow.order;
  const live = !!order && order.transport !== 'local';
  const [retrying, setRetrying] = useState(false);

  const onUpdate = (o: LiveOrder) => {
    const finished = o.isTerminal && !useStore.getState().flow.order?.isTerminal;
    setFlow((f) => ({
      order: o,
      esim: o.esim ? { ...f.esim, activationCode: o.esim.activationCode || f.esim.activationCode, status: o.esim.status === 'INSTALLED' ? 'installed' : o.esim.status === 'FAILED' ? 'idle' : 'downloading' } : f.esim,
    }));
    // Once the line is live, pull the account again so the number and status are current.
    if (finished) {
      const current = useStore.getState().account;
      // Local-only state (cart, promos, transfers) is read again on arrival: the visitor may
      // have moved on and filled the cart while the request was in flight.
      if (current)
        void getSource().then((s) =>
          s.refreshAccount(current).then((r) => {
            const now = useStore.getState().account;
            if (r.ok) setAccount(now ? { ...r.value, cart: now.cart, promos: now.promos, usedCodes: now.usedCodes, transfers: now.transfers } : r.value);
          }),
        );
    }
  };
  const watch = useWatchOrder(live ? order : null, onUpdate);

  if (!account || !flow.orderId) return <Navigate to="/" replace />;
  const plan = planById(account.planId);
  // A shipped line gets its number on activation; a chosen number is known from the start.
  const number = account.number || flow.phoneNumber || '';
  const boughtPhone = flow.device.mode === 'buy' && !!flow.device.purchase;
  const paid = account.transactions.find((t) => t.id === flow.orderId)?.amount ?? quote(flow).total;
  const option = flow.sim.option;
  const esim = order?.esim;

  const retryEsim = async () => {
    if (!order) return;
    setRetrying(true);
    const r = await (await getSource()).retryEsim(order.id);
    setRetrying(false);
    if (r.ok) setFlow({ order: { ...order, isTerminal: false, esim: r.value } });
    watch.retry();
  };

  return (
    <StepLayout
      step="done"
      title={`You're in, ${account.holderName.split(' ')[0]}!`}
      intro={
        <>
          {number ? (
            <>
              Your Nimbus number is <span className="num font-semibold text-ink">{formatPhone(number)}</span>.
            </>
          ) : (
            'Your number is assigned the moment your line goes live.'
          )}{' '}
          Finish setting up in the app. It takes about a minute.
        </>
      }
      aside={false}
      backTo={null}
    >
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-12">
        <div className="space-y-6">
          {live && order && <OrderStatusStrip order={order} error={watch.error} onRetry={watch.retry} />}
          <section aria-labelledby="app-title" className="panel grid gap-6 p-5 sm:grid-cols-[180px_minmax(0,1fr)] sm:p-6">
            <div className="mx-auto w-full max-w-[180px]">
              <QrCode value={`https://app.nimbus.example/finish?order=${flow.orderId}`} label="QR code that opens the Nimbus app to finish setup" />
            </div>
            <div>
              <h2 id="app-title" className="text-h3">
                Finish in the app
              </h2>
              <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-muted marker:font-semibold marker:text-ink">
                <li>Scan the code with your phone, or download the app.</li>
                <li>Sign in with {account.email}.</li>
                <li>{option === 'esim' ? 'Install your eSIM (you can also do it below).' : option === 'ship' ? 'Insert the SIM when it arrives.' : 'Insert your SIM card and restart the phone.'}</li>
              </ol>
              <div className="mt-4">
                <AppBadges />
              </div>
            </div>
          </section>

          {option === 'esim' && (
            <section aria-labelledby="esim-title" className="panel p-5 sm:p-6">
              <h2 id="esim-title" className="text-h3">
                Install your eSIM
              </h2>
              <p className="mb-5 mt-1 text-sm text-muted">On Wi-Fi, scan the code with the phone you're activating, or tap install if you're on it now.</p>
              <EsimInstall
                status={flow.esim.status}
                activationCode={flow.esim.activationCode}
                onStatus={(status) => setFlow((f) => ({ esim: { ...f.esim, status } }))}
                remote={
                  live && esim
                    ? { progress: esim.progress, failed: esim.status === 'FAILED' ? (esim.failureReason ?? 'The profile server rejected the download.') : null, onRetry: () => void retryEsim(), retrying }
                    : undefined
                }
              />
            </section>
          )}
          {option === 'ship' && account.address && (
            <section className="panel p-5 sm:p-6">
              <h2 className="text-h3">{boughtPhone ? 'Your SIM and phone are on their way' : 'Your SIM is on its way'}</h2>
              <p className="mt-1 text-sm text-muted">
                Shipping to {account.address.line1}, {account.address.city}, {account.address.state} {account.address.zip}. Arrives in 2 to 4 business days. Tracking{' '}
                <span className="num text-ink">NMS{flow.orderId.slice(3)}</span>.
              </p>
            </section>
          )}

          <div className="flex flex-col gap-3 border-t border-line pt-6 xs:flex-row xs:items-center xs:justify-between">
            <p className="text-sm text-muted">In the real app you'd land in your account next.</p>
            <Link to="/account" className={option === 'esim' && flow.esim.status !== 'installed' ? 'btn-secondary' : 'btn-primary'}>
              Go to my account
              <Icon name="arrowRight" className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div aria-label="Order details" role="region">
          <dl className="panel divide-y divide-line p-0 text-sm [&>div]:px-5 [&>div]:py-3.5">
            <div>
              <dt className="text-muted">Order</dt>
              <dd className="num font-semibold">{flow.orderId}</dd>
            </div>
            <div>
              <dt className="text-muted">Your number</dt>
              <dd className="num font-semibold">{number ? formatPhone(number) : 'Assigned when your line goes live'}</dd>
            </div>
            <div>
              <dt className="text-muted">Plan</dt>
              <dd className="font-semibold">
                {plan?.name} · {plan?.trialDays ? `free for ${plan.trialDays} days` : `${money(plan?.price ?? 0)}/mo`}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Paid today (test mode)</dt>
              <dd className="num font-semibold">
                {money(paid)} · {brandName[account.card.brand]} •••• {account.card.last4}
              </dd>
            </div>
            {account.balance > 0 && (
              <div>
                <dt className="text-muted">Balance</dt>
                <dd className="font-semibold text-success">{money(account.balance)} voucher credit</dd>
              </div>
            )}
            <div>
              <dt className="text-muted">Keep your old number?</dt>
              <dd>
                Move it in any time from{' '}
                <Link to="/account/transfer" className="link">
                  Transfer a number
                </Link>
                .
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </StepLayout>
  );
}

const STATUS_COPY: Record<string, { title: string; body: string }> = {
  PLACED: { title: 'Order received', body: 'We’re setting up your line.' },
  PROCESSING: { title: 'Setting up your line', body: 'This usually takes under a minute. You can stay on this page.' },
  COMPLETED: { title: 'Your line is live', body: 'Everything is set up. Calls, texts and data work now.' },
  SHIPPED: { title: 'Your SIM is on its way', body: 'Insert it when it arrives and your line goes live.' },
  DELIVERED: { title: 'Your SIM arrived', body: 'Insert it and restart your phone.' },
  FAILED: { title: 'We couldn’t finish your order', body: 'Nothing more will be charged. Contact us and we’ll sort it out.' },
  CANCELLED: { title: 'Order cancelled', body: 'Any charge is refunded to your card.' },
};

/** Live status for an order placed on the API, updated over SSE (or polling). */
function OrderStatusStrip({ order, error, onRetry }: { order: LiveOrder; error: string | null; onRetry: () => void }) {
  const copy = STATUS_COPY[order.status] ?? STATUS_COPY.PROCESSING;
  const good = order.status === 'COMPLETED' || order.status === 'DELIVERED';
  const bad = order.status === 'FAILED' || order.status === 'CANCELLED';
  return (
    <section aria-labelledby="order-status" className="panel flex gap-4 p-5 sm:p-6">
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${good ? 'bg-success-soft text-success' : bad ? 'bg-danger-soft text-danger' : 'bg-raised text-ink'}`}>
        <Icon name={good ? 'check' : bad ? 'alert' : 'clock'} className="h-5 w-5" />
      </span>
      <div className="min-w-0 flex-1" aria-live="polite">
        <h2 id="order-status" className="text-h3">
          {copy.title}
        </h2>
        <p className="mt-0.5 text-sm text-muted">{copy.body}</p>
        <p className="mt-2 text-caption text-subtle">
          Order <span className="num">{order.number}</span>
          {!order.isTerminal && !error && ` · ${order.transport === 'poll' ? 'checking every few seconds' : 'live updates'}`}
        </p>
        {error && (
          <div className="mt-3">
            <Notice tone="warm" title="Status updates paused">
              {error} Your order is safe.{' '}
              <button type="button" className="link" onClick={onRetry}>
                Check again
              </button>
            </Notice>
          </div>
        )}
      </div>
    </section>
  );
}
