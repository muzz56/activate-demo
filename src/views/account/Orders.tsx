'use client';

import { useAccount } from './AccountContext';
import { useEffect } from 'react';
import { Link, Navigate, useParams } from '../../lib/router';
import { useStore, type PhoneOrder } from '../../store/useStore';
import { StatusSteps } from '../../components/StatusSteps';
import { EsimInstall } from '../../components/EsimInstall';
import { Icon, Notice } from '../../components/ui';
import { STORES, deviceById, storageLabel } from '../../data/catalog';
import { money, shortDate } from '../../lib/format';
import { useWatchOrder } from '../../data/useWatchOrder';
import { SectionHeader } from './shared';

const stageLabel = (o: PhoneOrder) =>
  o.delivery.kind === 'ship' ? ['Ordered', 'Shipped', 'Delivered', 'Activated'][o.stage] : ['Ordered', 'Ready for pickup', 'Picked up', 'Activated'][o.stage];

export function OrdersPage() {
  const orders = useAccount().orders;
  return (
    <div>
      <SectionHeader title="Orders" intro="Phone orders and their delivery status." />
      {orders.length === 0 ? (
        <div className="panel p-6">
          <p className="text-muted">No orders yet.</p>
          <Link to="/account/upgrade" className="btn-primary mt-4">
            Upgrade your phone
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {[...orders].reverse().map((o) => {
            const d = deviceById(o.deviceId)!;
            return (
              <li key={o.id}>
                <Link to={`/account/orders/${o.id}`} className="panel flex flex-wrap items-center justify-between gap-3 p-4 hover:border-selected">
                  <span>
                    <span className="block font-bold">{d.name}</span>
                    <span className="block text-sm text-muted">
                      {o.number ?? o.id} · {shortDate(o.placedAt)}
                    </span>
                  </span>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${o.stage === 3 ? 'bg-success-soft text-success' : 'bg-brand-soft text-brand-text'}`}>{stageLabel(o)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function OrderTracker() {
  const { id } = useParams();
  const account = useAccount();
  const updateAccount = useStore((s) => s.updateAccount);
  const order = account.orders.find((o) => o.id === id);
  const draftPlaced = useStore((s) => s.upgrade.planDone);
  const resetUpgrade = useStore((s) => s.resetUpgrade);

  // The upgrade draft has become this order, so start the next one fresh.
  useEffect(() => {
    if (draftPlaced) resetUpgrade();
  }, [draftPlaced, resetUpgrade]);

  // Carrier updates from the data source while this page is open: SSE on the live API, timers offline.
  const live = account.source === 'api';
  const watch = useWatchOrder(
    order && order.stage < 2 ? { id: order.id, status: order.status ?? 'PROCESSING', delivery: order.delivery.kind, isTerminal: false } : null,
    (live) => {
      const stage = live.status === 'SHIPPED' || live.status === 'READY_FOR_PICKUP' ? 1 : live.status === 'DELIVERED' || live.status === 'COMPLETED' ? 2 : 0;
      updateAccount((a) => ({ ...a, orders: a.orders.map((o) => (o.id === order!.id ? { ...o, status: live.status, stage: Math.max(o.stage, stage) } : o)) }));
    },
  );

  if (!order) return <Navigate to="/account/orders" replace />;
  const device = deviceById(order.deviceId)!;
  const color = device.colors.find((c) => c.id === order.colorId);
  const store = order.delivery.kind === 'pickup' ? STORES.find((s) => s.id === (order.delivery as { storeId: string }).storeId) : null;
  const ship = order.delivery.kind === 'ship' ? order.delivery.address : null;
  const steps =
    order.delivery.kind === 'ship'
      ? [
          { label: 'Ordered', detail: `Placed ${shortDate(order.placedAt)}` },
          { label: 'Shipped', detail: order.number ? `Order ${order.number}` : `Tracking NMX${order.id.slice(3)}` },
          { label: 'Delivered', detail: ship ? `${ship.line1}, ${ship.city}` : '' },
          { label: 'Activate new phone', detail: 'Move your eSIM to the new phone' },
        ]
      : [
          { label: 'Ordered', detail: `Placed ${shortDate(order.placedAt)}` },
          { label: 'Ready for pickup', detail: store?.name },
          { label: 'Picked up', detail: store?.address },
          { label: 'Activate new phone', detail: 'Move your eSIM to the new phone' },
        ];

  const setTransfer = (transfer: PhoneOrder['transfer']) =>
    updateAccount((a) => ({
      ...a,
      orders: a.orders.map((o) => (o.id === order.id ? { ...o, transfer, stage: transfer === 'installed' ? 3 : o.stage } : o)),
      device:
        transfer === 'installed'
          ? { name: device.name, detail: `${storageLabel(order.storageGb)}, ${color?.name ?? ''}`, financingLeft: order.financing ? Math.round(order.monthlyDevice * 24 * 100) / 100 : 0, monthly: order.financing ? order.monthlyDevice : 0 }
          : a.device,
    }));

  return (
    <div className="space-y-6">
      <Link to="/account/orders" className="btn-quiet -ml-2.5">
        <Icon name="arrowLeft" className="h-4 w-4" />
        All orders
      </Link>
      <SectionHeader title={`Order ${order.number ?? order.id}`} intro={`${device.name} · ${color?.name}, ${storageLabel(order.storageGb)}`} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <section aria-labelledby="ot-status" className="panel p-5 sm:p-6">
          <h2 id="ot-status" className="mb-4 text-h3">
            Order status
          </h2>
          <div aria-live="polite">
            <StatusSteps steps={steps} active={order.stage === 3 ? 4 : order.stage} />
          </div>
          {order.stage < 2 && !watch.error && (
            <p className="mt-4 text-sm text-muted">
              {live ? 'Updates stream in from Nimbus as the order moves. Keep the page open.' : 'Updates arrive on their own in this demo. Keep the page open.'}
            </p>
          )}
          {watch.error && (
            <div className="mt-4">
              <Notice tone="warm" title="Status updates paused">
                {watch.error} Your order is safe.{' '}
                <button type="button" className="link" onClick={watch.retry}>
                  Check again
                </button>
              </Notice>
            </div>
          )}
          {order.stage >= 2 && (
            <div className="mt-6 border-t border-line pt-5">
              <h3 className="font-bold">Transfer your eSIM to the new phone</h3>
              <p className="mb-4 mt-1 text-sm text-muted">Turn on the new phone, join Wi-Fi, then start the transfer. Your old phone loses service when it finishes.</p>
              <EsimInstall
                status={order.transfer}
                activationCode=""
                showQr={false}
                onStatus={setTransfer}
                installLabel="Transfer eSIM to new phone"
                doneTitle="Your new phone is active"
                doneBody={`${device.name} now has your number. Send your old phone back with the prepaid label within 30 days${order.tradeIn ? ' to keep your trade-in credit' : ''}.`}
              />
            </div>
          )}
        </section>
        <div aria-label="Order details" role="region">
          <dl className="panel space-y-3 p-5 text-sm">
            <div>
              <dt className="text-muted">Paid today</dt>
              <dd className="font-semibold">{money(order.dueToday)}</dd>
            </div>
            <div>
              <dt className="text-muted">Phone payments</dt>
              <dd className="font-semibold">{order.financing ? `${money(order.monthlyDevice)}/mo for 24 months` : 'Paid in full'}</dd>
            </div>
            {order.tradeIn && (
              <div>
                <dt className="text-muted">Trade-in credit</dt>
                <dd className="font-semibold text-success">{money(order.tradeIn.credit)}</dd>
              </div>
            )}
            <div>
              <dt className="text-muted">{order.delivery.kind === 'ship' ? 'Shipping to' : 'Pick up at'}</dt>
              <dd className="font-semibold">{ship ? `${ship.line1}, ${ship.city}, ${ship.state}` : store?.name}</dd>
            </div>
            {order.protection && (
              <div>
                <dt className="text-muted">Protection</dt>
                <dd className="font-semibold">Nimbus Care</dd>
              </div>
            )}
          </dl>
        </div>
      </div>
    </div>
  );
}
