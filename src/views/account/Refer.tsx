'use client';

import { useAccount } from './AccountContext';
import { useState } from 'react';
import { useStore } from '../../store/useStore';
import { Amount, Icon, Spinner } from '../../components/ui';
import { round2 } from '../../lib/pricing';
import { latency } from '../../lib/sim';
import { SectionHeader, txn, useFlash } from './shared';

export function ReferPage() {
  const account = useAccount();
  const updateAccount = useStore((s) => s.updateAccount);
  const { flash, node } = useFlash();
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const link = `https://nimbus.example/r/${account.referral.code}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      const input = document.getElementById('ref-link') as HTMLInputElement | null;
      input?.select();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2500);
  };

  const simulate = async () => {
    setBusy(true);
    await latency();
    updateAccount((a) => ({ ...a, referral: { ...a.referral, joined: a.referral.joined + 1 }, balance: round2(a.balance + 10), transactions: [...a.transactions, txn('Referral credit', -10, 'Balance', 'RF-')] }));
    setBusy(false);
    flash('A friend joined with your link. $10 added to your balance.');
  };

  return (
    <div className="space-y-6">
      <SectionHeader title="Refer a friend" intro="Share your link. When a friend activates, you both get $10 in account credit." />
      {node}
      <section aria-labelledby="ref-title" className="panel p-5 sm:p-6">
        <h2 id="ref-title" className="text-h3">
          Your referral link
        </h2>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <label htmlFor="ref-link" className="sr-only">
            Referral link
          </label>
          <input id="ref-link" readOnly value={link} className="input num text-sm" onFocus={(e) => e.target.select()} />
          <button type="button" className="btn-primary shrink-0" onClick={copy}>
            <Icon name={copied ? 'check' : 'copy'} className="h-4 w-4" />
            {copied ? 'Copied' : 'Copy link'}
          </button>
        </div>
        <p role="status" className="mt-2 min-h-[1.25rem] text-sm text-success">
          {copied ? 'Link copied to your clipboard.' : ''}
        </p>
      </section>
      <div className="grid gap-6 sm:grid-cols-2">
        <section className="panel p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-muted">Friends joined</h2>
          <p className="num mt-1 font-display text-amount">{account.referral.joined}</p>
        </section>
        <section className="panel p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-muted">Credit earned</h2>
          <p className="mt-1"><Amount value={account.referral.joined * 10} size="lg" /></p>
        </section>
      </div>
      <button type="button" className="btn-secondary" onClick={simulate} disabled={busy}>
        {busy && <Spinner />}
        Simulate a friend joining
      </button>
    </div>
  );
}
