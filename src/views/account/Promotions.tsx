'use client';

import { useAccount } from './AccountContext';
import { useState, type FormEvent } from 'react';
import { useStore } from '../../store/useStore';
import { Field, Icon, Spinner } from '../../components/ui';
import { ACCOUNT_PROMOS, VOUCHERS } from '../../data/catalog';
import { money } from '../../lib/format';
import { round2 } from '../../lib/pricing';
import { latency, randomId } from '../../lib/sim';
import { PlanDialog, SectionHeader, savingsTip, txn, useFlash } from './shared';
import { useSource } from '../../data/useSource';

export function PromotionsPage() {
  const account = useAccount();
  const updateAccount = useStore((s) => s.updateAccount);
  const { flash, node } = useFlash();
  const [planFor, setPlanFor] = useState<string | null>(null);
  const tip = savingsTip(account);
  const vouchers = account.transactions.filter((t) => t.description.startsWith('Voucher'));
  const source = useSource();
  const live = source?.kind === 'api' && !!source.applyAccountPromo;

  /** Live: promos and vouchers alike become balance credit on the API, once per account. */
  const applyLive = async (code: string): Promise<string | null> => {
    const r = await source!.applyAccountPromo!(code);
    if (!r.ok) return r.error;
    const added = r.value.promos.find((p) => p.code === code);
    updateAccount((a) => ({
      ...a,
      balance: r.value.balance,
      usedCodes: [...new Set([...a.usedCodes, code])],
      promos: r.value.promos.map((p) => ({ id: p.code, code: p.code, title: p.label, detail: `${money(p.credit)} credit on your balance` })),
      transactions: added ? [...a.transactions, txn(`Voucher ${code}`, -added.credit, 'Balance', 'VC-')] : a.transactions,
    }));
    flash(added ? `${money(added.credit)} added to your balance.` : `${code} applied.`);
    return null;
  };

  const applyPromo = async (code: string): Promise<string | null> => {
    await latency(500, 900);
    if (account.usedCodes.includes(code)) return 'You have already used this code.';
    if (code === 'LOYAL5') {
      const p = ACCOUNT_PROMOS.LOYAL5;
      updateAccount((a) => ({ ...a, usedCodes: [...a.usedCodes, code], promos: [...a.promos, { id: randomId('P-', 6), code, title: p.title, detail: p.detail, remaining: p.months }] }));
      flash('LOYAL5 applied: $5 off your next 3 bills.');
      return null;
    }
    if (code === 'DATA5') {
      const p = ACCOUNT_PROMOS.DATA5;
      updateAccount((a) => ({
        ...a,
        usedCodes: [...a.usedCodes, code],
        addOns: [...a.addOns, { id: randomId('AO-', 8), addOnId: p.addOnId, purchasedAt: new Date().toISOString(), used: 0 }],
        promos: [...a.promos, { id: randomId('P-', 6), code, title: p.title, detail: p.detail }],
      }));
      flash('DATA5 applied: 5 GB added to this cycle.');
      return null;
    }
    if (VOUCHERS[code]) return 'That is a voucher. Redeem it in the voucher box.';
    return 'That code is not valid. Try LOYAL5 or DATA5.';
  };

  const redeemVoucher = async (code: string): Promise<string | null> => {
    await latency(500, 900);
    const value = VOUCHERS[code];
    if (!value) return 'That voucher code is not valid. Try GIFT10 or VOUCHER25.';
    if (account.usedCodes.includes(code)) return 'This voucher has already been redeemed.';
    updateAccount((a) => ({ ...a, usedCodes: [...a.usedCodes, code], balance: round2(a.balance + value), transactions: [...a.transactions, txn(`Voucher ${code}`, -value, 'Balance', 'VC-')] }));
    flash(`${money(value)} added to your balance.`);
    return null;
  };

  return (
    <div className="space-y-6">
      <SectionHeader title="Promotions" intro="Apply promo codes, redeem vouchers and see what's active on your account." />
      {node}
      {tip && (
        <section aria-labelledby="pr-save" className="flex flex-col gap-4 rounded-lg bg-brand-soft p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <p className="kicker">Based on how you use your line</p>
            <h2 id="pr-save" className="mt-1 text-h3">
              {tip.kind === 'save' ? 'You could be saving' : tip.kind === 'trial' ? 'Keep your line after the trial' : 'Running low on data?'}
            </h2>
            <p className="mt-1 text-sm text-muted">{tip.text}</p>
          </div>
          <button type="button" className="btn-primary shrink-0" onClick={() => setPlanFor(tip.plan.id)}>
            Switch to {tip.plan.name}
          </button>
        </section>
      )}
      <div className="grid gap-6 md:grid-cols-2">
        <CodeBox id="promo" title="Promo code" hint={live ? 'Try CLOUD9 or SKYHIGH. The credit goes to your balance.' : 'Try LOYAL5 or DATA5.'} button="Apply" onSubmit={live ? applyLive : applyPromo} />
        <CodeBox id="voucher" title="Voucher" hint={live ? 'Try VOUCHER25. The value goes to your balance.' : 'Try GIFT10 or VOUCHER25. The value goes to your balance.'} button="Redeem" onSubmit={live ? applyLive : redeemVoucher} />
      </div>
      <section aria-labelledby="pr-active" className="panel p-5 sm:p-6">
        <h2 id="pr-active" className="text-h3">
          Active promotions
        </h2>
        {account.promos.length === 0 ? (
          <p className="mt-2 text-sm text-muted">No active promotions yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-line">
            {account.promos.map((p) => (
              <li key={p.id} className="flex items-start justify-between gap-3 py-3">
                <div>
                  <p className="font-semibold">{p.title}</p>
                  <p className="text-sm text-muted">{p.detail}</p>
                </div>
                <span className="badge num shrink-0 bg-success-soft font-semibold text-success">{p.remaining !== undefined ? `${p.remaining} left` : p.code}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section aria-labelledby="pr-vouchers" className="panel p-5 sm:p-6">
        <h2 id="pr-vouchers" className="text-h3">
          Redeemed vouchers
        </h2>
        {vouchers.length === 0 ? (
          <p className="mt-2 text-sm text-muted">None yet.</p>
        ) : (
          <ul className="mt-3 space-y-2 text-sm">
            {vouchers.map((v) => (
              <li key={v.id} className="flex justify-between">
                <span>{v.description}</span>
                <span className="num text-success">+{money(-v.amount)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <PlanDialog open={!!planFor} initial={planFor ?? undefined} onClose={() => setPlanFor(null)} onDone={flash} />
    </div>
  );
}

function CodeBox({ id, title, hint, button, onSubmit }: { id: string; title: string; hint: string; button: string; onSubmit: (code: string) => Promise<string | null> }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!code.trim()) {
      setError('Enter a code.');
      return;
    }
    setBusy(true);
    const err = await onSubmit(code.trim().toUpperCase());
    setBusy(false);
    setError(err);
    if (!err) setCode('');
  };
  return (
    <form onSubmit={submit} className="panel p-5 sm:p-6" noValidate>
      <h2 className="flex items-center gap-2 text-h3">
        <Icon name={id === 'promo' ? 'tag' : 'wallet'} className="h-5 w-5 text-muted" />
        {title}
      </h2>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-start">
        <Field id={`${id}-code`} label={`${title} code`} className="flex-1" autoComplete="off" value={code} error={error} hint={hint} onChange={(e) => { setCode(e.target.value.toUpperCase()); setError(null); }} />
        <button type="submit" className="btn-secondary sm:min-h-[56px]" disabled={busy}>
          {busy && <Spinner />}
          {button}
        </button>
      </div>
    </form>
  );
}
