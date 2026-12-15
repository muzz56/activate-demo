import { Link } from 'react-router-dom';
import { Icon } from './ui';

export interface StepperItem {
  id: string;
  label: string;
  title: string;
  done: boolean;
  reachable: boolean;
  to: string;
}

/** Progress steps. Finished steps link back; locked ones are announced as such. */
export function Stepper({ items, current, label }: { items: StepperItem[]; current: string; label: string }) {
  const currentIdx = Math.max(0, items.findIndex((s) => s.id === current));
  return (
    <nav aria-label={label}>
      <p className="mb-2 text-sm text-muted sm:hidden">
        Step {currentIdx + 1} of {items.length}: <span className="font-semibold text-ink">{items[currentIdx]?.title}</span>
      </p>
      <ol className="flex items-center gap-1.5 sm:gap-2">
        {items.map((step, i) => {
          const isCurrent = step.id === current;
          const dot = (
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-bold transition-colors ${
                isCurrent ? 'border-accent bg-accent text-bg' : step.done ? 'border-accent/60 bg-accent/15 text-accent' : 'border-line text-muted'
              }`}
            >
              {step.done && !isCurrent ? <Icon name="check" className="h-4 w-4" /> : i + 1}
            </span>
          );
          const content = (
            <span aria-hidden="true" className="flex items-center gap-2">
              {dot}
              <span className={`hidden whitespace-nowrap text-sm font-semibold md:inline ${isCurrent ? 'text-ink' : 'text-muted'}`}>{step.label}</span>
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
            <li key={step.id} className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2 last:flex-none">
              {step.reachable && !isCurrent ? (
                <Link to={step.to} className="flex items-center gap-2 rounded-full pr-1 hover:text-ink">
                  {content}
                  {sr}
                </Link>
              ) : (
                <span className="flex items-center gap-2" aria-current={isCurrent ? 'step' : undefined}>
                  {content}
                  {sr}
                </span>
              )}
              {i < items.length - 1 && <span aria-hidden="true" className={`h-px min-w-2 flex-1 ${step.done ? 'bg-accent/50' : 'bg-line'}`} />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
