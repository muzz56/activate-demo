import { useStore } from '../store/useStore';
import { quote } from '../lib/pricing';
import { money } from '../lib/format';

export function OrderSummary() {
  const flow = useStore((s) => s.flow);
  const q = quote(flow);
  const phoneLine = flow.device.mode === 'byod' && flow.device.imeiResult?.compatible ? `Your ${flow.device.imeiResult.model}` : null;

  return (
    <div className="panel p-5">
      <h2 className="text-base font-bold">Your order</h2>
      {q.items.length === 0 ? (
        <p className="mt-2 text-sm text-muted">Choices you make will show up here.</p>
      ) : (
        <>
          <ul className="mt-3 space-y-2.5 text-sm">
            {q.items.map((item) => (
              <li key={item.label} className="flex justify-between gap-3">
                <span className="min-w-0">
                  {item.label}
                  {item.detail && <span className="block text-xs text-muted">{item.detail}</span>}
                </span>
                <span className="shrink-0 font-mono text-[13px]">
                  {item.amount === 0 ? 'Free' : money(item.amount)}
                  {item.monthly && item.amount > 0 && <span className="text-muted">/mo</span>}
                </span>
              </li>
            ))}
            {phoneLine && (
              <li className="flex justify-between gap-3">
                <span>{phoneLine}</span>
                <span className="text-muted">BYO</span>
              </li>
            )}
            {q.discount > 0 && (
              <li className="flex justify-between gap-3 text-ok">
                <span>Promo {q.promo?.code}</span>
                <span className="font-mono text-[13px]">−{money(q.discount)}</span>
              </li>
            )}
          </ul>
          <dl className="mt-4 space-y-1.5 border-t border-line pt-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Estimated tax (7%)</dt>
              <dd className="font-mono text-[13px]">{money(q.tax)}</dd>
            </div>
            <div className="flex justify-between text-base font-bold">
              <dt>Due today</dt>
              <dd className="font-mono">{money(q.total)}</dd>
            </div>
            {q.monthly > 0 && (
              <div className="flex justify-between text-muted">
                <dt>Then monthly</dt>
                <dd className="font-mono text-[13px]">{money(q.monthly)} + tax</dd>
              </div>
            )}
          </dl>
          {q.plan?.trialDays && <p className="mt-2 text-xs text-muted">After {q.plan.trialDays} days, pick a paid plan or the line pauses. No surprise charges.</p>}
          {q.voucher > 0 && <p className="mt-2 text-xs text-ok">{money(q.voucher)} voucher goes to your balance after activation.</p>}
        </>
      )}
    </div>
  );
}
