import { Link } from '../lib/router';

export interface StepperItem {
  id: string;
  label: string;
  title: string;
  done: boolean;
  reachable: boolean;
  to: string;
}

/** Segmented progress. Finished steps link back; locked ones are announced as such. */
export function Stepper({ items, current, label }: { items: StepperItem[]; current: string; label: string }) {
  const currentIdx = Math.max(0, items.findIndex((s) => s.id === current));
  return (
    <nav aria-label={label}>
      <p className="mb-3 text-sm text-muted md:hidden" aria-hidden="true">
        <span className="num">
          Step {currentIdx + 1} of {items.length}
        </span>
        <span className="mx-1.5 text-subtle">·</span>
        <span className="font-semibold text-ink">{items[currentIdx]?.label}</span>
      </p>
      <ol className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
        {items.map((step, i) => {
          const isCurrent = step.id === current;
          const filled = isCurrent || step.done || i < currentIdx;
          const content = (
            <span aria-hidden="true" className="block">
              <span className={`block h-1 rounded-full transition-colors duration-base ${filled ? 'bg-brand' : 'bg-line-strong'}`} />
              <span className={`mt-2 hidden truncate text-sm md:block ${isCurrent ? 'font-semibold text-ink' : step.done ? 'text-muted' : 'text-subtle'}`}>{step.label}</span>
            </span>
          );
          const status = isCurrent ? ' (current step)' : step.done ? ' (done)' : step.reachable ? '' : ' (locked)';
          const sr = (
            <span className="sr-only">
              Step {i + 1}: {step.title}
              {status}
            </span>
          );
          return (
            <li key={step.id} className="min-w-0">
              {step.reachable && !isCurrent ? (
                <Link to={step.to} className="relative block rounded-xs py-1 transition-opacity duration-fast after:absolute after:inset-x-0 after:content-[''] after:-inset-y-4 hover:opacity-80 md:after:-inset-y-0.5">
                  {content}
                  {sr}
                </Link>
              ) : (
                <span className="block py-1" aria-current={isCurrent ? 'step' : undefined}>
                  {content}
                  {sr}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
