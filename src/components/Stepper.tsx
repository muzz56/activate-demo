import { Link } from '../lib/router';
import { Icon } from './ui';

export interface StepperItem {
  id: string;
  label: string;
  title: string;
  done: boolean;
  reachable: boolean;
  to: string;
  /** What the visitor chose at this step, shown on its chip once it is done. */
  summary?: string | null;
}

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * A slim, numbered progress rail. Finished steps collapse into summary chips that link back
 * to the step, so a choice can be changed without hunting for it. Locked steps say so.
 * Chips take their natural width and the steps ahead share the rest; the row scrolls if it runs out.
 * Phones get a large step counter, a progress line and a scrolling row of chips.
 */
export function Stepper({ items, current, label }: { items: StepperItem[]; current: string; label: string }) {
  const currentIdx = Math.max(0, items.findIndex((s) => s.id === current));
  const chips = items.filter((s, i) => s.done && i !== currentIdx);
  return (
    <nav aria-label={label}>
      <div className="md:hidden" aria-hidden="true">
        <p className="flex items-baseline gap-2">
          <span className="num font-display text-[28px] font-bold leading-none tracking-[-0.04em]">{pad(currentIdx + 1)}</span>
          <span className="num text-sm text-subtle">/ {pad(items.length)}</span>
          <span className="ml-1 text-sm font-semibold">{items[currentIdx]?.label}</span>
        </p>
        <span className="mt-3 block h-[2px] overflow-hidden bg-line-strong">
          <span className="block h-full w-full origin-left bg-brand" style={{ transform: `scaleX(${(currentIdx + 1) / items.length})` }} />
        </span>
      </div>
      <ol
        className={`relative -mx-5 -my-1 flex gap-2 px-5 py-1 [scrollbar-width:none] md:-mx-1 md:gap-3 md:px-1 ${chips.length ? 'mt-2 overflow-x-auto md:-mt-1' : '-mt-1 overflow-hidden'}`}
      >
        {items.map((step, i) => {
          const isCurrent = i === currentIdx;
          const status = isCurrent ? ' (current step)' : step.done ? ' (done)' : step.reachable ? '' : ' (locked)';
          const sr = (
            <span className="sr-only">
              Step {i + 1}: {step.title}
              {step.done && step.summary ? `, ${step.summary}` : ''}
              {status}
              {step.done && step.reachable && !isCurrent ? '. Change' : ''}
            </span>
          );
          const rule = <span aria-hidden="true" className={`hidden h-[2px] md:block ${isCurrent || step.done ? 'bg-brand' : 'bg-line-strong'}`} />;

          // A finished step: a chip with its summary that links back to it.
          if (step.done && !isCurrent) {
            const chip = (
              <span aria-hidden="true" className="flex min-w-0 items-center gap-2">
                <Icon name="check" className="h-4 w-4 shrink-0 text-success" />
                <span className="min-w-0 text-left">
                  <span className="block text-caption text-muted">{step.label}</span>
                  <span className="block truncate text-sm font-semibold leading-5">{step.summary ?? 'Done'}</span>
                </span>
                {step.reachable && <Icon name="pencil" className="ml-auto h-3.5 w-3.5 shrink-0 text-subtle transition-colors duration-fast group-hover:text-ink" />}
              </span>
            );
            const chipCls = 'group flex min-h-[44px] w-full max-w-[15rem] items-center rounded-md border border-line bg-surface px-2.5 py-1 transition-colors duration-fast';
            return (
              <li key={step.id} className="shrink-0 md:space-y-2.5">
                {rule}
                {step.reachable ? (
                  <Link to={step.to} className={`${chipCls} hover:border-subtle`} style={step.id === 'plan' ? { viewTransitionName: 'plan' } : undefined}>
                    {chip}
                    {sr}
                  </Link>
                ) : (
                  <span className={chipCls} style={step.id === 'plan' ? { viewTransitionName: 'plan' } : undefined}>
                    {chip}
                    {sr}
                  </span>
                )}
              </li>
            );
          }

          // The current step and the ones ahead: number and name on the rail. Phones show these in the counter instead.
          return (
            <li key={step.id} className="sr-only md:not-sr-only md:min-w-[5.5rem] md:flex-1 md:space-y-2.5" aria-current={isCurrent ? 'step' : undefined}>
              {rule}
              <span aria-hidden="true" className="flex min-h-[44px] items-center gap-2 px-0.5">
                <span className={`num font-display text-sm font-bold ${isCurrent ? 'text-brand-text' : 'text-subtle'}`}>{pad(i + 1)}</span>
                <span className={`truncate text-sm ${isCurrent ? 'font-semibold text-ink' : 'text-subtle'}`}>{step.label}</span>
              </span>
              {sr}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
