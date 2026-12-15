import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore, type Account } from '../../store/useStore';
import { Gauge, GaugeSkeleton } from '../../components/Gauge';
import { UsageBar } from '../../components/Bar';
import { planById } from '../../data/catalog';
import { latency } from '../../lib/sim';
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

/** Simulates a usage sync: adds a day's worth of activity. */
export function useRefreshUsage() {
  const updateAccount = useStore((s) => s.updateAccount);
  const [busy, setBusy] = useState(false);
  const refresh = async (onDone?: (m: string) => void) => {
    setBusy(true);
    await latency(600, 1000);
    updateAccount((a) => {
      if (a.status === 'suspended') return a;
      const plan = planById(a.planId)!;
      const scale = plan.dataGb !== null && plan.dataGb < 10 ? 0.15 : 1;
      const day = {
        date: new Date().toISOString(),
        dataGb: Math.round((0.3 + Math.random() * 1.6) * scale * 10) / 10,
        minutes: Math.floor(Math.random() * 25),
        texts: Math.floor(Math.random() * 40),
      };
      return {
        ...a,
        usage: {
          dataGb: Math.round((a.usage.dataGb + day.dataGb) * 10) / 10,
          minutes: a.usage.minutes + day.minutes,
          texts: a.usage.texts + day.texts,
          hotspotGb: Math.round((a.usage.hotspotGb + (plan.hotspotGb ? Math.random() * 0.4 : 0)) * 10) / 10,
        },
        addOns: a.addOns.map((o) => (o.addOnId === 'intl-300' ? { ...o, used: Math.min(300, o.used + Math.floor(Math.random() * 30)) } : o)),
        usageHistory: [...a.usageHistory, day],
      };
    });
    setBusy(false);
    onDone?.('Usage updated.');
  };
  return { refresh, busy };
}
