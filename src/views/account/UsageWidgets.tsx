'use client';

import { useState } from 'react';
import { Link } from '../../lib/router';
import { useStore, type Account } from '../../store/useStore';
import { Gauge, GaugeSkeleton } from '../../components/Gauge';
import { UsageBar } from '../../components/Bar';
import { planById } from '../../data/catalog';
import { getSource } from '../../data';
import { addOnUsage, cycleInfo, dataAllowance } from './shared';

export function UsageRadials({ account, size = 'md', loading }: { account: Account; size?: 'sm' | 'md'; loading?: boolean }) {
  const plan = planById(account.planId)!;
  const dataMax = dataAllowance(account);
  const u = account.usage;
  const { left } = cycleInfo(account);
  const r1 = (n: number) => Math.round(n * 10) / 10;
  if (loading)
    return (
      <div className="grid grid-cols-1 gap-6 xs:grid-cols-3" aria-busy="true">
        <span className="sr-only" role="status">
          Loading usage
        </span>
        <GaugeSkeleton size={size} />
        <GaugeSkeleton size={size} />
        <GaugeSkeleton size={size} />
      </div>
    );
  return (
    <div className="grid grid-cols-1 gap-6 xs:grid-cols-3">
      {dataMax === null ? (
        <Gauge size={size} unlimited value={u.dataGb} max={0} label="Data" center={`${r1(u.dataGb)} GB`} centerSub="used" sub={`${r1(u.dataGb)} GB used, unlimited`} />
      ) : (
        <Gauge
          size={size}
          value={u.dataGb}
          max={dataMax}
          label="Data"
          center={`${r1(Math.max(0, dataMax - u.dataGb))} GB`}
          centerSub="left"
          sub={`${r1(u.dataGb)} of ${dataMax} GB used`}
        />
      )}
      {plan.minutes === null ? (
        <Gauge size={size} unlimited tone="info" value={u.minutes} max={0} label="Talk" center={`${u.minutes}`} centerSub="min used" sub={`${u.minutes} min, unlimited`} />
      ) : (
        <Gauge size={size} tone="info" value={u.minutes} max={plan.minutes} label="Talk" center={`${Math.max(0, plan.minutes - u.minutes)}`} centerSub="min left" sub={`${u.minutes} of ${plan.minutes} min used`} />
      )}
      {plan.texts === null ? (
        <Gauge size={size} unlimited tone="success" value={u.texts} max={0} label="Text" center={`${u.texts}`} centerSub="sent" sub={`${u.texts} texts, unlimited`} />
      ) : (
        <Gauge size={size} tone="success" value={u.texts} max={plan.texts} label="Text" center={`${Math.max(0, plan.texts - u.texts)}`} centerSub="left" sub={`${u.texts} of ${plan.texts} texts used`} />
      )}
      <p className="num text-center text-caption text-subtle xs:col-span-3">
        {left} days left in this cycle · usage is simulated
      </p>
    </div>
  );
}

export function AddOnBars({ account }: { account: Account }) {
  const rows = addOnUsage(account);
  if (!rows.length)
    return (
      <p className="text-sm text-muted">
        No add-ons this cycle.{' '}
        <Link to="/account/add-ons" className="link">
          Browse add-ons
        </Link>
      </p>
    );
  return (
    <div className="space-y-5">
      {rows.map((r) => (
        <UsageBar key={r.ownedId} label={r.addOn.name} used={r.used} total={r.total} unit={r.addOn.unit} blocked={r.blocked} />
      ))}
    </div>
  );
}

/** Usage sync through the data source: a fresh read from the live API, or a simulated day offline. */
export function useRefreshUsage() {
  const setAccount = useStore((s) => s.setAccount);
  const [busy, setBusy] = useState(false);
  const refresh = async (onDone?: (m: string) => void) => {
    const current = useStore.getState().account;
    if (!current) return;
    setBusy(true);
    const r = await (await getSource()).refreshAccount(current);
    setBusy(false);
    if (!r.ok) {
      onDone?.(`Couldn't update usage. ${r.error}`);
      return;
    }
    setAccount(r.value);
    onDone?.('Usage updated.');
  };
  return { refresh, busy };
}
