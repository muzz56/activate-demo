import type { Plan } from '../data/catalog';
import { money } from '../lib/format';
import { Icon } from './ui';

export function PlanCard({
  plan,
  checked,
  onSelect,
  name,
  current,
}: {
  plan: Plan;
  checked: boolean;
  onSelect: () => void;
  name: string;
  current?: boolean;
}) {
  return (
    <label className="choice h-full p-5">
      <input type="radio" name={name} className="sr-only" checked={checked} onChange={onSelect} />
      <span className="flex items-start justify-between gap-2">
        <span>
          <span className="block text-lg font-extrabold">{plan.name}</span>
          <span className="block text-sm text-muted">{plan.tagline}</span>
        </span>
        {plan.popular && !current && (
          <span className="shrink-0 rounded-full bg-accent/20 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-accent">Popular</span>
        )}
        {current && <span className="shrink-0 rounded-full bg-sky/20 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-sky">Current</span>}
      </span>
      <span className="mt-4 flex items-baseline gap-1">
        <span className="text-3xl font-extrabold tracking-tight">{money(plan.price).replace('.00', '')}</span>
        <span className="text-sm text-muted">/month</span>
      </span>
      <span className="mt-1 block font-mono text-sm text-sky">{plan.dataGb ? `${plan.dataGb} GB` : 'Unlimited'}</span>
      <ul className="mt-4 space-y-1.5 text-sm">
        {plan.perks.map((perk) => (
          <li key={perk} className="flex gap-2">
            <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-ok" />
            <span>{perk}</span>
          </li>
        ))}
      </ul>
    </label>
  );
}
