'use client';

import { useEffect, useState } from 'react';
import { useStore } from '../store/useStore';
import { quote } from '../lib/pricing';
import { money } from '../lib/format';
import { Amount, Icon } from './ui';

// The last "Due today" a visitor saw, so a plan change rolls the figure from there on the next step.
let lastTotal: number | undefined;

export function OrderSummary() {
  const flow = useStore((s) => s.flow);
  const q = quote(flow);
  const [tickFrom] = useState(() => lastTotal ?? q.total);
  useEffect(() => {
    lastTotal = q.total;
  }, [q.total]);
  const phoneLine = flow.device.mode === 'byod' && flow.device.imeiResult?.compatible ? `Your ${flow.device.imeiResult.model}` : null;

  return (
    <div className="panel overflow-hidden p-0">
      <h2 className="px-5 pt-5 text-h3">Your order</h2>
      {q.items.length === 0 ? (
        <p className="px-5 pb-5 pt-1 text-sm text-muted">Your plan and SIM will show up here as you choose them.</p>
      ) : (
        <>
          <ul className="mt-3 divide-y divide-line px-5 text-sm">
            {q.items.map((item) => (
              <li key={item.label} className="flex justify-between gap-3 py-3">
                <span className="min-w-0">
                  <span className="font-medium">{item.label}</span>
                  {item.detail && <span className="block text-caption text-muted">{item.detail}</span>}
                </span>
                <span className="num shrink-0">
                  {item.amount === 0 ? <span className="text-success">Free</span> : money(item.amount)}
                  {item.monthly && item.amount > 0 && <span className="text-muted">/mo</span>}
                </span>
              </li>
            ))}
            {phoneLine && (
              <li className="flex justify-between gap-3 py-3">
                <span className="font-medium">{phoneLine}</span>
                <span className="text-muted">Your phone</span>
              </li>
            )}
            {q.discount > 0 && (
              <li className="flex justify-between gap-3 py-3 text-success">
                <span className="flex items-center gap-1.5 font-medium">
                  <Icon name="tag" className="h-4 w-4" />
                  {q.promo?.code}
                </span>
                <span className="num">−{money(q.discount)}</span>
              </li>
            )}
          </ul>
          <div className="mt-1 border-t border-line bg-sunken/60 px-5 pb-5 pt-4 text-sm">
          <dl className="space-y-2">
            <div className="flex justify-between">
              <dt className="text-muted">Estimated tax (7%)</dt>
              <dd className="num">{money(q.tax)}</dd>
            </div>
            <div className="flex items-end justify-between pt-1">
              <dt className="pb-1 font-semibold">Due today</dt>
              <dd>
                <Amount value={q.total} size="md" tickFrom={tickFrom} />
              </dd>
            </div>
            {q.monthly > 0 && (
              <div className="flex justify-between text-muted">
                <dt>Then each month</dt>
                <dd className="num">{money(q.monthly)} + tax</dd>
              </div>
            )}
          </dl>
            {q.plan?.trialDays && <p className="pt-3 text-caption text-muted">After {q.plan.trialDays} days, pick a paid plan or the line pauses. We never charge you without asking.</p>}
            {q.voucher > 0 && <p className="pt-3 text-caption text-success">{money(q.voucher)} voucher goes to your balance once you're active.</p>}
          </div>
        </>
      )}
    </div>
  );
}
