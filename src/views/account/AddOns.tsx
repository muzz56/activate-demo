'use client';

import { useAccount } from './AccountContext';
import { useState } from 'react';
import { useStore } from '../../store/useStore';
import { Dialog } from '../../components/Dialog';
import { Amount, Icon, Spinner } from '../../components/ui';
import { ADDONS, addOnBlocker, addOnById } from '../../data/catalog';
import { money } from '../../lib/format';
import { round2, withTax } from '../../lib/pricing';
import { latency, randomId } from '../../lib/sim';
import { ADDON_ICON, SectionHeader, cardLabel, txn, useFlash } from './shared';

export function AddOnsPage() {
  const account = useAccount();
  const updateAccount = useStore((s) => s.updateAccount);
  const { flash, node } = useFlash();
  const [checkout, setCheckout] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const suspended = account.status === 'suspended';
  const cartItems = account.cart.map((id, i) => ({ key: `${id}-${i}`, index: i, addOn: addOnById(id)! })).filter((c) => c.addOn);
  const subtotal = round2(cartItems.reduce((s, c) => s + c.addOn.price, 0));

  const add = (id: string) => {
    updateAccount((a) => ({ ...a, cart: [...a.cart, id] }));
    flash(`${addOnById(id)!.name} added to your cart.`);
  };
  const remove = (index: number) => updateAccount((a) => ({ ...a, cart: a.cart.filter((_, i) => i !== index) }));

  const cart = (
    <div>
      <h2 className="flex items-center justify-between text-h3">
        Your cart <span className="text-sm font-normal text-muted">{cartItems.length} item{cartItems.length === 1 ? '' : 's'}</span>
      </h2>
      {cartItems.length === 0 ? (
        <p className="mt-2 text-sm text-muted">Your cart is empty. Add a top-up or pass from the list.</p>
      ) : (
        <>
          <ul className="mt-3 space-y-2">
            {cartItems.map((c) => (
              <li key={c.key} className="flex items-center justify-between gap-2 text-sm">
                <span className="min-w-0 truncate">{c.addOn.name}</span>
                <span className="flex shrink-0 items-center gap-1">
                  <span className="num">{money(c.addOn.price)}</span>
                  <button type="button" onClick={() => remove(c.index)} className="relative inline-flex h-9 w-9 items-center justify-center rounded-pill text-muted transition-colors duration-fast after:absolute after:-inset-1 after:content-[''] hover:bg-raised hover:text-ink" aria-label={`Remove ${c.addOn.name}`}>
                    <Icon name="close" className="h-4 w-4" />
                  </button>
                </span>
              </li>
            ))}
          </ul>
          <dl className="mt-3 space-y-1 border-t border-line pt-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Subtotal</dt>
              <dd className="num">{money(subtotal)}</dd>
            </div>
            <div className="flex items-end justify-between pt-1">
              <dt className="pb-1 font-semibold">Total with tax</dt>
              <dd>
                <Amount value={withTax(subtotal)} size="sm" />
              </dd>
            </div>
          </dl>
          <button
            type="button"
            className="btn-primary mt-4 w-full"
            onClick={() => {
              setCartOpen(false);
              setCheckout(true);
            }}
          >
            Check out
          </button>
        </>
      )}
    </div>
  );

  return (
    <div className={cartItems.length > 0 ? 'pb-20 xl:pb-0' : undefined}>
      <SectionHeader title="Add-ons" intro="Top up data, call abroad or boost your hotspot. Add-ons last until your next renewal." />
      {node}
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
        <ul className="panel divide-y divide-line p-0">
          {ADDONS.map((a) => {
            const blocker = addOnBlocker(a, account.planId, suspended);
            const inCart = account.cart.filter((c) => c === a.id).length;
            return (
              <li key={a.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-raised ${blocker ? 'text-subtle' : 'text-ink'}`}>
                  <Icon name={ADDON_ICON[a.kind]} className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className={`text-h3 ${blocker ? 'text-muted' : ''}`}>{a.name}</h2>
                    {inCart > 0 && <span className="badge bg-brand-soft font-semibold text-brand-text">{inCart} in cart</span>}
                  </div>
                  <p className="mt-0.5 text-sm text-muted">{a.description}</p>
                  {blocker && (
                    <p className="mt-1.5 flex items-start gap-1.5 text-sm">
                      <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
                      {blocker}
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
                  <Amount value={a.price} size="sm" className={blocker ? 'text-subtle' : ''} />
                  <button
                    type="button"
                    className="btn-secondary btn-sm"
                    disabled={!!blocker}
                    onClick={() => add(a.id)}
                    aria-label={blocker ? `${a.name} unavailable` : `Add ${a.name} to cart`}
                  >
                    <Icon name="plus" className="h-4 w-4" />
                    {inCart ? 'Add again' : 'Add'}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
        <aside aria-label="Cart" className="hidden xl:block">
          <div className="panel sticky top-8 p-5">{cart}</div>
        </aside>
      </div>

      {cartItems.length > 0 && (
        <div className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 xl:hidden">
          <button type="button" onClick={() => setCartOpen(true)} className="btn-primary w-full justify-between shadow-3">
            <span>
              Cart · {cartItems.length} item{cartItems.length === 1 ? '' : 's'}
            </span>
            <span className="num">{money(withTax(subtotal))}</span>
          </button>
        </div>
      )}
      <Dialog open={cartOpen} onClose={() => setCartOpen(false)} title="Cart">
        {cart}
      </Dialog>
      <CheckoutDialog open={checkout} onClose={() => setCheckout(false)} onDone={flash} />
    </div>
  );
}

function CheckoutDialog({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone: (m: string) => void }) {
  const account = useAccount();
  const updateAccount = useStore((s) => s.updateAccount);
  const [busy, setBusy] = useState(false);
  const [method, setMethod] = useState<'card' | 'balance'>('card');
  const items = account.cart.map((id) => addOnById(id)!).filter(Boolean);
  const total = withTax(items.reduce((s, a) => s + a.price, 0));
  const balanceOk = account.balance >= total;

  const pay = async () => {
    setBusy(true);
    await latency(800, 1300);
    const now = new Date().toISOString();
    updateAccount((a) => ({
      ...a,
      cart: [],
      balance: method === 'balance' ? round2(a.balance - total) : a.balance,
      addOns: [...a.addOns, ...items.map((i) => ({ id: randomId('AO-', 8), addOnId: i.id, purchasedAt: now, used: 0 }))],
      transactions: [...a.transactions, txn(`Add-ons: ${items.map((i) => i.name).join(', ')}`, total, method === 'balance' ? 'Balance' : cardLabel(a), 'AO-')],
    }));
    setBusy(false);
    onDone(`Paid ${money(total)}. Your add-ons are ready to use.`);
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={() => !busy && onClose()}
      title="Check out"
      footer={
        <>
          <button type="button" className="btn-ghost" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="button" className="btn-primary" onClick={pay} disabled={busy || items.length === 0 || (method === 'balance' && !balanceOk)}>
            {busy && <Spinner />}
            Pay {money(total)}
          </button>
        </>
      }
    >
      <ul className="space-y-1.5 text-sm">
        {items.map((i, idx) => (
          <li key={idx} className="flex justify-between">
            <span>{i.name}</span>
            <span className="num">{money(i.price)}</span>
          </li>
        ))}
        <li className="flex justify-between border-t border-line pt-2 font-semibold">
          <span>Total with 7% tax</span>
          <span className="num">{money(total)}</span>
        </li>
      </ul>
      <fieldset className="mt-5">
        <legend className="mb-2 text-sm font-semibold">Pay with</legend>
        <div className="grid gap-2">
          <label className="choice px-4 py-3">
            <input type="radio" name="addon-pay" className="sr-only" checked={method === 'card'} onChange={() => setMethod('card')} />
            <span className="font-semibold">{cardLabel(account)}</span>
            <span className="text-xs text-muted">Test card on file</span>
          </label>
          <label className={`choice px-4 py-3 ${balanceOk ? '' : 'cursor-not-allowed opacity-55'}`}>
            <input type="radio" name="addon-pay" className="sr-only" checked={method === 'balance'} disabled={!balanceOk} onChange={() => setMethod('balance')} />
            <span className="font-semibold">Account balance · {money(account.balance)}</span>
            <span className="text-xs text-muted">{balanceOk ? 'Uses your available funds' : 'Not enough funds for this order'}</span>
          </label>
        </div>
      </fieldset>
    </Dialog>
  );
}
