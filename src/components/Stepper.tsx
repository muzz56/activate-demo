import { Link } from 'react-router-dom';
import { STEPS, canVisit, stepDone, useStore, type StepId } from '../store/useStore';
import { Icon } from './ui';

export function Stepper({ current }: { current: StepId }) {
  const state = useStore();
  const currentIdx = STEPS.findIndex((s) => s.id === current);
  return (
    <nav aria-label="Activation progress">
      <p className="mb-2 text-sm text-muted sm:hidden">
        Step {currentIdx + 1} of {STEPS.length}: <span className="font-semibold text-ink">{STEPS[currentIdx].title}</span>
      </p>
      <ol className="flex items-center gap-1.5 sm:gap-2">
        {STEPS.map((step, i) => {
          const done = stepDone(state, step.id);
          const isCurrent = step.id === current;
          const reachable = canVisit(state, step.id) && !state.account;
          const dot = (
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-bold transition-colors ${
                isCurrent ? 'border-accent bg-accent text-bg' : done ? 'border-accent/60 bg-accent/15 text-accent' : 'border-line text-muted'
              }`}
            >
              {done && !isCurrent ? <Icon name="check" className="h-4 w-4" /> : i + 1}
            </span>
          );
          const content = (
            <span aria-hidden="true" className="flex items-center gap-2">
              {dot}
              <span className={`hidden text-sm font-semibold sm:inline ${isCurrent ? 'text-ink' : 'text-muted'}`}>{step.label}</span>
            </span>
          );
          const status = isCurrent ? ' (current step)' : done ? ' (done)' : reachable ? '' : ' (locked)';
          return (
            <li key={step.id} className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2">
              {reachable && !isCurrent ? (
                <Link to={`/activate/${step.id}`} className="flex items-center gap-2 rounded-full pr-1 hover:text-ink">
                  {content}
                  <span className="sr-only">
                    Step {i + 1}: {step.title}
                    {status}
                  </span>
                </Link>
              ) : (
                <span className="flex items-center gap-2" aria-current={isCurrent ? 'step' : undefined}>
                  {content}
                  <span className="sr-only">
                    Step {i + 1}: {step.title}
                    {status}
                  </span>
                </span>
              )}
              {i < STEPS.length - 1 && <span aria-hidden="true" className={`h-px flex-1 ${done ? 'bg-accent/50' : 'bg-line'}`} />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
