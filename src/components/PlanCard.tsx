import type { ReactNode } from 'react';
import { fmtAllowance, type Plan } from '../data/catalog';
import { money } from '../lib/format';
import { Icon } from './ui';

function PlanBody({ plan, badge }: { plan: Plan; badge?: ReactNode }) {
  return (
    <>
      <span className="flex items-start justify-between gap-2">
        <span>
          <span className="block text-lg font-extrabold">{plan.name}</span>
          <span className="block text-sm text-muted">{plan.tagline}</span>
        </span>
        {badge}
      </span>
      <span className="mt-4 flex items-baseline gap-1">
        <span className="text-3xl font-extrabold tracking-tight">{plan.price === 0 ? '$0' : money(plan.price).replace('.00', '')}</span>
        <span className="text-sm text-muted">{plan.trialDays ? `for ${plan.trialDays} days` : '/month'}</span>
      </span>
      <span className="mt-3 grid grid-cols-3 gap-2 text-center">
        <span className="rounded-lg border border-line bg-bg/40 px-1 py-2">
          <span className="block font-mono text-sm font-semibold text-sky">{fmtAllowance(plan.dataGb, 'GB')}</span>
          <span className="block text-[11px] text-muted">data</span>
        </span>
        <span className="rounded-lg border border-line bg-bg/40 px-1 py-2">
          <span className="block font-mono text-sm font-semibold text-sky">{plan.network}</span>
          <span className="block text-[11px] text-muted">network</span>
        </span>
        <span className="rounded-lg border border-line bg-bg/40 px-1 py-2">
          <span className="block font-mono text-sm font-semibold text-sky">{plan.speed.replace('Up to ', '')}</span>
          <span className="block text-[11px] text-muted">top speed</span>
        </span>
      </span>
      <ul className="mt-4 space-y-1.5 text-sm">
        {plan.perks.map((perk) => (
          <li key={perk} className="flex gap-2">
            <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-ok" />
            <span>{perk}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

const badgeFor = (plan: Plan, current?: boolean) =>
  current ? (
    <span className="shrink-0 rounded-full bg-sky/20 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-sky">Current</span>
  ) : plan.trialDays ? (
    <span className="shrink-0 rounded-full bg-warm/20 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-warm">Free</span>
  ) : plan.popular ? (
    <span className="shrink-0 rounded-full bg-accent/20 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-accent">Popular</span>
  ) : null;

/** Radio-style plan card for pickers. */
export function PlanCard({ plan, checked, onSelect, name, current, disabled }: { plan: Plan; checked: boolean; onSelect: () => void; name: string; current?: boolean; disabled?: boolean }) {
  return (
    <label className={`choice h-full p-5 ${disabled ? 'pointer-events-none opacity-50' : ''}`}>
      <input type="radio" name={name} className="sr-only" checked={checked} onChange={onSelect} disabled={disabled} />
      <PlanBody plan={plan} badge={badgeFor(plan, current)} />
    </label>
  );
}

/** Marketing plan card with its own call to action. */
export function PlanOffer({ plan, action }: { plan: Plan; action: ReactNode }) {
  return (
    <article className={`panel flex h-full flex-col p-5 ${plan.popular ? 'ring-1 ring-accent' : ''}`} aria-label={`${plan.name} plan`}>
      <div className="flex-1">
        <PlanBody plan={plan} badge={badgeFor(plan)} />
      </div>
      <div className="mt-5">{action}</div>
    </article>
  );
}
