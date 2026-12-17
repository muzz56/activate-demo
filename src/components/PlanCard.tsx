'use client';

import type { ReactNode } from 'react';
import type { Plan } from '../data/catalog';
import { Amount, Icon } from './ui';

function DataFigure({ plan, size = 'lg' }: { plan: Plan; size?: 'md' | 'lg' }) {
  const unlimited = plan.dataGb === null;
  return (
    <span className={`num block font-display font-bold ${size === 'lg' ? 'text-[34px] leading-10 tracking-[-0.03em]' : 'text-[26px] leading-8 tracking-[-0.02em]'}`}>
      {unlimited ? (
        'Unlimited'
      ) : (
        <>
          {plan.dataGb}
          <span className={`ml-1 ${size === 'lg' ? 'text-xl' : 'text-base'} text-muted`}>GB</span>
        </>
      )}
    </span>
  );
}

function PlanBody({ plan, badge, compact }: { plan: Plan; badge?: ReactNode; compact?: boolean }) {
  return (
    <>
      <span className="flex min-h-[28px] items-start justify-between gap-2">
        <span className="block text-h3">{plan.name}</span>
        {badge}
      </span>
      <span className="mt-0.5 block text-sm text-muted">{plan.tagline}</span>
      <span className="mt-5 block">
        <DataFigure plan={plan} size={compact ? 'md' : 'lg'} />
        <span className="mt-0.5 block text-sm text-muted">
          {plan.network} · {plan.speed.replace('Up to ', 'up to ')}
        </span>
      </span>
      <span className="mt-5 flex items-end gap-2 border-t border-line pt-4">
        {plan.trialDays ? (
          <>
            <Amount value={0} size="md" hideZeroCents />
            <span className="pb-1 text-sm font-medium text-muted">for {plan.trialDays} days</span>
          </>
        ) : (
          <Amount value={plan.price} per="/mo" size="md" hideZeroCents />
        )}
      </span>
      {!compact && (
        <ul className="mt-4 space-y-2 text-sm">
          {plan.perks.filter((p) => !/data$/.test(p)).map((perk) => (
            <li key={perk} className="flex gap-2.5">
              <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-success" />
              <span>{perk}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

const badgeFor = (plan: Plan, current?: boolean) =>
  current ? (
    <span className="badge shrink-0 bg-info-soft font-semibold text-info">Current plan</span>
  ) : plan.trialDays ? (
    <span className="badge shrink-0 bg-success-soft font-semibold text-success">Free</span>
  ) : plan.popular ? (
    <span className="badge shrink-0 bg-brand font-semibold text-on-brand">Most picked</span>
  ) : null;

/** Radio-style plan card for pickers. */
export function PlanCard({ plan, checked, onSelect, name, current, disabled }: { plan: Plan; checked: boolean; onSelect: () => void; name: string; current?: boolean; disabled?: boolean }) {
  return (
    <label className={`choice h-full p-5 ${disabled ? 'pointer-events-none opacity-50' : ''}`}>
      <input type="radio" name={name} className="sr-only" checked={checked} onChange={onSelect} disabled={disabled} />
      <PlanBody plan={plan} badge={badgeFor(plan, current)} compact />
    </label>
  );
}

/** Marketing plan card with its own call to action. */
export function PlanOffer({ plan, action, highlight }: { plan: Plan; action: ReactNode; highlight?: boolean }) {
  return (
    <article
      className={`flex h-full flex-col rounded-lg border bg-surface p-5 shadow-1 transition-[border-color] duration-base ${
        highlight ? 'border-transparent ring-2 ring-brand' : 'border-line'
      }`}
      aria-label={`${plan.name} plan`}
    >
      <div className="flex-1">
        <PlanBody plan={plan} badge={badgeFor(plan)} />
      </div>
      <div className="mt-6">{action}</div>
    </article>
  );
}
