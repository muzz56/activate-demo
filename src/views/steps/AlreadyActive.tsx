'use client';

import { useState } from 'react';
import { useLocation, useNavigate } from '../../lib/router';
import { useStore, initialFlow } from '../../store/useStore';
import { PageTitle } from '../../components/PageTitle';
import { Icon, Notice, Spinner } from '../../components/ui';
import { getSource } from '../../data';

export function AlreadyActive() {
  const location = useLocation();
  const navigate = useNavigate();
  const setAccount = useStore((s) => s.setAccount);
  const setFlow = useStore((s) => s.setFlow);
  const passed = location.state as { email?: string; name?: string } | null;
  const email = passed?.email ?? 'sam@nimbus.example';
  const customer = { name: passed?.name ?? 'Sam Okafor' };
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const goToAccount = async () => {
    setBusy(true);
    setError(null);
    const r = await (await getSource()).loadAccount({ email, name: customer.name });
    setBusy(false);
    if (!r.ok) {
      setError(r.error);
      return;
    }
    setAccount(r.value);
    setFlow({ ...initialFlow });
    navigate('/account');
  };

  return (
    <div className="mx-auto max-w-xl px-5 py-12 sm:py-20">
      <span className="flex h-12 w-12 items-center justify-center rounded-md bg-raised text-ink">
        <Icon name="phone" className="h-6 w-6" />
      </span>
      <PageTitle docTitle="You already have a line" className="mt-5">
        You already have an active line
      </PageTitle>
      <p className="mt-3 max-w-[34rem] text-muted">
        {customer.name.split(' ')[0]}, the account for <span className="text-ink">{email}</span> already has a Nimbus line. Manage it, change your plan or
        upgrade your phone from your account.
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
        <button type="button" className="btn-primary" onClick={() => void goToAccount()} disabled={busy}>
          {busy ? <Spinner /> : null}
          {busy ? 'Opening your account…' : 'Go to my account'}
          {!busy && <Icon name="arrowRight" className="h-4 w-4" />}
        </button>
        <button type="button" className="btn-quiet" onClick={() => navigate('/activate/signin')}>
          Use a different email
        </button>
      </div>
      {error && (
        <div className="mt-6">
          <Notice tone="bad" title="We couldn't open your account" role="alert">
            {error} Use Go to my account to try again.
          </Notice>
        </div>
      )}
    </div>
  );
}
