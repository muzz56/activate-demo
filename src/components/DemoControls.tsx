'use client';

import { useState } from 'react';
import { useNavigate } from '../lib/router';
import { STORAGE_KEY, useStore, type AccountStatus } from '../store/useStore';
import { Dialog } from './Dialog';
import { Icon, Toggle } from './ui';
import { getSource, useSourceStatus } from '../data';

/** Developer toggles for exercising edge cases: expired quotes, outages, status. */
export function DemoControls() {
  const [open, setOpen] = useState(false);
  const state = useStore();
  const { dev, flow, account } = state;
  const setDev = useStore((s) => s.setDev);
  const setFlow = useStore((s) => s.setFlow);
  const updateAccount = useStore((s) => s.updateAccount);
  const reset = useStore((s) => s.reset);
  const navigate = useNavigate();
  const [msg, setMsg] = useState('');
  const live = useSourceStatus((s) => s.kind === 'api');

  const expire = () => {
    if (!flow.quote) return;
    setFlow({ quote: { ...flow.quote, expiresAt: Date.now() - 1000 } });
    setMsg('Saved quote marked as expired. Continue the flow to see the resume check.');
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label="Demo controls"
        className="relative -my-1 inline-flex min-h-[32px] min-w-[32px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-pill px-2 text-caption font-medium text-muted transition-colors duration-fast after:absolute after:-inset-x-1.5 after:-inset-y-1.5 after:content-[''] hover:bg-raised hover:text-ink sm:px-2.5 sm:after:inset-x-0"
      >
        <Icon name="sliders" className="h-4 w-4" />
        <span className="hidden sm:inline">Demo controls</span>
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Demo controls">
        <div className="space-y-5">
          <p className="text-sm text-muted">
            Simulate the edge cases a real activation flow has to handle.{' '}
            {live ? 'These switches change what this browser shows; the live service keeps its own rules.' : 'Everything stays in this browser.'}
          </p>
          <div className="space-y-2">
            <p className="text-h3">Simulate an expired session</p>
            <p className="text-sm text-muted">Expires the saved quote. The next activation step sends you back to SIM choice with a notice.</p>
            <button type="button" className="btn-secondary" onClick={expire} disabled={!flow.quote || !!flow.orderId}>
              Expire saved quote
            </button>
            {!flow.quote && <p className="text-xs text-muted">Continue past SIM choice first to create a quote.</p>}
          </div>
          <Toggle checked={dev.esimUnavailable} onChange={(v) => setDev({ esimUnavailable: v })} label="eSIM unavailable" description="Marks eSIM as down for maintenance." />
          <Toggle checked={dev.shipUnavailable} onChange={(v) => setDev({ shipUnavailable: v })} label="SIM cards out of stock" description="Disables the ship-a-SIM option." />
          <Toggle
            checked={dev.upgradeEligible && !live}
            onChange={(v) => setDev({ upgradeEligible: v })}
            label="Force upgrade eligibility"
            description={live ? 'Offline demo only. With live data, Nimbus decides who can upgrade.' : 'Lets a new line try the phone upgrade journey.'}
            disabled={live}
          />
          {account && (
            <div>
              <label htmlFor="dev-status" className="label">
                Account status
              </label>
              <select
                id="dev-status"
                className="input"
                value={account.status}
                onChange={(e) => updateAccount((a) => ({ ...a, status: e.target.value as AccountStatus }))}
              >
                <option value="active">Active</option>
                <option value="payment_due">Payment due</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>
          )}
          <div className="border-t border-line pt-4">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                void getSource().then((s) => s.signOut());
                reset();
                localStorage.removeItem(STORAGE_KEY);
                setOpen(false);
                navigate('/');
              }}
            >
              <Icon name="refresh" className="h-4 w-4" />
              Reset the whole demo
            </button>
          </div>
          <p role="status" className="text-sm text-success">
            {msg}
          </p>
        </div>
      </Dialog>
    </>
  );
}
